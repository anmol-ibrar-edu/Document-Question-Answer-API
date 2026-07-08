# API Documentation

## Base URL
When running via Docker Compose, the backend is available at `http://localhost:8000`. The frontend proxies requests to `/api/*`.

## Authentication
All protected endpoints require the `X-API-Key` header matching the `APP_API_KEY` defined in the `.env` file.

| Method   | Endpoint                        | Auth     | Description                    |
|----------|---------------------------------|----------|--------------------------------|
| `GET`    | `/`                             | —        | Root status check              |
| `GET`    | `/health`                       | —        | Docker health probe            |
| `POST`   | `/api/documents/upload`         | API Key  | Upload and process a PDF       |
| `GET`    | `/api/documents/`               | API Key  | List all uploaded documents    |
| `DELETE` | `/api/documents/{document_id}`  | API Key  | Delete document and its chunks |
| `POST`   | `/api/query/ask`                | API Key  | Ask a question about a doc     |

## Endpoints Details

### `POST /api/documents/upload`
Uploads a PDF document, extracts text, chunks it, generates embeddings, and stores them in Supabase.
- **Request Body**: `multipart/form-data` with `file` (PDF file)
- **Response**: `{ "document_id": "uuid", "filename": "name.pdf", "chunks_stored": 12 }`

### `POST /api/query/ask`
Queries a document using a natural language question.
- **Request Body**: `application/json`
  ```json
  {
    "document_id": "uuid",
    "question": "What is this document about?"
  }
  ```
- **Response**: `{ "answer": "...", "sources": ["..."] }`
