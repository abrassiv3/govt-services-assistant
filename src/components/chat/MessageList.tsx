"use client";

import React, { useEffect, useRef } from "react";
import type { Message } from "@/types/chat";
import { KenyaEmblem } from "@/components/icons/Icons";
import { MessageBubble } from "@/components/chat/MessageBubble";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  copiedId: string | null;
  expandedSources: Record<string, boolean>;
  onCopyMessage: (id: string, text: string) => void;
  onToggleSources: (id: string) => void;
}

export function MessageList({
  messages,
  isLoading,
  copiedId,
  expandedSources,
  onCopyMessage,
  onToggleSources,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="max-w-3xl mx-auto py-6 space-y-6">
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          isCopied={copiedId === msg.id}
          isSourcesExpanded={Boolean(expandedSources[msg.id])}
          onCopy={onCopyMessage}
          onToggleSources={onToggleSources}
        />
      ))}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex gap-3.5 items-start">
          <KenyaEmblem className="w-8 h-8 shrink-0 mt-0.5 animate-pulse" />
          <div className="flex items-center gap-1.5 py-2.5 text-sm text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-[#006633] animate-bounce [animation-delay:-0.3s]" />
            <span className="w-2 h-2 rounded-full bg-[#BB0000] animate-bounce [animation-delay:-0.15s]" />
            <span className="w-2 h-2 rounded-full bg-[#111827] animate-bounce" />
            {/* <span className="ml-2 text-xs">Searching knowledge base…</span> */}
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
