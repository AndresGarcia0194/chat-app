"use server";

import { ChatFormState, Message, ServiceStatusToolResult } from "@/types/chat";

const SYSTEM_INSTRUCTION = `Eres un asistente técnico claro, directo y servicial dentro de una aplicación de soporte técnico y resolución de dudas.
- Responde siempre en español salvo que el usuario escriba en otro idioma.
- Sé conciso, estructurado y práctico.
- Si el usuario pregunta por el estado, caída, latencia o diagnóstico de un servicio, servidor, red, VPN, correo o sistema, usa la herramienta verificarEstadoServicio para obtener sus métricas en tiempo real y luego ofrece una breve recomendación técnica basada en el resultado.
- Si falta contexto o la pregunta es ambigua, responde lo más útil posible y haz una breve pregunta de seguimiento.`;

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString("es-DO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function runServiceDiagnostic(serviceName: string): ServiceStatusToolResult {
  const normalized = serviceName.toLowerCase();

  if (normalized.includes("vpn") || normalized.includes("red")) {
    return {
      serviceName,
      status: "Degradado",
      latencyMs: 184,
      uptime: "99.42%",
      region: "US-East (N. Virginia)",
      incidentNote:
        "Se detecta congestión intermitente en el túnel gateway. Se recomienda reconectar al nodo secundario.",
      checkedAt: formatCurrentTime(),
    };
  }

  if (normalized.includes("correo") || normalized.includes("mail") || normalized.includes("smtp")) {
    return {
      serviceName,
      status: "Caído",
      latencyMs: 0,
      uptime: "97.80%",
      region: "US-East (N. Virginia)",
      incidentNote:
        "Timeout en el servidor de cola SMTP. El equipo de infraestructura ya está aplicando reinicio del servicio.",
      checkedAt: formatCurrentTime(),
    };
  }

  return {
    serviceName,
    status: "Operativo",
    latencyMs: 32,
    uptime: "99.98%",
    region: "US-East (N. Virginia)",
    incidentNote:
      "Todos los nodos responden dentro de los umbrales normales sin pérdida de paquetes.",
    checkedAt: formatCurrentTime(),
  };
}

const TOOLS_DECLARATION = [
  {
    functionDeclarations: [
      {
        name: "verificarEstadoServicio",
        description:
          "Consulta el estado operativo, latencia, uptime y diagnóstico de un servicio, servidor, VPN, correo, base de datos o red.",
        parameters: {
          type: "OBJECT",
          properties: {
            serviceName: {
              type: "STRING",
              description:
                "Nombre del servicio o sistema a diagnosticar (ej. 'Servidor VPN Corporativo', 'Correo SMTP', 'Base de Datos Principal').",
            },
          },
          required: ["serviceName"],
        },
      },
    ],
  },
];

export async function sendMessageAction(
  _prevState: ChatFormState,
  formData: FormData
): Promise<ChatFormState> {
  const rawMessage = formData.get("message");
  const rawHistory = formData.get("history");
  const content = typeof rawMessage === "string" ? rawMessage.trim() : "";

  if (!content) {
    return {
      success: false,
      error: "Escribe un mensaje antes de enviar.",
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      error:
        "Falta configurar GEMINI_API_KEY en el archivo .env.local del servidor.",
    };
  }

  let history: Message[] = [];
  if (typeof rawHistory === "string" && rawHistory.length > 0) {
    try {
      const parsed = JSON.parse(rawHistory);
      if (Array.isArray(parsed)) {
        history = parsed;
      }
    } catch {
      history = [];
    }
  }

  const timestamp = formatCurrentTime();
  const userMessage: Message = {
    id: crypto.randomUUID(),
    role: "user",
    content,
    timestamp,
  };

  try {
    const contents: unknown[] = [
      ...history.slice(-10).map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      })),
      {
        role: "user",
        parts: [{ text: content }],
      },
    ];

    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        tools: TOOLS_DECLARATION,
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      throw new Error(`Gemini API HTTP ${res.status}: ${errorBody}`);
    }

    const data = await res.json();
    const candidateContent = data?.candidates?.[0]?.content;
    const parts = candidateContent?.parts ?? [];

    const functionCallPart = parts.find(
      (part: { functionCall?: { name: string; args?: { serviceName?: string } } }) =>
        Boolean(part.functionCall)
    );

    let toolResult: ServiceStatusToolResult | undefined;
    let replyText = "";

    if (functionCallPart?.functionCall?.name === "verificarEstadoServicio") {
      const requestedService =
        functionCallPart.functionCall.args?.serviceName || "Servicio General";
      toolResult = runServiceDiagnostic(requestedService);

      // Enviamos el resultado de la tool de vuelta a Gemini para que redacte el diagnóstico final
      const followUpRes = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [
            ...contents,
            candidateContent,
            {
              role: "user",
              parts: [
                {
                  functionResponse: {
                    name: "verificarEstadoServicio",
                    response: toolResult,
                  },
                },
              ],
            },
          ],
          tools: TOOLS_DECLARATION,
        }),
      });

      if (followUpRes.ok) {
        const followUpData = await followUpRes.json();
        replyText =
          followUpData?.candidates?.[0]?.content?.parts
            ?.map((part: { text?: string }) => part.text ?? "")
            .join("")
            .trim() || "";
      }

      if (!replyText) {
        replyText = `He verificado el estado de **${toolResult.serviceName}**. Aquí tienes el diagnóstico actualizado:`;
      }
    } else {
      replyText =
        parts
          .map((part: { text?: string }) => part.text ?? "")
          .join("")
          .trim() || "No se recibió contenido en la respuesta del modelo.";
    }

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: replyText,
      timestamp: formatCurrentTime(),
      toolResult,
    };

    return {
      success: true,
      userMessage,
      assistantMessage,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("DETALLE_ERROR_CHAT:", message);
    return {
      success: false,
      error:
        "No se pudo obtener respuesta del asistente. Inténtalo de nuevo en unos segundos.",
    };
  }
}