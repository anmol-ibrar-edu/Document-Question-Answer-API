from backend.db.supabase_client import supabase
from backend.services.embedder import embed_query   # use the query-specific function

def retrieve_relevant_chunks(question: str, document_id: str, top_k: int = 5):
    query_embedding = embed_query(question)   # retrieval_query task_type

    result = supabase.rpc("match_chunks", {
        "query_embedding": query_embedding,
        "document_id": document_id,
        "match_count": top_k
    }).execute()

    return result.data