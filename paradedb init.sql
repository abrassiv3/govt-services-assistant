CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_search;

CREATE TABLE IF NOT EXISTS document_chunks (
    id BIGSERIAL PRIMARY KEY,
    agency TEXT NOT NULL,           -- e.g., 'KRA', 'NTSA', 'NRB', 'DIS', 'SHA', 'BRS'
    filename TEXT NOT NULL,         -- e.g., 'kra_itax_guide.txt'
    chunk_index INT NOT NULL,
    url TEXT,                       -- e.g., 'https://itax.kra.go.ke'
    content TEXT NOT NULL,
    embedding vector(768) NOT NULL  -- nomic-embed-text-v1.5 default dimension
);

-- 1. Vector index (pgvector HNSW, cosine distance)
CREATE INDEX IF NOT EXISTS chunks_embedding_hnsw_idx
    ON document_chunks USING hnsw (embedding vector_cosine_ops);

-- 2. BM25 full-text index (ParadeDB pg_search)
-- Default Unicode tokenizer keeps terms like CR12, eTIMS, and Maisha intact without English-only stemming
CREATE INDEX IF NOT EXISTS chunks_bm25_idx
    ON document_chunks USING paradedb (id, agency, filename, content);
