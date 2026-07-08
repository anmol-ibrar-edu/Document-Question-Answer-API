# DocuMind — AI Document Q&A

Upload any PDF and ask natural-language questions about it, powered by **Gemini AI** and **Supabase pgvector**.

## How It Works

1. **Upload** a PDF document
2. Text is extracted (PyMuPDF), chunked, and embedded using **Gemini Embedding API**
3. Embeddings are stored in **Supabase** with pgvector for semantic search
4. Your questions are embedded and matched against stored chunks
5. The top relevant chunks are sent to **Gemini 2.0 Flash** to generate a precise answer

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Python, FastAPI, Gemini API         |
| Database  | Supabase (PostgreSQL + pgvector)    |
| Frontend  | React 19, Vite 8                    |
| Container | Docker, Docker Compose, Nginx       |

## Prerequisites

- **Docker** & **Docker Compose** installed
- A **Supabase** project with pgvector enabled
- A **Google AI (Gemini)** API key

### Supabase Setup

Run this SQL in your Supabase SQL Editor to create the required tables and function:

```sql
-- Enable the pgvector extension
create extension if not exists vector;

-- Documents table
create table if not exists documents (
  id uuid default gen_random_uuid() primary key,
  filename text not null,
  created_at timestamptz default now()
);

-- Chunks table
create table if not exists chunks (
  id uuid default gen_random_uuid() primary key,
  document_id uuid references documents(id) on delete cascade,
  content text not null,
  embedding vector(3072),
  chunk_index int not null,
  created_at timestamptz default now()
);

-- Create an index for fast similarity search
create index if not exists chunks_embedding_idx on chunks
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Matching function
create or replace function match_chunks(
  query_embedding vector(3072),
  document_id uuid,
  match_count int default 5
)
returns table (
  id uuid,
  content text,
  chunk_index int,
  similarity float
)
language plpgsql
as $$
begin
  return query
    select
      c.id,
      c.content,
      c.chunk_index,
      1 - (c.embedding <=> query_embedding) as similarity
    from chunks c
    where c.document_id = match_chunks.document_id
    order by c.embedding <=> query_embedding
    limit match_count;
end;
$$;
```

## Quick Start

### 1. Configure environment

Edit the `.env` file in the project root:

```env
GEMINI_API_KEY=your-gemini-api-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_KEY=your-anon-key
APP_API_KEY=your-secret-api-key
```

### 2. Run with Docker Compose

```bash
docker compose up --build
```

This starts:
- **Backend** at `http://localhost:8000`
- **Frontend** at `http://localhost:3000`

The frontend automatically proxies API calls to the backend via Nginx.

### 3. Run locally (without Docker)

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn backend.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method   | Endpoint                        | Auth     | Description                    |
|----------|---------------------------------|----------|--------------------------------|
| `GET`    | `/`                             | —        | Root status check              |
| `GET`    | `/health`                       | —        | Docker health probe            |
| `POST`   | `/api/documents/upload`         | API Key  | Upload and process a PDF       |
| `GET`    | `/api/documents/`               | API Key  | List all uploaded documents    |
| `DELETE` | `/api/documents/{document_id}`  | API Key  | Delete document and its chunks |
| `POST`   | `/api/query/ask`                | API Key  | Ask a question about a doc     |

All protected endpoints require the `X-API-Key` header matching `APP_API_KEY`.

## Project Structure

```
Document Q&A API/
├── backend/
│   ├── main.py                 # FastAPI app entry
│   ├── auth.py                 # API key validation
│   ├── routes/
│   │   ├── documents.py        # Upload, list, delete endpoints
│   │   └── query.py            # Q&A endpoint
│   ├── services/
│   │   ├── pdf_extractor.py    # PyMuPDF text extraction
│   │   ├── chunker.py          # Text chunking with overlap
│   │   ├── embedder.py         # Gemini embedding API
│   │   └── retriever.py        # Vector similarity search
│   ├── db/
│   │   └── supabase_client.py  # Supabase client singleton
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main layout
│   │   ├── services/api.js     # API client
│   │   └── components/
│   │       ├── Sidebar.jsx     # Document list sidebar
│   │       ├── HeroScreen.jsx  # Landing / upload screen
│   │       ├── UploadPanel.jsx # Drag-and-drop upload
│   │       └── QueryPanel.jsx  # Chat-style Q&A
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env
└── README.md
```