"use client";

// import React from "react";
import { cn } from "@/lib/utils";
import { fontMap } from "@/lib/fonts";
import type { AgencyFilter, Language } from "@/types/chat";
import { KenyaEmblem, ShieldIcon, SidebarIcon } from "@/components/icons/Icons";

interface ChatHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  selectedAgency: AgencyFilter;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  // piiProtection: boolean;
  // onTogglePiiProtection: () => void;
}

export function ChatHeader({
  sidebarOpen,
  onToggleSidebar,
  selectedAgency,
  language,
  onChangeLanguage,
  // piiProtection,
  // onTogglePiiProtection,
}: ChatHeaderProps) {
  return (
    <header className="h-14 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between px-3 sm:px-5 shrink-0 /90 backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-white transition-colors"
          aria-label="Toggle sidebar"
        >
          <SidebarIcon />
        </button>
        <div className="flex items-center gap-2">
          {!sidebarOpen && <KenyaEmblem className="w-6 h-6" />}
          <span className={cn(
        fontMap?.["Cal Sans"]?.className,"text-md text-zinc-900 dark:text-white")}>
            Kenya Government Services Assistant
          </span>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-[#006633] border border-emerald-200/70">
            {selectedAgency === "ALL" ? "All Agencies" : selectedAgency}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Language Switch */}
        <div className="flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700 p-0.5 bg-zinc-50 text-xs font-medium">
          {(["en", "sw"] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => onChangeLanguage(lang)}
              className={cn(
                "px-2 py-1 rounded-md transition-colors uppercase",
                language === lang
                  ? " text-zinc-900 dark:text-white "
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-200"
              )}
            >
              {lang}
            </button>
          ))}
        </div>

        {/* PII Guard Toggle */}
        {/* <button
          onClick={onTogglePiiProtection}
          className={cn(
            "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors",
            piiProtection
              ? "bg-emerald-50/80 border-emerald-200 text-[#006633]"
              : "bg-zinc-50 border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-800 dark:text-zinc-200"
          )}
          title="Masks National IDs, phone numbers, and names via Presidio before calling the LLM"
        >
          <ShieldIcon />
          <span>{piiProtection ? "PII Guard On" : "PII Guard Off"}</span>
        </button> */}
      </div>
    </header>
  );
}
