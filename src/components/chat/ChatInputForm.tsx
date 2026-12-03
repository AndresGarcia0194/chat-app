"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Send } from "lucide-react";
import { sendMessageAction } from "@/actions/chat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatFormState, Message } from "@/types/chat";

export interface ChatInputFormProps {
  onNewExchange: (userMessage: Message, assistantMessage: Message) => void;
  placeholder?: string;
}

const INITIAL_FORM_STATE: ChatFormState = {
  success: false,
};

export function ChatInputForm({
  onNewExchange,
  placeholder = "Escribe un mensaje...",
}: ChatInputFormProps) {
  const [state, formAction, isPending] = useActionState(
    sendMessageAction,
    INITIAL_FORM_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success && state.userMessage && state.assistantMessage) {
      onNewExchange(state.userMessage, state.assistantMessage);
      formRef.current?.reset();
    }
  }, [state, onNewExchange]);

  return (
    <div className="border-t bg-background p-4">
      <form
        ref={formRef}
        action={formAction}
        className="mx-auto flex max-w-3xl items-center gap-2"
      >
        <label htmlFor="message-input" className="sr-only">
          Mensaje
        </label>
        <Input
          id="message-input"
          name="message"
          type="text"
          placeholder={placeholder}
          disabled={isPending}
          autoComplete="off"
          required
          aria-invalid={Boolean(state.error)}
          className="flex-1"
        />
        <Button type="submit" disabled={isPending} aria-label="Enviar mensaje">
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="ml-2 hidden sm:inline">Enviar</span>
        </Button>
      </form>

      {state.error && (
        <p
          role="alert"
          className="mx-auto mt-2 max-w-3xl text-xs text-destructive"
        >
          {state.error}
        </p>
      )}
    </div>
  );
}