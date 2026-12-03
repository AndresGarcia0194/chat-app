import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ServiceStatusCard } from "@/components/ServiceStatusCard";
import { cn } from "@/lib/utils";
import { Message } from "@/types/chat";

export interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <article
      aria-label={isUser ? "Mensaje del usuario" : "Mensaje del asistente"}
      className={cn(
        "flex w-full items-start gap-3 py-2.5",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback
          className={cn(
            "text-xs font-semibold",
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground"
          )}
        >
          {isUser ? "U" : "AI"}
        </AvatarFallback>
      </Avatar>

      <div
        className={cn(
          "flex max-w-[85%] flex-col gap-1.5 rounded-2xl px-4 py-2.5 text-sm md:max-w-[72%]",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-xs"
            : "bg-muted text-foreground rounded-tl-xs"
        )}
      >
        {message.content && (
          <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
        )}

        {message.toolResult && <ServiceStatusCard data={message.toolResult} />}

        <time
          className={cn(
            "self-end text-[11px]",
            isUser ? "text-primary-foreground/75" : "text-muted-foreground"
          )}
        >
          {message.timestamp}
        </time>
      </div>
    </article>
  );
}