"use client";

import { useCallback, useState } from "react";
import { ChatInputForm } from "@/components/chat/ChatInputForm";
import { ChatSidebar } from "@/components/chat/ChatSidebar";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { Conversation, Message } from "@/types/chat";

const INITIAL_CONVERSATIONS: Conversation[] = [
  { id: "chat-1", title: "Soporte técnico general", updatedAt: "Hoy" },
  { id: "chat-2", title: "Revisión de arquitectura", updatedAt: "Ayer" },
];

const INITIAL_MESSAGES: Record<string, Message[]> = {
  "chat-1": [
    {
      id: "msg-1",
      role: "assistant",
      content:
        "¡Hola! Soy tu asistente de soporte técnico. Escribe tu consulta y te respondo.",
      timestamp: "09:00",
    },
  ],
  "chat-2": [
    {
      id: "msg-2",
      role: "assistant",
      content: "Conversación cargada. ¿Qué duda o problema revisamos hoy?",
      timestamp: "08:45",
    },
  ],
};

export default function HomePage() {
  const [conversations, setConversations] = useState<Conversation[]>(
    INITIAL_CONVERSATIONS
  );
  const [activeConversationId, setActiveConversationId] =
    useState<string>("chat-1");
  const [messagesByChat, setMessagesByChat] =
    useState<Record<string, Message[]>>(INITIAL_MESSAGES);

  const handleCreateConversation = () => {
    const id = `chat-${Date.now()}`;
    const newConversation: Conversation = {
      id,
      title: `Nueva conversación ${conversations.length + 1}`,
      updatedAt: "Ahora",
    };

    setConversations((prev) => [newConversation, ...prev]);
    setMessagesByChat((prev) => ({
      ...prev,
      [id]: [
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Nueva conversación iniciada. ¿En qué te ayudo?",
          timestamp: new Date().toLocaleTimeString("es-DO", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ],
    }));
    setActiveConversationId(id);
  };

  const handleNewExchange = useCallback(
    (userMessage: Message, assistantMessage: Message) => {
      setMessagesByChat((prev) => ({
        ...prev,
        [activeConversationId]: [
          ...(prev[activeConversationId] ?? []),
          userMessage,
          assistantMessage,
        ],
      }));
    },
    [activeConversationId]
  );

  const activeMessages = messagesByChat[activeConversationId] ?? [];
  const activeTitle =
    conversations.find((c) => c.id === activeConversationId)?.title ?? "Chat";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background md:flex-row">
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={setActiveConversationId}
        onCreateConversation={handleCreateConversation}
      />

      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <header className="hidden shrink-0 border-b px-6 py-3.5 md:flex md:items-center md:justify-between">
          <h1 className="text-sm font-semibold">{activeTitle}</h1>
          <span className="text-xs text-muted-foreground">
            Next.js 16 • Gemini API • shadcn/ui
          </span>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 md:px-6">
          <section
            aria-label="Mensajes del chat"
            aria-live="polite"
            className="mx-auto flex max-w-3xl flex-col py-4"
          >
            {activeMessages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </section>
        </div>

        <div className="shrink-0">
          <ChatInputForm
            messages={activeMessages}
            onNewExchange={handleNewExchange}
          />
        </div>
      </main>
    </div>
  );
}
