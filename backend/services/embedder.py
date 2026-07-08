import os
from google import genai
from google.genai import types
from typing import List

_client = None

def get_client():
    global _client
    if _client is None:
        _client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY"),
            http_options={"api_version": "v1"}  # ← force v1, not v1beta
        )
    return _client

def embed_texts(texts: List[str]) -> List[List[float]]:
    embeddings = []
    for text in texts:
        result = get_client().models.embed_content(
            model="gemini-embedding-001",  # ← no "models/" prefix
            contents=text,
            config=types.EmbedContentConfig(task_type="RETRIEVAL_DOCUMENT")
        )
        embeddings.append(result.embeddings[0].values)
    return embeddings

def embed_query(question: str) -> List[float]:
    result = get_client().models.embed_content(
        model="gemini-embedding-001",      # ← no "models/" prefix
        contents=question,
        config=types.EmbedContentConfig(task_type="RETRIEVAL_QUERY")
    )
    return result.embeddings[0].values