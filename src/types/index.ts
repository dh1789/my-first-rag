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

// ============================================
// Day 2: Document Processing & Chunking Types
// ============================================

/**
 * 청킹된 문서 조각
 */
export interface DocumentChunk {
  content: string;
  metadata: DocumentMetadata & {
    chunkIndex?: number;
    chunkTotal?: number;
  };
}

/**
 * 청커 설정
 */
export interface ChunkerConfig {
  chunkSize: number;
  chunkOverlap: number;
  separators?: string[];
  minChunkSize?: number;
}

/**
 * 문서 로더 인터페이스
 */
export interface DocumentLoaderInterface {
  load(source: string): Promise<DocumentChunk[]>;
}

/**
 * 청커 인터페이스
 */
export interface ChunkerInterface {
  chunk(document: DocumentChunk): DocumentChunk[];
}

// ============================================
// Day 3: Embedding & Vector Database Types
// ============================================

/**
 * 임베딩 벡터 (숫자 배열)
 */
export type EmbeddingVector = number[];

/**
 * 임베딩 설정
 */
export interface EmbedderConfig {
  apiKey: string;
  model?: string;
}

/**
 * 임베딩 결과
 */
export interface EmbeddingResult {
  embedding: EmbeddingVector;
  model: string;
  usage: {
    totalTokens: number;
  };
}

/**
 * 임베더 인터페이스
 */
export interface EmbedderInterface {
  embed(text: string): Promise<EmbeddingResult>;
  embedBatch(texts: string[]): Promise<EmbeddingResult[]>;
}

/**
 * 벡터 저장소 설정
 */
export interface VectorStoreConfig {
  supabaseUrl: string;
  supabaseKey: string;
  tableName?: string;
}

/**
 * 벡터와 함께 저장되는 문서
 */
export interface VectorDocument {
  id?: string;
  content: string;
  embedding: EmbeddingVector;
  metadata: DocumentMetadata;
}

/**
 * 검색 결과
 */
export interface SearchResult {
  id: string;
  content: string;
  metadata: DocumentMetadata;
  similarity: number;
}

/**
 * 벡터 저장소 인터페이스
 */
export interface VectorStoreInterface {
  store(documents: VectorDocument[]): Promise<string[]>;
  search(embedding: EmbeddingVector, limit?: number): Promise<SearchResult[]>;
  delete(ids: string[]): Promise<void>;
}
