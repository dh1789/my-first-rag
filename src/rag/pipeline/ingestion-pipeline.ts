import type { DocumentChunk, DocumentLoaderInterface, ChunkerInterface } from '../../types/index.js';

/**
 * IngestionPipeline - 문서 처리 파이프라인
 *
 * Day 2: Loader와 Chunker를 조합하여
 * 완전한 문서 처리 파이프라인을 구성합니다.
 */
export class IngestionPipeline {
  private loader: DocumentLoaderInterface;
  private chunker: ChunkerInterface;

  constructor(loader: DocumentLoaderInterface, chunker: ChunkerInterface) {
    this.loader = loader;
    this.chunker = chunker;
  }

  /**
   * 단일 소스에서 문서를 로드하고 청킹합니다.
   */
  async run(source: string): Promise<DocumentChunk[]> {
    // 1. 문서 로드
    const documents = await this.loader.load(source);

    if (documents.length === 0) {
      return [];
    }

    // 2. 각 문서를 청킹하고 결과를 평탄화
    const allChunks: DocumentChunk[] = [];

    for (const doc of documents) {
      const chunks = this.chunker.chunk(doc);
      allChunks.push(...chunks);
    }

    return allChunks;
  }

  /**
   * 여러 소스에서 문서를 일괄 처리합니다.
   */
  async runBatch(sources: string[]): Promise<DocumentChunk[]> {
    const allChunks: DocumentChunk[] = [];

    for (const source of sources) {
      const chunks = await this.run(source);
      allChunks.push(...chunks);
    }

    return allChunks;
  }
}
