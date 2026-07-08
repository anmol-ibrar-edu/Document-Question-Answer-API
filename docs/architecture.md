# Architecture & Tech Stack

## How It Works

1. **Upload**: A user uploads a PDF document via the React frontend.
2. **Extraction**: The FastAPI backend extracts text from the PDF using PyMuPDF.
3. **Processing**: The text is chunked with overlap, and embedded using the **Gemini Embedding API**.
4. **Storage**: Embeddings and chunk metadata are stored in **Supabase** with the `pgvector` extension for semantic search.
5. **Querying**: When a user asks a question, it is embedded and matched against stored chunks using a cosine similarity search function (`match_chunks`).
6. **Answering**: The top relevant chunks are sent to **Gemini 2.0 Flash** as context to generate a precise, natural-language answer.

## Tech Stack

| Layer     | Technology                          | Description |
|-----------|-------------------------------------|-------------|
| Backend   | Python, FastAPI                     | High-performance API framework |
| AI / LLM  | Google Gemini API                   | Text embeddings and chat generation |
| Database  | Supabase (PostgreSQL + pgvector)    | Vector database for semantic search |
| Frontend  | React 19, Vite 8                    | Modern UI with glassmorphism design |
| Container | Docker, Docker Compose, Nginx       | Containerization and reverse proxying |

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
├── docs/                       # Project documentation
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
└── .env
```
