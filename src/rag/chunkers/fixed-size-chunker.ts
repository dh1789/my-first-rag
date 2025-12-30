import type { DocumentChunk, ChunkerConfig, ChunkerInterface } from '../../types/index.js';

/**
 * FixedSizeChunker - 고정 크기 청커
 *
 * Day 2: 가장 기본적인 청킹 전략
 * 일정한 문자 수로 문서를 분할합니다.
 */
export class FixedSizeChunker implements ChunkerInterface {
  private config: ChunkerConfig;

  constructor(config: Partial<ChunkerConfig> = {}) {
    this.config = {
      chunkSize: config.chunkSize ?? 1000,
      chunkOverlap: config.chunkOverlap ?? 200,
    };
  }

  chunk(document: DocumentChunk): DocumentChunk[] {
    const { content, metadata } = document;
    const { chunkSize, chunkOverlap } = this.config;

    // 작은 문서는 그대로 반환
    if (content.length <= chunkSize) {
      return [{
        content,
        metadata: { ...metadata, chunkIndex: 0, chunkTotal: 1 },
      }];
    }

    const chunks: DocumentChunk[] = [];
    let start = 0;
    let chunkIndex = 0;

    while (start < content.length) {
      const end = Math.min(start + chunkSize, content.length);
      const chunkContent = content.slice(start, end);

      chunks.push({
        content: chunkContent,
        metadata: {
          ...metadata,
          chunkIndex,
        },
      });

      start += chunkSize - chunkOverlap;
      chunkIndex++;
    }

    // 전체 청크 수 업데이트
    chunks.forEach(chunk => {
      chunk.metadata.chunkTotal = chunks.length;
    });

    return chunks;
  }
}
