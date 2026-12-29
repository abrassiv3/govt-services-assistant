# backend/chat_service.py
import time

from backend.llm_service import generate_answer
from backend.pii_guard import get_pii_guard
from backend.search import hybrid_search


def _format_context(retrieved: list[dict]) -> str:
    return "\n\n".join(
        f"[{row['filename']} #{row['chunk']}]\n{row['content']}"
        for row in retrieved
    )


def answer_query(raw_question: str, top_k: int = 4) -> dict:
    # 1. Presidio: mask PII before anything hits Search or Gemini
    t0 = time.perf_counter()
    session = get_pii_guard().new_session(language="en")
    masked = session.mask(raw_question)
    print(f"[TIMING] 1. Presidio mask: {time.perf_counter() - t0:.2f}s")

    # 2. Retrieval: search Postgres using only the masked query
    t1 = time.perf_counter()
    retrieved = hybrid_search(masked.text, top_k=top_k)
    print(
        f"[TIMING] 2. Hybrid search: {time.perf_counter() - t1:.2f}s "
        f"({len(retrieved)} chunks)"
    )

    # 3. LLM: generate grounded response from retrieved context + masked query
    t2 = time.perf_counter()
    context = _format_context(retrieved)
    raw_answer = generate_answer(context=context, masked_question=masked.text)
    print(f"[TIMING] 3. Gemini call:   {time.perf_counter() - t2:.2f}s")

    # 4. Restore placeholders back into the reply
    final_answer = session.restore(raw_answer)

    return {
        "answer": final_answer,
        "sources": [
            {
                "filename": row["filename"],
                "chunk": row["chunk"],
                "distance": row.get("distance"),
                "url": row.get("url"),
            }
            for row in retrieved
        ],
        # Safe counts only (never original PII strings)
        "pii_redacted": masked.counts,
    }
