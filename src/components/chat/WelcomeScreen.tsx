"use client";

import React from "react";
import type { Language, QuickAgency } from "@/types/chat";
import { AGENCIES } from "@/data/agencies";
import { KenyaEmblem } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { fontMap } from "@/lib/fonts";

interface WelcomeScreenProps {
  language: Language;
  onSelectAgency: (agency: QuickAgency) => void;
}

export function WelcomeScreen({ language, onSelectAgency }: WelcomeScreenProps) {
  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col items-center justify-center py-10">
      <KenyaEmblem className="w-12 h-12 rounded-xl" />
      <h1 className={cn(
              fontMap?.["Cal Sans"]?.className, "text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white dark:text-white text-center")}>
        {language === "sw"
          ? "Habari! Nikusaidie vipi leo?"
          : "How can I help with Kenyan government services?"}
      </h1>
      <p className="mt-2.5 text-sm text-zinc-500 text-center max-w-xl leading-relaxed">
        {language === "sw"
          ? "Uliza kuhusu huduma za eCitizen, KRA iTax, NTSA, Maisha Card, pasipoti, SHA au Huduma Centre. Majibu yanatokana na nyaraka zilizothibitishwa pekee."
          : "Ask about eCitizen applications, KRA iTax, NTSA transfers, Maisha Card, passports, SHA, NSSF, or BRS registration. Answers stay grounded in your verified policy documents with source citations."}
      </p>

      {/* Suggested Agency Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full mt-8">
        {AGENCIES.map((agency) => (
          <button
            key={agency.id}
            onClick={() => onSelectAgency(agency)}
            className="text-left p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 hover:border-[#006633]/50 hover:bg-emerald-50/30 transition-all group "
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold tracking-wide px-2 py-0.5 rounded-md bg-zinc-100 group-hover:bg-[#006633] group-hover:text-white text-zinc-700 dark:text-zinc-300 transition-colors">
                {agency.code}
              </span>
              <span className="text-[10.5px] text-zinc-600 dark:text-zinc-400 font-mono">
                {agency.portal}
              </span>
            </div>
            <div className="text-sm font-semibold text-zinc-900 dark:text-white mb-0.5">
              {agency.name}
            </div>
            <div className="text-xs text-zinc-500 leading-snug">
              {agency.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
