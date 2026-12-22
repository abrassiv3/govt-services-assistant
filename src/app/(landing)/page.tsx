"use client";

import React, { useState } from "react";
import { fontMap } from "@/lib/fonts"; 
import { cn } from "@/lib/utils";
import type {
  AgencyFilter,
  ChatApiRequest,
  ChatApiResponse,
  Conversation,
  Language,
  Message,
  QuickAgency,
} from "@/types/chat";
import { CHAT_API_ENDPOINT } from "@/data/agencies";
import { getDemoRagResponse } from "@/lib/demo-rag";
import { Sidebar } from "@/components/chat/Sidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { MessageList } from "@/components/chat/MessageList";
import { ChatComposer } from "@/components/chat/ChatComposer";

export default function GovernmentServicesAssistantPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("new");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState<AgencyFilter>("ALL");
  // const [piiProtection, setPiiProtection] = useState(true);
  const [language, setLanguage] = useState<Language>("en");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});

  function startNewChat() {
    setActiveId("new");
    setMessages([]);
    setInput("");
    setSelectedAgency("ALL");
  }

  function loadConversation(conv: Conversation) {
    setActiveId(conv.id);
    setSelectedAgency(conv.agency === "General" ? "ALL" : conv.agency);
    setMessages(conv.messages);
  }

  function deleteConversation(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) startNewChat();
  }

  function copyMessage(id: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  function toggleSources(msgId: string) {
    setExpandedSources((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  }

  function handleSelectStarterAgency(agency: QuickAgency) {
    setSelectedAgency(agency.code);
    handleSend(agency.prompt, agency.code);
  }

  async function handleSend(
    overridePrompt?: string,
    overrideAgency?: AgencyFilter
  ) {
    const text = (overridePrompt ?? input).trim();
    const activeAgency = overrideAgency ?? selectedAgency;
    if (!text || isLoading) return;

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: now,
      // maskedNotice: piiProtection,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    let assistantMsg: Message;

    try {
      const payload: ChatApiRequest = {
        message: text,
        agency: activeAgency,
        language,
        // pii_protection: piiProtection,
      };

      const res = await fetch(CHAT_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`API returned ${res.status}`);
      }

      const data: ChatApiResponse = await res.json();
      assistantMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.answer ?? data.response ?? "No response returned by server.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        sources: Array.isArray(data.sources) ? data.sources : [],
      };
    } catch {
      // Friendly local fallback until /api/chat backend is connected
      await new Promise((resolve) => setTimeout(resolve, 650));
      const demo = getDemoRagResponse(text);
      assistantMsg = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: demo.content,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        sources: demo.sources,
        isDemoFallback: true,
      };
    }

    const updatedMessages = [...nextMessages, assistantMsg];
    setMessages(updatedMessages);
    setIsLoading(false);

    if (activeId === "new") {
      const newId = `conv-${Date.now()}`;
      const newConv: Conversation = {
        id: newId,
        title: text.length > 36 ? `${text.slice(0, 36)}…` : text,
        agency: activeAgency === "ALL" ? "General" : activeAgency,
        updatedAt: "Just now",
        messages: updatedMessages,
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(newId);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeId
            ? { ...c, messages: updatedMessages, updatedAt: "Just now" }
            : c
        )
      );
    }
  }
  return (
    <div
      className={cn(
        fontMap?.["Inter"]?.className, "flex flex-col h-screen w-full bg-white text-zinc-900 overflow-hidden"
      )}
    >
      {/* Subtle Kenya Flag Tricolor Accent Strip */}
      <div className="flex h-1.5 w-full shrink-0" aria-hidden="true">
        <div className="w-1/4 bg-black" />
        <div className="w-1/8 bg-white border border-black" />
        <div className="w-1/4 bg-[#BB0000]" />
        <div className="w-1/8 bg-white border border-black" />
        <div className="w-1/4 bg-[#006633]" />
      </div>

      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          language={language}
          selectedAgency={selectedAgency}
          onSelectAgency={setSelectedAgency}
          conversations={conversations}
          activeId={activeId}
          onNewChat={startNewChat}
          onLoadConversation={loadConversation}
          onDeleteConversation={deleteConversation}
        />

        <main className="flex-1 flex flex-col min-w-0 bg-white">
          <ChatHeader
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            selectedAgency={selectedAgency}
            language={language}
            onChangeLanguage={setLanguage}
            />
            {/* piiProtection={piiProtection}
            onTogglePiiProtection={() => setPiiProtection((v) => !v)} */}
          

          <div className="flex-1 overflow-y-auto px-4 sm:px-6">
            {messages.length === 0 ? (
              <WelcomeScreen
                language={language}
                onSelectAgency={handleSelectStarterAgency}
              />
            ) : (
              <MessageList
                messages={messages}
                isLoading={isLoading}
                copiedId={copiedId}
                expandedSources={expandedSources}
                onCopyMessage={copyMessage}
                onToggleSources={toggleSources}
              />
            )}
          </div>

          <ChatComposer
            value={input}
            onChange={setInput}
            onSend={() => handleSend()}
            isLoading={isLoading}
            language={language}
            // piiProtection={piiProtection}
          />
        </main>
      </div>
    </div>
  );
}
