"use client";

import React, { useState, useEffect, useRef } from "react";
import { fontMap } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import type {
  // AgencyFilter,
  ChatApiRequest,
  ChatApiResponse,
  Conversation,
  Language,
  Message,
  // QuickAgency,
} from "@/types/chat";
import { CHAT_API_ENDPOINT } from "@/data/agencies";
// import { Sidebar } from "@/components/chat/Sidebar";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { MessageList } from "@/components/chat/MessageList";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { LottieBackground } from "@/components/chat/LottieBackground";

// Slightly higher than route.ts REQUEST_TIMEOUT_MS so Next.js's JSON 504
// normally arrives before the browser aborts the fetch.
const CLIENT_TIMEOUT_MS = 95_000;

function getServerErrorMessage(
  status: number,
  detail: string | null,
  lang: Language,
): string {
  if (lang === "sw") {
    if (status === 504)
      return "Seva ilichukua muda mrefu kujibu (504). Tafadhali jaribu tena.";
    if (status === 503)
      return "Huduma haipatikani kwa sasa (503). Jaribu tena baada ya muda mfupi.";
    if (status === 502)
      return "Imeshindwa kuwasiliana na huduma ya RAG (502). Hakikisha seva ya nyuma inafanya kazi.";
    return `Hitilafu ya seva imetokea (${status}).${detail ? ` ${detail}` : ""} Tafadhali jaribu tena.`;
  }

  if (status === 504) {
    return "The server took too long to respond (504 Gateway Timeout). Please try again.";
  }
  if (status === 503) {
    return "The assistant service is temporarily unavailable (503). Please try again shortly.";
  }
  if (status === 502) {
    return "Could not reach the RAG backend (502 Bad Gateway). Make sure FastAPI is running.";
  }
  return `A server error occurred (${status}).${detail ? ` ${detail}` : ""} Please try again.`;
}

