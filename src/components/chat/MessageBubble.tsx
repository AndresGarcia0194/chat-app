import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
          "flex max-w-[82%] flex-col gap-1 rounded-2xl px-4 py-2.5 text-sm md:max-w-[70%]",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-xs"
            : "bg-muted text-foreground rounded-tl-xs"
        )}
      >
        <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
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