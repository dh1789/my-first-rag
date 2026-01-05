-- RAG Day 3: 유사도 검색 RPC 함수
-- Supabase SQL Editor에서 실행

-- match_documents 함수 생성
-- 코사인 유사도 기반 벡터 검색
create or replace function match_documents(
  query_embedding vector(1024),
  match_count int default 5,
  match_threshold float default 0.0
)
returns table (
  id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    d.id,
    d.content,
    d.metadata,
    1 - (d.embedding <=> query_embedding) as similarity
  from documents d
  where 1 - (d.embedding <=> query_embedding) > match_threshold
  order by d.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- 함수에 대한 코멘트
comment on function match_documents is
  'RAG 시스템을 위한 코사인 유사도 기반 벡터 검색 함수';
