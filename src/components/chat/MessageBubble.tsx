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
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
  const PII_LABELS: Record<string, string> = {
    KENYA_NATIONAL_ID_NUMBER: "National ID",
    KRA_PIN: "KRA PIN",
    EMAIL_ADDRESS: "Email",
    PHONE_NUMBER: "Phone",
    PERSON: "Name",
  };

  function formatPiiLabel(key: string): string {
    return PII_LABELS[key] ?? key.replaceAll("_", " ").toLowerCase();
  }

  return (
    <div
      className={cn("flex gap-3.5", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && <KenyaEmblem className="w-8 h-8 shrink-0 mt-0.5" />}

      <div
        className={cn(
          "max-w-[85%] sm:max-w-[80%]",
          isUser ? "order-1" : "order-2 flex-1",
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
              <div className="space-y-2 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ children }) => (
                      <p className="mb-0.5 last:mb-0">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-0.5 list-disc space-y-0 pl-5 last:mb-0">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-0.5 list-decimal space-y-0 pl-5 last:mb-0">
                        {children}
                      </ol>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
                        {children}
                      </strong>
                    ),
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
                      >
                        {children}
                      </a>
                    ),
                    code: ({ children }) => (
                      <code className="rounded bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 font-mono text-xs text-zinc-900 dark:text-zinc-100">
                        {children}
                      </code>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            </div>

            {/* {message.isDemoFallback && (
              <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                Preview mode: <code className={cn(
                        fontMap?.["JB Mono"]?.className,"text-black, font-medium")}>{CHAT_API_ENDPOINT}</code>{" "}
                is not connected yet, so a sample grounded response was displayed.
              </div>
            )} */}
            {message.piiRedacted &&
              Object.keys(message.piiRedacted).length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-emerald-800/80">
                    PII Guard masked:
                  </span>
                  {Object.entries(message.piiRedacted).map(
                    ([entity, count]) => (
                      <span
                        key={entity}
                        className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-900"
                      >
                        {count} {formatPiiLabel(entity)}
                      </span>
                    ),
                  )}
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
