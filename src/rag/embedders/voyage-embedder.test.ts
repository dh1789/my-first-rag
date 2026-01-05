/**
 * Voyage AI Embedder 테스트 - Day 3
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VoyageEmbedder } from './voyage-embedder';
import type { EmbedderConfig } from '../../types';

// Voyage AI 모킹
vi.mock('voyageai', () => {
  return {
    VoyageAIClient: vi.fn().mockImplementation(() => ({
      embed: vi.fn().mockResolvedValue({
        data: [{ embedding: new Array(1024).fill(0.1) }],
        model: 'voyage-3',
        usage: { totalTokens: 10 }
      })
    }))
  };
});

describe('VoyageEmbedder', () => {
  let embedder: VoyageEmbedder;
  const config: EmbedderConfig = {
    apiKey: 'test-api-key',
    model: 'voyage-3'
  };

  beforeEach(() => {
    vi.clearAllMocks();
    embedder = new VoyageEmbedder(config);
  });

  describe('constructor', () => {
    it('설정값으로 초기화된다', () => {
      expect(embedder).toBeDefined();
    });

    it('API 키가 없으면 에러를 던진다', () => {
      expect(() => new VoyageEmbedder({ apiKey: '' })).toThrow('API key is required');
    });
  });

  describe('embed', () => {
    it('텍스트를 벡터로 변환한다', async () => {
      const result = await embedder.embed('Hello, world!');

      expect(result).toHaveProperty('embedding');
      expect(result.embedding).toBeInstanceOf(Array);
      expect(result.embedding.length).toBe(1024);
    });

    it('모델 정보를 반환한다', async () => {
      const result = await embedder.embed('Hello, world!');

      expect(result.model).toBe('voyage-3');
    });

    it('토큰 사용량을 반환한다', async () => {
      const result = await embedder.embed('Hello, world!');

      expect(result.usage).toHaveProperty('totalTokens');
      expect(result.usage.totalTokens).toBeGreaterThan(0);
    });

    it('빈 텍스트는 에러를 던진다', async () => {
      await expect(embedder.embed('')).rejects.toThrow('Text cannot be empty');
    });
  });

  describe('embedBatch', () => {
    it('여러 텍스트를 한 번에 임베딩한다', async () => {
      const { VoyageAIClient } = await import('voyageai');
      vi.mocked(VoyageAIClient).mockImplementation(() => ({
        embed: vi.fn().mockResolvedValue({
          data: [
            { embedding: new Array(1024).fill(0.1) },
            { embedding: new Array(1024).fill(0.2) }
          ],
          model: 'voyage-3',
          usage: { totalTokens: 20 }
        })
      }) as any);

      const newEmbedder = new VoyageEmbedder(config);
      const results = await newEmbedder.embedBatch(['Hello', 'World']);

      expect(results).toHaveLength(2);
      expect(results[0].embedding).toBeInstanceOf(Array);
      expect(results[1].embedding).toBeInstanceOf(Array);
    });

    it('빈 배열은 빈 결과를 반환한다', async () => {
      const results = await embedder.embedBatch([]);

      expect(results).toEqual([]);
    });
  });
});