export default function GovernmentServicesAssistantPage() {
  // const [sidebarOpen, setSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("new");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // const [selectedAgency, setSelectedAgency] = useState<AgencyFilter>("ALL");
  const [language, setLanguage] = useState<Language>("en");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<
    Record<string, boolean>
  >({});
  const activeRequestRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);
  const isEmptyChat = messages.length === 0;

  const composer = (
    <ChatComposer
      value={input}
      onChange={setInput}
      onSend={() => handleSend()}
      isLoading={isLoading}
      language={language}
    />
  );

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort();
    };
  }, []);

  function abortActiveRequest() {
    activeRequestRef.current?.abort();
    activeRequestRef.current = null;
    requestSeqRef.current += 1;
    setIsLoading(false);
  }

  function startNewChat() {
    abortActiveRequest();
    setActiveId("new");
    setMessages([]);
    setInput("");
    // setSelectedAgency("ALL");
  }

  // function loadConversation(conv: Conversation) {
  //   abortActiveRequest();
  //   setActiveId(conv.id);
  //   setSelectedAgency(conv.agency === "General" ? "ALL" : conv.agency);
  //   setMessages(conv.messages);
  // }

  // function deleteConversation(id: string, e: React.MouseEvent) {
  //   e.stopPropagation();
  //   setConversations((prev) => prev.filter((c) => c.id !== id));
  //   if (activeId === id) startNewChat();
  // }

  function copyMessage(id: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  function toggleSources(msgId: string) {
    setExpandedSources((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  }

  // function handleSelectStarterAgency(agency: QuickAgency) {
  //   setSelectedAgency(agency.code);
  //   handleSend(agency.prompt, agency.code);
  // }

  async function handleSend(
    overridePrompt?: string,
    // overrideAgency?: AgencyFilter,
  ) {
    const text = (overridePrompt ?? input).trim();
    // const activeAgency = overrideAgency ?? selectedAgency;
    if (!text || isLoading) return;

    // Cancel any stale in-flight request before starting a new one
    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;
    const requestId = ++requestSeqRef.current;
    const currentConvId = activeId;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    const pushAssistantMessage = (
      msg: Omit<Message, "id" | "role" | "timestamp">,
    ) => {
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        ...msg,
      };

      const updatedMessages = [...nextMessages, assistantMsg];
      setMessages(updatedMessages);

      if (currentConvId === "new") {
        const newId = `conv-${Date.now()}`;
        const newConv: Conversation = {
          id: newId,
          title: text.length > 36 ? `${text.slice(0, 36)}…` : text,
          // agency: activeAgency === "ALL" ? "General" : activeAgency,
          updatedAt: "Just now",
          messages: updatedMessages,
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(newId);
      } else {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === currentConvId
              ? { ...c, messages: updatedMessages, updatedAt: "Just now" }
              : c,
          ),
        );
      }
    };

    try {
      const payload: ChatApiRequest = {
        message: text,
        // agency: activeAgency,
        language,
      };

      const signal = AbortSignal.any([
        controller.signal,
        AbortSignal.timeout(CLIENT_TIMEOUT_MS),
      ]);

      const res = await fetch(CHAT_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal,
      });

      if (requestId !== requestSeqRef.current) return;

      const contentType = res.headers.get("content-type") ?? "";
      const isJson = contentType.includes("application/json");

      if (!res.ok) {
        let detail: string | null = null;
        if (isJson) {
          const errBody = await res.json().catch(() => null);
          if (errBody && typeof errBody.error === "string") {
            detail = errBody.error;
          }
        }

        pushAssistantMessage({
          content: getServerErrorMessage(res.status, detail, language),
          isError: true,
        });
        return;
      }

      if (!isJson) {
        pushAssistantMessage({
          content: getServerErrorMessage(
            502,
            "Received an invalid response format.",
            language,
          ),
          isError: true,
        });
        return;
      }

      const data: ChatApiResponse = await res.json();
      if (requestId !== requestSeqRef.current) return;

      pushAssistantMessage({
        content:
          data.answer ?? data.response ?? "No response returned by server.",
        sources: Array.isArray(data.sources) ? data.sources : [],
        piiRedacted: data.pii_redacted,
      });
    } catch (err) {
      if (requestId !== requestSeqRef.current) return;

      const errName = err instanceof Error ? err.name : "";

      if (controller.signal.aborted || errName === "AbortError") {
        pushAssistantMessage({
          content:
            language === "sw"
              ? "Ombi lilisitishwa. Unaweza kutuma swali jipya."
              : "Request cancelled. You can send a new question.",
          isError: true,
        });
      } else if (errName === "TimeoutError") {
        pushAssistantMessage({
          content: getServerErrorMessage(504, null, language),
          isError: true,
        });
      } else {
        pushAssistantMessage({
          content:
            language === "sw"
              ? "Imeshindwa kuwasiliana na seva. Hakikisha mtandao na backend zinafanya kazi."
              : "Network error: unable to reach the server. Please check your connection and try again.",
          isError: true,
        });
      }
    } finally {
      if (requestId === requestSeqRef.current) {
        setIsLoading(false);
        activeRequestRef.current = null;
      }
    }
  }

  return (
    <div
      className={cn(
        fontMap?.["Inter"]?.className,
        "flex flex-col h-screen w-full overflow-hidden",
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

      <div className="flex flex-1 min-h-0 overflow-hidden relative ">
        {/* <Sidebar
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
        /> */}
        {isEmptyChat && <LottieBackground
          src="/background.json"
          className={isEmptyChat ? "opacity-35" : "opacity-15"}
        /> }
        <main className="flex-1 flex flex-col min-w-0">
          <ChatHeader
            // sidebarOpen={sidebarOpen}
            // onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
            // selectedAgency={selectedAgency}
            language={language}
            onChangeLanguage={setLanguage}
          />

          <div className="flex-1 overflow-y-auto px-4 sm:px-6">
            {isEmptyChat ? (
              <WelcomeScreen language={language} composer={composer} />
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

          {!isEmptyChat && composer}

          {/*<ChatComposer
            value={input}
            onChange={setInput}
            onSend={() => handleSend()}
            isLoading={isLoading}
            language={language}
          /> */}
        </main>
      </div>
    </div>
  );
}
