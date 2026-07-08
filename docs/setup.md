# Setup & Installation

## Prerequisites

- **Docker** & **Docker Compose** installed
- A **Supabase** project with pgvector enabled (see [Database Setup](database.md))
- A **Google AI (Gemini)** API key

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

### 2. Run with Docker Compose (Recommended)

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
