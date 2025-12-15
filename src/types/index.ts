/**
 * RAG System Types - Day 1
 */

/**
 * 문서 메타데이터
 */
export interface DocumentMetadata {
  source: string;
  title?: string;
  [key: string]: unknown;
}

/**
 * RAG 시스템에 입력되는 문서
 */
export interface Document {
  content: string;
  metadata: DocumentMetadata;
}

/**
 * 검색된 문서 출처 정보
 */
export interface Source {
  content: string;
  metadata: DocumentMetadata;
  score: number;
}

/**
 * RAG 시스템의 답변
 */
export interface Answer {
  text: string;
  sources: Source[];
}

/**
 * SimpleRAG 설정
 */
export interface RAGConfig {
  anthropicApiKey: string;
  supabaseUrl?: string;
  supabaseKey?: string;
  model?: string;
}

/**
 * RAG 시스템 인터페이스
 */
export interface RAGSystem {
  ingest(documents: Document[]): Promise<void>;
  query(question: string): Promise<Answer>;
}
