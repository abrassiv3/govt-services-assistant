import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FASTAPI_BASE_URL = (
  process.env.FASTAPI_BASE_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export async function GET() {
  try {
    const res = await fetch(`${FASTAPI_BASE_URL}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { status: "degraded", backend: "error", backendStatus: res.status },
        { status: 503 }
      );
    }

    const data = await res.json().catch(() => ({}));
    return NextResponse.json({
      status: "ok",
      backend: "ok",
      ...data,
    });
  } catch {
    return NextResponse.json(
      { status: "degraded", backend: "unreachable" },
      { status: 503 }
    );
  }
}
