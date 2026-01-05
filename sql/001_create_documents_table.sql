-- RAG Day 3: 벡터 테이블 생성
-- Supabase SQL Editor에서 실행

-- 1. pgvector 확장 활성화
create extension if not exists vector;

-- 2. documents 테이블 생성
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  embedding vector(1024),  -- Voyage AI voyage-3 모델은 1024차원
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now()
);

-- 3. 벡터 검색을 위한 인덱스 생성 (IVFFlat)
-- 문서 1000개 이상일 때 성능 향상
create index if not exists documents_embedding_idx
  on documents
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- 4. 메타데이터 검색을 위한 GIN 인덱스
create index if not exists documents_metadata_idx
  on documents
  using gin (metadata);

-- 5. 생성 시간 인덱스
create index if not exists documents_created_at_idx
  on documents (created_at desc);
