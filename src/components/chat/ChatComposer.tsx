"use client";

import React, { useEffect, useRef } from "react";
import type { Language } from "@/types/chat";
import { ECITIZEN_PORTAL_URL } from "@/data/agencies";
import { SendIcon, ShieldIcon } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { fontMap } from "@/lib/fonts";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  language: Language;
  // piiProtection: boolean;
}

export function ChatComposer({
  value,
  onChange,
  onSend,
  isLoading,
  language,
  // piiProtection,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0 && !isLoading;

  // Auto-resize composer textarea up to 180px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  }

  return (
    <div className="shrink-0  pt-2 pb-4 px-4 sm:px-6 border-t border-zinc-100 dark:border-zinc-800">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex flex-col bg-[#F5F7F5] border border-zinc-200 dark:border-zinc-700 focus-within:border-[#006633]/60 focus-within:ring-2 focus-within:ring-[#006633]/10 rounded-2xl px-3.5 py-2.5 transition-all ">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              language === "sw"
                ? "Uliza swali kuhusu huduma za serikali ya Kenya..."
                : "Ask about National ID, KRA iTax, Passport, NTSA, SHA, or BRS..."
            }
            className="w-full resize-none bg-transparent text-sm text-zinc-900 placeholder:text-zinc-600 dark:text-zinc-100 focus:outline-none max-h-44 leading-relaxed"
          />

          {/* <div className="flex items-center justify-between pt-2 mt-1 border-t border-zinc-200 dark:border-zinc-700/60">
            <div className="flex items-center gap-2 text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <ShieldIcon
                  className={cn(
                    "w-3.5 h-3.5",
                    piiProtection ? "text-[#006633]" : "text-zinc-600 dark:text-zinc-400"
                  )}
                />
                {piiProtection
                  ? "Do not share PINs or passwords • PII masked automatically"
                  : "PII Guard disabled"}
              </span>
            </div>

            <button
              onClick={onSend}
              disabled={!canSend}
              className={cn(
                "flex items-center justify-center w-8 h-8 rounded-full transition-colors",
                canSend
                  ? "bg-[#006633] hover:bg-[#005229] text-white"
                  : "bg-zinc-200 text-zinc-600 dark:text-zinc-400 cursor-not-allowed"
              )}
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </div> */}
        </div>

        <p className="mt-2 text-center text-[11px] text-zinc-600 dark:text-zinc-400">
          Unofficial civic RAG assistant • Do not enter your M-PESA PIN, eCitizen password, or iTax password. Verify official fees on{" "}
          <a
            href={ECITIZEN_PORTAL_URL}
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-[#006633]"
          >
            eCitizen
          </a>
          .
        </p>
      </div>
    </div>
  );
}
