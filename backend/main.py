import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from backend.routes import documents, query

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Document Q&A API",
    description="Upload PDFs and ask natural-language questions powered by Gemini + Supabase pgvector.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(query.router, prefix="/api/query", tags=["query"])


@app.get("/", tags=["health"])
def root():
    return {"status": "ok", "service": "Document Q&A API"}


@app.get("/health", tags=["health"])
def health_check():
    """Lightweight probe for Docker / load-balancer health checks."""
    return {"status": "healthy"}