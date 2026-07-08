import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from backend.services.pdf_extractor import extract_text_from_pdf
from backend.services.chunker import chunk_text
from backend.services.embedder import embed_texts
from backend.db.supabase_client import supabase
from backend.auth import verify_api_key

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/upload", dependencies=[Depends(verify_api_key)])
async def upload_document(file: UploadFile = File(...)):
    """Upload a PDF, extract text, embed chunks, and store everything in Supabase."""
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    # Step 1: Read file bytes
    file_bytes = await file.read()
    logger.info("Received file '%s' (%d bytes)", file.filename, len(file_bytes))

    # Step 2: Extract text
    try:
        text = extract_text_from_pdf(file_bytes)
    except Exception as exc:
        logger.error("PDF extraction failed: %s", exc)
        raise HTTPException(status_code=422, detail="Failed to extract text from this PDF.")
    if not text:
        raise HTTPException(status_code=422, detail="Could not extract text from this PDF.")

    # Step 3: Store document metadata
    try:
        doc_result = supabase.table("documents").insert({
            "filename": file.filename
        }).execute()
        document_id = doc_result.data[0]["id"]
    except Exception as exc:
        logger.error("Supabase document insert failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to store document metadata.")

    # Step 4: Chunk the text
    chunks = chunk_text(text)
    logger.info("Split into %d chunks", len(chunks))

    # Step 5: Embed all chunks
    try:
        embeddings = embed_texts(chunks)
    except Exception as exc:
        logger.error("Embedding failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to generate embeddings.")

    # Step 6: Store chunks + embeddings
    rows = [
        {
            "document_id": document_id,
            "content": chunk,
            "embedding": embedding,
            "chunk_index": i,
        }
        for i, (chunk, embedding) in enumerate(zip(chunks, embeddings))
    ]
    try:
        supabase.table("chunks").insert(rows).execute()
    except Exception as exc:
        logger.error("Supabase chunk insert failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to store chunks.")

    logger.info("Document '%s' uploaded successfully (id=%s)", file.filename, document_id)

    return {
        "document_id": document_id,
        "filename": file.filename,
        "chunks_stored": len(chunks),
    }


@router.get("/", dependencies=[Depends(verify_api_key)])
async def list_documents():
    """Return all uploaded documents ordered by creation date (newest first)."""
    try:
        result = supabase.table("documents") \
            .select("id, filename, created_at") \
            .order("created_at", desc=True) \
            .execute()
        return result.data
    except Exception as exc:
        logger.error("Failed to list documents: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to list documents.")


@router.delete("/{document_id}", dependencies=[Depends(verify_api_key)])
async def delete_document(document_id: str):
    """Delete a document and all its chunks from Supabase."""
    try:
        # Delete chunks first (foreign-key child)
        supabase.table("chunks").delete().eq("document_id", document_id).execute()
        # Then delete the document row
        result = supabase.table("documents").delete().eq("id", document_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Document not found.")
        logger.info("Deleted document %s", document_id)
        return {"deleted": document_id}
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Failed to delete document %s: %s", document_id, exc)
        raise HTTPException(status_code=500, detail="Failed to delete document.")