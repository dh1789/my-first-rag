import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SimpleRAG } from './simple-rag.js';
import type { RAGConfig, Document } from '../types/index.js';

// Mock Anthropic SDK
vi.mock('@anthropic-ai/sdk', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [{ type: 'text', text: 'Mocked response from Claude' }],
        }),
      },
    })),
  };
});

describe('SimpleRAG', () => {
  const mockConfig: RAGConfig = {
    anthropicApiKey: 'test-api-key',
  };

  describe('constructor', () => {
    it('should create an instance with valid config', () => {
      const rag = new SimpleRAG(mockConfig);
      expect(rag).toBeInstanceOf(SimpleRAG);
    });

    it('should throw error if anthropicApiKey is missing', () => {
      expect(() => new SimpleRAG({ anthropicApiKey: '' })).toThrow();
    });
  });

  describe('ingest', () => {
    it('should accept documents without throwing', async () => {
      const rag = new SimpleRAG(mockConfig);
      const documents: Document[] = [
        { content: 'Test content', metadata: { source: 'test.txt' } },
      ];

      await expect(rag.ingest(documents)).resolves.not.toThrow();
    });

    it('should log the number of documents to be indexed', async () => {
      const consoleSpy = vi.spyOn(console, 'log');
      const rag = new SimpleRAG(mockConfig);
      const documents: Document[] = [
        { content: 'Doc 1', metadata: { source: 'doc1.txt' } },
        { content: 'Doc 2', metadata: { source: 'doc2.txt' } },
      ];

      await rag.ingest(documents);

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('2'));
      consoleSpy.mockRestore();
    });
  });

  describe('query', () => {
    it('should return an Answer object with text and sources', async () => {
      const rag = new SimpleRAG(mockConfig);
      const answer = await rag.query('What is RAG?');

      expect(answer).toHaveProperty('text');
      expect(answer).toHaveProperty('sources');
      expect(Array.isArray(answer.sources)).toBe(true);
    });

    it('should call Claude API with the question', async () => {
      const rag = new SimpleRAG(mockConfig);
      const answer = await rag.query('What is RAG?');

      expect(answer.text).toBe('Mocked response from Claude');
    });

    it('should return empty sources for Day 1 (no vector search yet)', async () => {
      const rag = new SimpleRAG(mockConfig);
      const answer = await rag.query('Any question');

      expect(answer.sources).toHaveLength(0);
    });
  });
});
