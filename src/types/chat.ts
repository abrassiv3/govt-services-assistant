export type MessageRole = "user" | "assistant";

export type AgencyCode = "NRB" | "KRA" | "DIS" | "NTSA" | "SHA" | "BRS";

export type AgencyFilter = "ALL" | AgencyCode;

export type Language = "en" | "sw";

export interface SourceCitation {
  filename: string;
  chunk: number;
  distance?: number;
  url?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  sources?: SourceCitation[];
  // maskedNotice?: boolean;
  isDemoFallback?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  agency: AgencyCode | "General";
  updatedAt: string;
  messages: Message[];
}

export interface QuickAgency {
  id: string;
  code: AgencyCode;
  name: string;
  description: string;
  portal: string;
  prompt: string;
}

export interface ChatApiRequest {
  message: string;
  agency: AgencyFilter;
  language: Language;
  // pii_protection: boolean;
}

export interface ChatApiResponse {
  answer?: string;
  response?: string;
  sources?: SourceCitation[];
}
