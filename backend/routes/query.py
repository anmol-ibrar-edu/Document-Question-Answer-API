import logging
import os

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from backend.services.retriever import retrieve_relevant_chunks
from backend.auth import verify_api_key

from google import genai
from openai import OpenAI

logger = logging.getLogger(__name__)
router = APIRouter()

# ---------------------------
# Gemini Client
# ---------------------------
_gemini_client = None


def get_gemini_client():
    global _gemini_client

    if _gemini_client is None:
        _gemini_client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY")
        )

    return _gemini_client


# ---------------------------
# OpenRouter Client
# ---------------------------
_openrouter_client = None


def get_openrouter_client():
    global _openrouter_client

    if _openrouter_client is None:
        _openrouter_client = OpenAI(
            api_key=os.getenv("OPENROUTER_API_KEY"),
            base_url="https://openrouter.ai/api/v1",
        )

    return _openrouter_client


class QueryRequest(BaseModel):
    document_id: str
    question: str


def generate_with_gemini(prompt: str) -> str:
    """Generate response using Gemini."""

    response = get_gemini_client().models.generate_content(
        model="gemini-2.0-flash",
        contents=prompt,
    )

    return response.text


def generate_with_openrouter(prompt: str) -> str:
    """Generate response using OpenRouter."""

    client = get_openrouter_client()

    response = client.chat.completions.create(
        model="google/gemini-2.5-flash",  # Change to any OpenRouter model you prefer
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
        temperature=0.2,
        max_tokens=512,
    )

    return response.choices[0].message.content


@router.post("/ask", dependencies=[Depends(verify_api_key)])
async def ask_question(request: QueryRequest):

    logger.info(
        "Question for doc %s: %s",
        request.document_id,
        request.question[:80],
    )

    chunks = retrieve_relevant_chunks(
        request.question,
        request.document_id,
    )

    if not chunks:
        raise HTTPException(
            status_code=404,
            detail="No relevant content found.",
        )

    context = "\n\n---\n\n".join(
        [c["content"] for c in chunks]
    )

    prompt = f"""
You are a helpful assistant answering questions about a document.

Use ONLY the context below to answer.
If the answer is not present in the context, clearly say you cannot find it.

Context:
{context}

Question:
{request.question}

Answer:
"""

    answer = None

    # ---------------------------------
    # Try Gemini First
    # ---------------------------------
    try:
        logger.info("Using Gemini API")

        answer = generate_with_gemini(prompt)

    except Exception as gemini_error:

        logger.exception(
            "Gemini failed. Falling back to OpenRouter."
        )

        # ---------------------------------
        # Fallback to OpenRouter
        # ---------------------------------
        try:

            logger.info("Using OpenRouter API")

            answer = generate_with_openrouter(prompt)

        except Exception as openrouter_error:

            logger.exception(
                "OpenRouter also failed."
            )

            raise HTTPException(
                status_code=502,
                detail={
                    "message": "Both Gemini and OpenRouter are unavailable.",
                    "gemini_error": str(gemini_error),
                    "openrouter_error": str(openrouter_error),
                },
            )

    return {
        "answer": answer,
        "sources": [
            c["content"][:200]
            for c in chunks
        ],
    }