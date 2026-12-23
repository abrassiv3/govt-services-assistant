# chunker.py
import hashlib
import json
from pathlib import Path

from langchain_text_splitters import (
    MarkdownHeaderTextSplitter,
    RecursiveCharacterTextSplitter,
)


def chunk_pages(
    raw_path: Path = Path("data/raw_pages.jsonl"),
    chunks_path: Path = Path("data/chunks.jsonl"),
    chunk_size: int = 1200,
    chunk_overlap: int = 180,
    min_chunk_chars: int = 120,
):
    header_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=[
            ("#", "h1"),
            ("##", "h2"),
            ("###", "h3"),
        ],
        strip_headers=False,
    )
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    seen_chunks: set[str] = set()
    total_pages = 0
    total_chunks = 0

    with raw_path.open("r", encoding="utf-8") as fin, chunks_path.open(
        "w", encoding="utf-8"
    ) as fout:
        for line in fin:
            if not line.strip():
                continue
            page = json.loads(line)
            total_pages += 1

            section_docs = header_splitter.split_text(page["content"])
            split_docs = text_splitter.split_documents(section_docs)

            chunk_idx = 0
            for doc in split_docs:
                body = doc.page_content.strip()
                if len(body) < min_chunk_chars:
                    continue

                section_trail = " > ".join(
                    doc.metadata[k] for k in ("h1", "h2", "h3") if k in doc.metadata
                )
                header_parts = [f"Agency: {page['agency']}"]
                if page.get("title"):
                    header_parts.append(f"Page: {page['title']}")
                if section_trail:
                    header_parts.append(f"Section: {section_trail}")

                enriched = f"[{' | '.join(header_parts)}]\n{body}"

                # Drop duplicate footer/disclaimer chunks appearing across pages
                dedup_key = hashlib.sha256(body.lower().encode("utf-8")).hexdigest()
                if dedup_key in seen_chunks:
                    continue
                seen_chunks.add(dedup_key)

                record = {
                    "agency": page["agency"],
                    "filename": page["filename"],
                    "chunk_index": chunk_idx,
                    "url": page["url"],
                    "title": page.get("title", ""),
                    "language": page.get("language", "en"),
                    "content": enriched,
                }
                fout.write(json.dumps(record, ensure_ascii=False) + "\n")
                chunk_idx += 1
                total_chunks += 1

    print(f"Processed {total_pages} pages -> {total_chunks} unique chunks in {chunks_path}")


if __name__ == "__main__":
    chunk_pages()
