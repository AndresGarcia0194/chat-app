"use server";

import { ChatFormState, Message } from "@/types/chat";

const SYSTEM_INSTRUCTION = `Eres un asistente técnico claro, directo y servicial dentro de una aplicación de soporte técnico y resolución de dudas.
- Responde siempre en español salvo que el usuario escriba en otro idioma.
- Sé conciso, estructurado y práctico.
- Si el usuario pide ayuda técnica o pasos para resolver algo, ofrece soluciones claras y verificables.
- Si falta contexto o la pregunta es ambigua, responde lo más útil posible y haz una breve pregunta de seguimiento.`;

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString("es-DO", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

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
    const contents = [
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
      }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      throw new Error(`Gemini API HTTP ${res.status}: ${errorBody}`);
    }

    const data = await res.json();
    const replyText: string =
      data?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text ?? "")
        .join("")
        .trim() || "No se recibió contenido en la respuesta del modelo.";

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: replyText,
      timestamp: formatCurrentTime(),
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