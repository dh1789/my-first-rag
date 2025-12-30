import { describe, it, expect } from 'vitest';
import { FixedSizeChunker } from './fixed-size-chunker.js';
import type { DocumentChunk } from '../../types/index.js';

describe('FixedSizeChunker', () => {
  describe('chunk', () => {
    it('should split document into fixed-size chunks', () => {
      const chunker = new FixedSizeChunker({ chunkSize: 100, chunkOverlap: 0 });
      const doc: DocumentChunk = {
        content: 'A'.repeat(250),
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      expect(chunks.length).toBe(3);
      expect(chunks[0].content.length).toBe(100);
      expect(chunks[1].content.length).toBe(100);
      expect(chunks[2].content.length).toBe(50);
    });

    it('should apply overlap between chunks', () => {
      const chunker = new FixedSizeChunker({ chunkSize: 100, chunkOverlap: 20 });
      const doc: DocumentChunk = {
        content: 'A'.repeat(160),
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      // 0-100 (첫 번째), 80-160 (두 번째)
      expect(chunks.length).toBe(2);
      expect(chunks[0].content.length).toBe(100);
      expect(chunks[1].content.length).toBe(80);
    });

    it('should return document as-is if smaller than chunkSize', () => {
      const chunker = new FixedSizeChunker({ chunkSize: 100, chunkOverlap: 0 });
      const doc: DocumentChunk = {
        content: 'Short text',
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      expect(chunks.length).toBe(1);
      expect(chunks[0].content).toBe('Short text');
    });

    it('should preserve metadata in all chunks', () => {
      const chunker = new FixedSizeChunker({ chunkSize: 50, chunkOverlap: 0 });
      const doc: DocumentChunk = {
        content: 'A'.repeat(100),
        metadata: { source: 'test.txt', author: 'John' },
      };

      const chunks = chunker.chunk(doc);

      chunks.forEach((chunk, index) => {
        expect(chunk.metadata.source).toBe('test.txt');
        expect(chunk.metadata.chunkIndex).toBe(index);
      });
    });
  });
});
