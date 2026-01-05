/**
 * Supabase Vector Store 테스트 - Day 3
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SupabaseVectorStore } from './supabase-vector-store';
import type { VectorStoreConfig, VectorDocument } from '../../types';

// Supabase 클라이언트 모킹
const mockRpc = vi.fn();
const mockFrom = vi.fn();

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: mockFrom,
    rpc: mockRpc
  }))
}));

describe('SupabaseVectorStore', () => {
  let store: SupabaseVectorStore;
  const config: VectorStoreConfig = {
    supabaseUrl: 'https://test.supabase.co',
    supabaseKey: 'test-key',
    tableName: 'documents'
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // 기본 from 모킹 설정
    mockFrom.mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockResolvedValue({
          data: [{ id: 'uuid-1' }],
          error: null
        })
      }),
      delete: vi.fn().mockReturnValue({
        in: vi.fn().mockResolvedValue({
          data: null,
          error: null
        })
      })
    });

    store = new SupabaseVectorStore(config);
  });

  describe('constructor', () => {
    it('설정값으로 초기화된다', () => {
      expect(store).toBeDefined();
    });

    it('URL이 없으면 에러를 던진다', () => {
      expect(() => new SupabaseVectorStore({
        supabaseUrl: '',
        supabaseKey: 'key'
      })).toThrow('Supabase URL is required');
    });

    it('키가 없으면 에러를 던진다', () => {
      expect(() => new SupabaseVectorStore({
        supabaseUrl: 'https://test.supabase.co',
        supabaseKey: ''
      })).toThrow('Supabase key is required');
    });
  });

  describe('store', () => {
    it('문서를 저장하고 ID를 반환한다', async () => {
      const documents: VectorDocument[] = [
        {
          content: 'Hello, world!',
          embedding: new Array(1024).fill(0.1),
          metadata: { source: 'test.txt' }
        }
      ];

      const ids = await store.store(documents);

      expect(ids).toHaveLength(1);
      expect(ids[0]).toBe('uuid-1');
    });

    it('빈 배열은 빈 결과를 반환한다', async () => {
      const ids = await store.store([]);

      expect(ids).toEqual([]);
    });

    it('저장 실패 시 에러를 던진다', async () => {
      mockFrom.mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockResolvedValue({
            data: null,
            error: { message: 'Insert failed' }
          })
        })
      });

      const documents: VectorDocument[] = [
        {
          content: 'Test',
          embedding: [0.1],
          metadata: { source: 'test.txt' }
        }
      ];

      await expect(store.store(documents)).rejects.toThrow('Insert failed');
    });
  });

  describe('search', () => {
    it('유사한 문서를 검색한다', async () => {
      mockRpc.mockResolvedValue({
        data: [
          {
            id: 'uuid-1',
            content: 'Hello, world!',
            metadata: { source: 'test.txt' },
            similarity: 0.95
          }
        ],
        error: null
      });

      const embedding = new Array(1024).fill(0.1);
      const results = await store.search(embedding, 5);

      expect(results).toHaveLength(1);
      expect(results[0].similarity).toBe(0.95);
      expect(results[0].content).toBe('Hello, world!');
    });

    it('결과가 없으면 빈 배열을 반환한다', async () => {
      mockRpc.mockResolvedValue({
        data: [],
        error: null
      });

      const embedding = new Array(1024).fill(0.1);
      const results = await store.search(embedding);

      expect(results).toEqual([]);
    });

    it('검색 실패 시 에러를 던진다', async () => {
      mockRpc.mockResolvedValue({
        data: null,
        error: { message: 'Search failed' }
      });

      const embedding = new Array(1024).fill(0.1);

      await expect(store.search(embedding)).rejects.toThrow('Search failed');
    });
  });

  describe('delete', () => {
    it('문서를 삭제한다', async () => {
      await expect(store.delete(['uuid-1', 'uuid-2'])).resolves.not.toThrow();
    });

    it('빈 배열은 아무것도 하지 않는다', async () => {
      await expect(store.delete([])).resolves.not.toThrow();
    });
  });
});
