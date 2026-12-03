export type MessageRole = "user" | "assistant";

export interface ServiceStatusToolResult {
  serviceName: string;
  status: "Operativo" | "Degradado" | "Caído";
  latencyMs: number;
  uptime: string;
  region: string;
  incidentNote: string;
  checkedAt: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  toolResult?: ServiceStatusToolResult;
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