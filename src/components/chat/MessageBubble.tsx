"use client";

import React from "react";
import type { Message } from "@/types/chat";
import { CHAT_API_ENDPOINT } from "@/data/agencies";
import {
  CheckIcon,
  CopyIcon,
  KenyaEmblem,
  ShieldIcon,
} from "@/components/icons/Icons";
import { SourcesAccordion } from "@/components/chat/SourcesAccordion";
import { cn } from "@/lib/utils";
import { fontMap } from "@/lib/fonts";

interface MessageBubbleProps {
  message: Message;
  isCopied: boolean;
  isSourcesExpanded: boolean;
  onCopy: (id: string, text: string) => void;
  onToggleSources: (id: string) => void;
}

export function MessageBubble({
  message,
  isCopied,
  isSourcesExpanded,
  onCopy,
  onToggleSources,
}: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-3.5", isUser ? "justify-end" : "justify-start")}>
      {!isUser && <KenyaEmblem className="w-8 h-8 shrink-0 mt-0.5" />}

      <div
        className={cn(
          "max-w-[85%] sm:max-w-[80%]",
          isUser ? "order-1" : "order-2 flex-1"
        )}
      >
        {isUser ? (
          <div className="bg-[#0B5D3B] text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed ">
            <div className="whitespace-pre-wrap">{message.content}</div>
            {/* {message.maskedNotice && (
              <div className="mt-1.5 flex items-center gap-1 text-[10.5px] text-emerald-100/90">
                <ShieldIcon className="w-3 h-3" />
                <span>Checked with PII Guard before sending</span>
              </div>
            )} */}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {message.content}
            </div>

            {message.isDemoFallback && (
              <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                Preview mode: <code className={cn(
                        fontMap?.["JB Mono"]?.className,"text-black, font-medium")}>{CHAT_API_ENDPOINT}</code>{" "}
                is not connected yet, so a sample grounded response was displayed.
              </div>
            )}

            {message.sources && (
              <SourcesAccordion
                sources={message.sources}
                isExpanded={isSourcesExpanded}
                onToggle={() => onToggleSources(message.id)}
              />
            )}

            <div className="flex items-center gap-3 pt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
              <button
                onClick={() => onCopy(message.id, message.content)}
                className="inline-flex items-center gap-1 hover:text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                {isCopied ? <CheckIcon /> : <CopyIcon />}
                <span>{isCopied ? "Copied" : "Copy"}</span>
              </button>
              <span className="text-[11px]">{message.timestamp}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
