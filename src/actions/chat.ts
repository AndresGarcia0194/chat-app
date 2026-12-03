"use server";

import { ChatFormState } from "@/types/chat";

export async function sendMessageAction(
  _prevState: ChatFormState,
  formData: FormData
): Promise<ChatFormState> {
  const rawMessage = formData.get("message");

  if (typeof rawMessage !== "string" || rawMessage.trim().length === 0) {
    return {
      success: false,
      error: "Escribe un mensaje antes de enviar.",
    };
  }

  const content = rawMessage.trim();
  const timestamp = new Date().toLocaleTimeString("es-DO", {
    hour: "2-digit",
    minute: "2-digit",
  });

  await new Promise((resolve) => setTimeout(resolve, 400));

  return {
    success: true,
    userMessage: {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp,
    },
    assistantMessage: {
      id: crypto.randomUUID(),
      role: "assistant",
      content: `Respuesta generada en el servidor para: "${content}".`,
      timestamp,
    },
  };
}