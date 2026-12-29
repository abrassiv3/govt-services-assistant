"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { AgencyFilter, Conversation, Language } from "@/types/chat";
import {
  AGENCY_FILTERS,
  ECITIZEN_PORTAL_URL,
  HUDUMA_SUPPORT_PHONE,
  OFFICIAL_PAYBILLS,
} from "@/data/agencies";
import {
  ChatBubbleIcon,
  KenyaEmblem,
  PlusIcon,
  SidebarIcon,
  TrashIcon,
} from "@/components/icons/Icons";
import { fontMap } from "@/lib/fonts";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  selectedAgency: AgencyFilter;
  onSelectAgency: (agency: AgencyFilter) => void;
  conversations: Conversation[];
  activeId: string;
  onNewChat: () => void;
  onLoadConversation: (conv: Conversation) => void;
  onDeleteConversation: (id: string, e: React.MouseEvent) => void;
}

export function Sidebar({
  isOpen,
  onClose,
  language,
  selectedAgency,
  onSelectAgency,
  conversations,
  activeId,
  onNewChat,
  onLoadConversation,
  onDeleteConversation,
}: SidebarProps) {
  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/25 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed md:static inset-y-0 left-0 z-30 flex flex-col bg-[#F5F7F5] dark:bg-[#0A080A] border-r border-zinc-200/80 dark:border-zinc-700/80 transition-all duration-200 overflow-hidden shrink-0",
          isOpen ? "translate-x-0 w-72" : "-translate-x-full w-0 md:w-0"
        )}
      >
        <div className="p-3.5 flex flex-col h-full w-72">
          {/* Brand Header */}
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2.5">
              <KenyaEmblem className="w-8 h-8 shrink-0" />
              <div className="leading-tight">
                <div className={cn(fontMap?.["Cal Sans"]?.className, "text-md font-bold text-zinc-900 dark:text-zinc-100 tracking-tight")}>
                  Huduma AI
                </div>
                {/* <div className="text-[11px] text-zinc-500">
                  Kenya Public Services Assistant
                </div> */}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-800 dark:text-zinc-200 md:hidden"
              aria-label="Close sidebar"
            >
              <SidebarIcon />
            </button>
          </div>

          {/* New Chat Button */}
          <button
            onClick={onNewChat}
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl bg-[#006633] hover:bg-[#005229] text-white text-sm font-medium transition-colors  mb-4"
          >
            <PlusIcon />
            <span>{language === "sw" ? "Mazungumzo Mapya" : "New Chat"}</span>
          </button>

          {/* Agency Filter Pills */}
          <div className="mb-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 px-2 mb-2">
              {language === "sw" ? "Mashirika ya Serikali" : "Government Agency"}
            </div>
            <div className="flex flex-wrap gap-1.5 px-1">
              {AGENCY_FILTERS.map((code) => (
                <button
                  key={code}
                  onClick={() => onSelectAgency(code)}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                    selectedAgency === code
                      ? "bg-[#0B5D3B]/10 border-[#006633]/40 text-[#005229]"
                      : " border-zinc-200 dark:border-zinc-700 text-zinc-600 hover:bg-zinc-100"
                  )}
                >
                  {code === "ALL" ? "All" : code}
                </button>
              ))}
            </div>
          </div>

          {/* Recent Conversations */}
          {/* <div className="flex-1 overflow-y-auto -mx-1 px-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 px-2 mb-1.5">
              {language === "sw" ? "Historia" : "Recent Inquiries"}
            </div>
            <div className="space-y-0.5">
              {conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => onLoadConversation(conv)}
                  className={cn(
                    "group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm cursor-pointer transition-colors",
                    activeId === conv.id
                      ? "bg-zinc-200/80 text-zinc-900 dark:text-white font-medium"
                      : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 dark:text-white"
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ChatBubbleIcon />
                    <span className="truncate">{conv.title}</span>
                  </div>
                  <button
                    onClick={(e) => onDeleteConversation(conv.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-zinc-300/70 text-zinc-500 hover:text-red-700 transition-opacity"
                    title="Delete conversation"
                    aria-label="Delete conversation"
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
            </div>
          </div> */}

          {/* Sidebar Footer — Quick Official Portals & Paybills */}
          <div className="mt-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-700/80 text-[11px] text-zinc-500 space-y-2">
            <div className=" rounded-xl p-2.5 border border-zinc-200/80 dark:border-zinc-700/80 space-y-1">
              <div className="font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                <span>Official M-PESA Paybills</span>
              </div>
              {OFFICIAL_PAYBILLS.map((item) => (
                <div key={item.value} className="flex justify-between">
                  <span>{item.label}</span>
                  <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                    {item.value}
                  </span>
                </div>
              ))}
              {/* <div className="flex justify-between pt-0.5 border-t border-zinc-100 dark:border-zinc-800">
                <span>Huduma Support</span>
                <span className="font-mono text-zinc-700 dark:text-zinc-300">{HUDUMA_SUPPORT_PHONE}</span>
              </div> */}
            </div>
            <div className="px-1 text-[10.5px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              Grounded RAG Prototype • Always confirm fees &amp; requirements on{" "}
              <a
                href={ECITIZEN_PORTAL_URL}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#006633]"
              >
                ecitizen.go.ke
              </a>
              .
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
