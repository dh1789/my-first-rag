import { describe, it, expect } from 'vitest';
import { RecursiveChunker } from './recursive-chunker.js';
import type { DocumentChunk } from '../../types/index.js';

describe('RecursiveChunker', () => {
  describe('chunk', () => {
    it('should split by paragraph first, then by sentence', () => {
      const chunker = new RecursiveChunker(30);
      const doc: DocumentChunk = {
        content: 'First paragraph here.\n\nSecond paragraph here.',
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      expect(chunks.length).toBe(2);
      expect(chunks[0].content).toBe('First paragraph here.');
      expect(chunks[1].content).toBe('Second paragraph here.');
    });

    it('should use hierarchical separators', () => {
      const chunker = new RecursiveChunker(100);
      const doc: DocumentChunk = {
        content: 'Line 1\nLine 2\nLine 3',
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      expect(chunks.length).toBe(1); // 전체가 100자 미만이므로 하나
    });

    it('should force split when all separators exhausted', () => {
      const chunker = new RecursiveChunker(10);
      const doc: DocumentChunk = {
        content: 'A'.repeat(25),
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      expect(chunks.length).toBe(3);
      expect(chunks[0].content.length).toBe(10);
      expect(chunks[1].content.length).toBe(10);
      expect(chunks[2].content.length).toBe(5);
    });

    it('should preserve metadata with chunkIndex', () => {
      const chunker = new RecursiveChunker(20);
      const doc: DocumentChunk = {
        content: 'Para 1\n\nPara 2\n\nPara 3',
        metadata: { source: 'test.txt', title: 'Test' },
      };

      const chunks = chunker.chunk(doc);

      chunks.forEach((chunk, index) => {
        expect(chunk.metadata.source).toBe('test.txt');
        expect(chunk.metadata.title).toBe('Test');
        expect(chunk.metadata.chunkIndex).toBe(index);
      });
    });

    it('should return document as-is if smaller than maxSize', () => {
      const chunker = new RecursiveChunker(100);
      const doc: DocumentChunk = {
        content: 'Short text',
        metadata: { source: 'test.txt' },
      };

      const chunks = chunker.chunk(doc);

      expect(chunks.length).toBe(1);
      expect(chunks[0].content).toBe('Short text');
    });
  });
});
