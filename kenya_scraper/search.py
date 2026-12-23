import psycopg
from pgvector.psycopg import register_vector
from sentence_transformers import SentenceTransformer

DSN = "postgresql://postgres:postgres@localhost:5433/rag_db"
model = SentenceTransformer("nomic-ai/nomic-embed-text-v1.5")

def hybrid_search(question: str, agency: str = "ALL", top_k: int = 5, rrf_k: int = 60):
    query_vec = model.encode(
        f"search_query: {question}",
        normalize_embeddings=True,
    )
    agency_filter = None if agency == "ALL" else agency

    sql = """
    WITH semantic AS (
        SELECT
            id,
            (embedding <=> %(vec)s) AS distance,
            ROW_NUMBER() OVER (ORDER BY embedding <=> %(vec)s) AS rank
        FROM document_chunks
        WHERE (%(agency)s::text IS NULL OR agency = %(agency)s)
        ORDER BY embedding <=> %(vec)s
        LIMIT 20
    ),
    lexical AS (
        SELECT
            id,
            pdb.score(id) AS bm25_score,
            ROW_NUMBER() OVER (ORDER BY pdb.score(id) DESC) AS rank
        FROM document_chunks
        WHERE content ||| %(q)s
          AND (%(agency)s::text IS NULL OR agency = %(agency)s)
        ORDER BY pdb.score(id) DESC
        LIMIT 20
    ),
    fused AS (
        SELECT
            COALESCE(s.id, l.id) AS id,
            s.distance,
            l.bm25_score,
            COALESCE(1.0 / (%(rrf_k)s + s.rank), 0.0)
              + COALESCE(1.0 / (%(rrf_k)s + l.rank), 0.0) AS rrf_score
        FROM semantic s
        FULL OUTER JOIN lexical l ON s.id = l.id
    )
    SELECT
        d.filename,
        d.chunk_index AS chunk,
        d.url,
        d.content,
        f.distance,
        f.bm25_score,
        f.rrf_score
    FROM fused f
    JOIN document_chunks d ON d.id = f.id
    ORDER BY f.rrf_score DESC
    LIMIT %(top_k)s;
    """

    with psycopg.connect(DSN) as conn:
        register_vector(conn)
        with conn.cursor() as cur:
            cur.execute(
                sql,
                {
                    "vec": query_vec,
                    "q": question,
                    "agency": agency_filter,
                    "rrf_k": rrf_k,
                    "top_k": top_k,
                },
            )
            cols = [desc[0] for desc in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]

if __name__ == "__main__":
    results = hybrid_search("How do I get a CR12 on eCitizen?", agency="ALL")
    for r in results:
        print(f"[{r['rrf_score']:.4f}] {r['filename']} #{r['chunk']} | dist={r['distance']} | bm25={r['bm25_score']}")
