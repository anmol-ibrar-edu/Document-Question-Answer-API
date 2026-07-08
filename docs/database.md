# Database Setup

We use **Supabase (PostgreSQL)** with the `pgvector` extension for storing and querying vector embeddings.

## Configuration

Run this SQL in your Supabase SQL Editor to create the required tables and matching function:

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

-- Matching function for Semantic Search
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
