import psycopg
from pgvector.psycopg import register_vector
from sentence_transformers import SentenceTransformer

DSN = "postgresql://postgres:postgres@localhost:5433/rag_db"

# Add trust_remote_code=True if running sentence-transformers < 5.3.0
model = SentenceTransformer("nomic-ai/nomic-embed-text-v1.5")
import json
with open("data/chunks.jsonl", encoding="utf-8") as f:
    docs = [json.loads(line) for line in f if line.strip()]

# Prefix every document chunk with "search_document: "
embeddings = model.encode(
    [f"search_document: {d['content']}" for d in docs],
    normalize_embeddings=True,
)

with psycopg.connect(DSN, autocommit=True) as conn:
    register_vector(conn)
    with conn.cursor() as cur:
        for d, emb in zip(docs, embeddings):
            cur.execute(
                """
                INSERT INTO document_chunks (agency, filename, chunk_index, url, content, embedding)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (d["agency"], d["filename"], d["chunk_index"], d["url"], d["content"], emb),
            )
print(f"Inserted {len(docs)} chunks.")
