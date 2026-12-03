"use client";

import { Menu, MessageSquare, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Conversation } from "@/types/chat";

export interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  onCreateConversation: () => void;
}

function ConversationList({
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
}: ChatSidebarProps) {
  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <Button
        type="button"
        onClick={onCreateConversation}
        className="w-full justify-start gap-2"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Nuevo chat
      </Button>

      <ScrollArea className="flex-1">
        <nav aria-label="Conversaciones guardadas" className="space-y-1">
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversationId;
            return (
              <button
                key={conv.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelectConversation(conv.id)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  isActive
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{conv.title}</span>
              </button>
            );
          })}
        </nav>
      </ScrollArea>
    </div>
  );
}

export function ChatSidebar(props: ChatSidebarProps) {
  return (
    <>
      <div className="flex items-center gap-3 border-b bg-background px-4 py-3 md:hidden">
        <Sheet>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Abrir menú de conversaciones"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            }
          />
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="border-b px-4 py-3 text-left">
              <SheetTitle>Chats</SheetTitle>
            </SheetHeader>
            <ConversationList {...props} />
          </SheetContent>
        </Sheet>
        <span className="text-sm font-semibold">Chat AI</span>
      </div>

      <aside
        aria-label="Barra lateral de conversaciones"
        className="hidden w-72 shrink-0 border-r bg-muted/30 md:flex md:flex-col"
      >
        <div className="border-b px-4 py-3.5">
          <h2 className="text-sm font-semibold">Chats</h2>
        </div>
        <ConversationList {...props} />
      </aside>
    </>
  );
}