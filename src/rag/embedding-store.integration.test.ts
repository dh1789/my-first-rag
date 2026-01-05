/**
 * Day 3 통합 테스트
 * 임베딩 → 저장 → 검색 전체 플로우 테스트
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VoyageEmbedder } from './embedders/voyage-embedder';
import { SupabaseVectorStore } from './stores/supabase-vector-store';
import type { DocumentChunk } from '../types';

// Voyage AI 모킹
vi.mock('voyageai', () => ({
  VoyageAIClient: vi.fn().mockImplementation(() => ({
    embed: vi.fn().mockImplementation(({ input }) => ({
      data: input.map(() => ({ embedding: new Array(1024).fill(0.1) })),
      model: 'voyage-3',
      usage: { total_tokens: input.length * 10 }
    }))
  }))
}));

// Supabase 모킹
const mockRpc = vi.fn();
const mockFrom = vi.fn();

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: mockFrom,
    rpc: mockRpc
  }))
}));

describe('Day 3 통합 테스트: 임베딩과 벡터 저장소', () => {
  let embedder: VoyageEmbedder;
  let store: SupabaseVectorStore;

  beforeEach(() => {
    vi.clearAllMocks();

    embedder = new VoyageEmbedder({ apiKey: 'test-key' });
    store = new SupabaseVectorStore({
      supabaseUrl: 'https://test.supabase.co',
      supabaseKey: 'test-key'
    });

    // Store 모킹
    mockFrom.mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({
          data: [{ id: 'uuid-1' }, { id: 'uuid-2' }],
          error: null
        })
      })
    });

    // Search 모킹
    mockRpc.mockResolvedValue({
      data: [
        {
          id: 'uuid-1',
          content: 'RAG는 검색 증강 생성입니다.',
          metadata: { source: 'rag-intro.md' },
          similarity: 0.95
        }
      ],
      error: null
    });
  });

  describe('전체 플로우', () => {
    it('청크를 임베딩하고 저장한 후 검색할 수 있다', async () => {
      // 1. 문서 청크 준비
      const chunks: DocumentChunk[] = [
        {
          content: 'RAG는 검색 증강 생성입니다.',
          metadata: { source: 'rag-intro.md', chunkIndex: 0 }
        },
        {
          content: '벡터 데이터베이스는 임베딩을 저장합니다.',
          metadata: { source: 'vector-db.md', chunkIndex: 0 }
        }
      ];

      // 2. 임베딩 생성
      const embeddings = await embedder.embedBatch(
        chunks.map(c => c.content)
      );

      expect(embeddings).toHaveLength(2);
      expect(embeddings[0].embedding).toHaveLength(1024);

      // 3. 벡터 저장
      const documents = chunks.map((chunk, i) => ({
        content: chunk.content,
        embedding: embeddings[i].embedding,
        metadata: chunk.metadata
      }));

      const ids = await store.store(documents);

      expect(ids).toHaveLength(2);

      // 4. 유사도 검색
      const queryEmbedding = await embedder.embed('RAG란 무엇인가요?');
      const results = await store.search(queryEmbedding.embedding, 5);

      expect(results).toHaveLength(1);
      expect(results[0].similarity).toBeGreaterThan(0.9);
      expect(results[0].content).toContain('RAG');
    });
  });

  describe('에러 처리', () => {
    it('임베딩 실패 시 적절한 에러를 던진다', async () => {
      await expect(embedder.embed('')).rejects.toThrow('Text cannot be empty');
    });

    it('검색 실패 시 적절한 에러를 던진다', async () => {
      mockRpc.mockResolvedValue({
        data: null,
        error: { message: 'RPC function not found' }
      });

      const embedding = new Array(1024).fill(0.1);
      await expect(store.search(embedding)).rejects.toThrow('RPC function not found');
    });
  });

  describe('배치 처리', () => {
    it('대량의 청크를 효율적으로 처리한다', async () => {
      const chunks: DocumentChunk[] = Array.from({ length: 10 }, (_, i) => ({
        content: `문서 내용 ${i + 1}`,
        metadata: { source: `doc-${i + 1}.txt`, chunkIndex: 0 }
      }));

      // 배치 임베딩
      const embeddings = await embedder.embedBatch(
        chunks.map(c => c.content)
      );

      expect(embeddings).toHaveLength(10);

      // 모든 임베딩이 올바른 차원을 가지는지 확인
      embeddings.forEach(e => {
        expect(e.embedding).toHaveLength(1024);
      });
    });
  });
});
