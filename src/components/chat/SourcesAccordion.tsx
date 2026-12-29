"use client";

import React from "react";
import type { SourceCitation } from "@/types/chat";
import { DocIcon } from "@/components/icons/Icons";
import { fontMap } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface SourcesAccordionProps {
  sources: SourceCitation[];
  isExpanded: boolean;
  onToggle: () => void;
}

export function SourcesAccordion({
  sources,
  isExpanded,
  onToggle,
}: SourcesAccordionProps) {
  if (sources.length === 0) return null;

  return (
    <div className="pt-1">
      <button
        onClick={onToggle}
        className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-green-400 text-green-700 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-full px-3 py-1 transition-colors"
      >
        <DocIcon />
        <span>
          {sources.length} {sources.length === 1 ? "source" : "sources"} cited
        </span>
        <span>{isExpanded ? "▴" : "▾"}</span>
      </button>

      {isExpanded && (
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {sources.map((src, idx) => (
            <div
              key={`${src.filename}-${src.chunk}-${idx}`}
              className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-700/80 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <Link 
                href={src.url}
                className={cn(
                        fontMap?.["JB Mono"]?.className,"text-zinc-800 dark:text-zinc-200 hover:text-green-400 truncate")}>
                  {src.filename}
                </Link>
                <span className="text-[10.5px] text-zinc-500 shrink-0">
                  chunk #{src.chunk}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>
                  {typeof src.distance === "number"
                    ? `distance: ${src.distance.toFixed(4)}`
                    : "verified KB source"}
                </span>
                {/* {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#006633] hover:underline font-medium"
                  >
                    Portal ↗
                  </a>
                )} */}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
