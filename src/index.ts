/**
 * my-first-rag - RAG (Retrieval Augmented Generation) System
 *
 * Day 1: 기본 구조 및 설정
 * Day 2: 문서 처리 및 청킹
 * Day 3: 임베딩과 벡터 데이터베이스
 */

// Day 1: Core
export { SimpleRAG } from './rag/simple-rag.js';

// Day 2: Loaders
export { TextLoader } from './rag/loaders/text-loader.js';
export { MarkdownLoader } from './rag/loaders/markdown-loader.js';

// Day 2: Chunkers
export { FixedSizeChunker } from './rag/chunkers/fixed-size-chunker.js';
export { RecursiveChunker } from './rag/chunkers/recursive-chunker.js';

// Day 2: Pipeline
export { IngestionPipeline } from './rag/pipeline/ingestion-pipeline.js';

// Day 3: Embedders
export { VoyageEmbedder } from './rag/embedders/voyage-embedder.js';

// Day 3: Vector Stores
export { SupabaseVectorStore } from './rag/stores/supabase-vector-store.js';

// Types
export type {
  RAGConfig,
  RAGSystem,
  Document,
  DocumentMetadata,
  DocumentChunk,
  ChunkerConfig,
  DocumentLoaderInterface,
  ChunkerInterface,
  Answer,
  Source,
  // Day 3 Types
  EmbeddingVector,
  EmbedderConfig,
  EmbeddingResult,
  EmbedderInterface,
  VectorStoreConfig,
  VectorDocument,
  SearchResult,
  VectorStoreInterface,
} from './types/index.js';
