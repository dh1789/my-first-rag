import fs from 'fs/promises';
import type { DocumentChunk, DocumentLoaderInterface } from '../../types/index.js';

/**
 * TextLoader - 텍스트 파일 로더
 *
 * Day 2: 가장 기본적인 문서 로더
 */
export class TextLoader implements DocumentLoaderInterface {
  async load(filePath: string): Promise<DocumentChunk[]> {
    const content = await fs.readFile(filePath, 'utf-8');

    // 빈 파일은 빈 배열 반환
    if (content.trim().length === 0) {
      return [];
    }

    return [{
      content,
      metadata: {
        source: filePath,
      },
    }];
  }
}
