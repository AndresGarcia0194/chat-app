export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

export interface ChatFormState {
  success: boolean;
  error?: string;
  userMessage?: Message;
  assistantMessage?: Message;
}