/**
 * my-first-rag - RAG (Retrieval Augmented Generation) System
 *
 * Day 1: 기본 구조 및 설정
 * Day 2: 문서 처리 및 청킹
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
} from './types/index.js';
