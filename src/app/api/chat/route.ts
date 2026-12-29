import { NextRequest, NextResponse } from "next/server";
import { AGENCY_FILTERS } from "@/data/agencies";
import type { AgencyFilter, ChatApiResponse, Language } from "@/types/chat";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

const FASTAPI_BASE_URL = (
  process.env.FASTAPI_BASE_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 30_000;
const MAX_MESSAGE_LENGTH = 4_000;

const VALID_AGENCIES = new Set<AgencyFilter>(AGENCY_FILTERS);
const VALID_LANGUAGES = new Set<Language>(["en", "sw"]);

interface BackendChatResponse extends ChatApiResponse {
  pii_redacted?: Record<string, number>;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;
  const message = typeof raw.message === "string" ? raw.message.trim() : "";

  if (!message) {
    return NextResponse.json(
      { error: "Message is required." },
      { status: 400 }
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      {
        error: `Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
      },
      { status: 413 }
    );
  }

  const agency: AgencyFilter =
    typeof raw.agency === "string" &&
    VALID_AGENCIES.has(raw.agency as AgencyFilter)
      ? (raw.agency as AgencyFilter)
      : "ALL";

  const language: Language =
    typeof raw.language === "string" &&
    VALID_LANGUAGES.has(raw.language as Language)
      ? (raw.language as Language)
      : "en";

  // Intentionally omit any client-sent `pii_protection` flag;
  // Presidio screening is enforced unconditionally on the FastAPI backend.
  const payload = { message, agency, language };

  try {
    const backendRes = await fetch(`${FASTAPI_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const contentType = backendRes.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");

    if (!backendRes.ok) {
      const detail = isJson
        ? await backendRes.json().catch(() => null)
        : await backendRes.text().catch(() => "");

      return NextResponse.json(
        {
          error: "Backend service returned an error.",
          detail: detail || backendRes.statusText,
        },
        { status: backendRes.status }
      );
    }

    if (!isJson) {
      return NextResponse.json(
        { error: "Backend returned a non-JSON response." },
        { status: 502 }
      );
    }

    const data = (await backendRes.json()) as BackendChatResponse;

    return NextResponse.json({
      answer: data.answer ?? data.response ?? "",
      sources: Array.isArray(data.sources) ? data.sources : [],
      pii_redacted:
        data.pii_redacted && typeof data.pii_redacted === "object"
          ? data.pii_redacted
          : {},
    });
  } catch (err) {
    if (
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError")
    ) {
      return NextResponse.json(
        { error: "RAG backend timed out." },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: "Unable to reach the RAG backend service." },
      { status: 502 }
    );
  }
}
