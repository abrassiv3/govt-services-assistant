"use client";

import React from "react";
import type { Language } from "@/types/chat";
import { KenyaEmblem } from "@/components/icons/Icons";
import { cn } from "@/lib/utils";
import { fontMap } from "@/lib/fonts";

interface WelcomeScreenProps {
  language: Language;
  composer: React.ReactNode;
}

function FixedCopy({
  language,
  en,
  sw,
}: {
  language: Language;
  en: string;
  sw: string;
}) {
  return (
    <span className="grid w-full">
      <span
        aria-hidden={language !== "en"}
        className={cn(
          "col-start-1 row-start-1",
          language !== "en" && "invisible select-none pointer-events-none",
        )}
      >
        {en}
      </span>
      <span
        aria-hidden={language !== "sw"}
        className={cn(
          "col-start-1 row-start-1",
          language !== "sw" && "invisible select-none pointer-events-none",
        )}
      >
        {sw}
      </span>
    </span>
  );
}

export function WelcomeScreen({ language, composer }: WelcomeScreenProps) {
  return (
    <div className="max-w-3xl w-full mx-auto min-h-full flex flex-col items-center justify-center py-10">
      <KenyaEmblem className="w-20 h-20 rounded-xl shrink-0" />

      <h1
        className={cn(
          fontMap?.["Fraunces"]?.className,
          "w-full text-6xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100 text-center my-5",
        )}
      >
        <FixedCopy
          language={language}
          en="How can I help with Kenyan government services?"
          sw="Habari! Nikusaidie vipi kuhusu serikali leo?"
        />
      </h1>

      <div className="w-full my-2">{composer}</div>

      <p
        className={cn(
          fontMap?.["Cal Sans"]?.className,
          "mt-4 w-full text-xl text-zinc-500 text-center max-w-xl leading-relaxed",
        )}
      >
        <FixedCopy
          language={language}
          en="Ask about eCitizen applications, KRA iTax, NTSA transfers, Maisha Card, passports, SHA, NSSF, or BRS registration."
          sw="Uliza kuhusu huduma za eCitizen, KRA iTax, NTSA, Maisha Card, pasipoti, SHA au Huduma Centre. Majibu yanatokana na nyaraka zilizothibitishwa pekee."
        />
      </p>
    </div>
  );
}
