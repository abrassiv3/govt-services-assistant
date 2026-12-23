import psycopg
from pgvector.psycopg import register_vector
from sentence_transformers import SentenceTransformer

DSN = "postgresql://postgres:postgres@localhost:5433/rag_db"

# Add trust_remote_code=True if running sentence-transformers < 5.3.0
model = SentenceTransformer("nomic-ai/nomic-embed-text-v1.5")

docs = [
    {
        "agency": "KRA",
        "filename": "kra_itax_guide.txt",
        "chunk_index": 0,
        "url": "https://itax.kra.go.ke",
        "content": "Log in to iTax, open Certificates, and apply for a Tax Compliance Certificate (TCC). Valid for 12 months at no fee when compliant.",
    },
    {
        "agency": "BRS",
        "filename": "brs_business_guide.txt",
        "chunk_index": 0,
        "url": "https://accounts.ecitizen.go.ke/en/agencies",
        "content": "Request CR12 extracts and register companies (Cap 486) through the Business Registration Service on eCitizen.",
    },
]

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
