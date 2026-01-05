/**
 * Supabase Vector Store - Day 3
 * pgvector를 사용한 벡터 저장 및 검색
 */
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
  VectorStoreInterface,
  VectorStoreConfig,
  VectorDocument,
  SearchResult,
  EmbeddingVector
} from '../../types/index.js';

/**
 * Supabase 벡터 저장소
 * pgvector 확장을 사용하여 벡터 저장 및 유사도 검색 수행
 */
export class SupabaseVectorStore implements VectorStoreInterface {
  private client: SupabaseClient;
  private tableName: string;

  constructor(config: VectorStoreConfig) {
    if (!config.supabaseUrl) {
      throw new Error('Supabase URL is required');
    }
    if (!config.supabaseKey) {
      throw new Error('Supabase key is required');
    }

    this.client = createClient(config.supabaseUrl, config.supabaseKey);
    this.tableName = config.tableName ?? 'documents';
  }

  /**
   * 문서를 벡터와 함께 저장
   */
  async store(documents: VectorDocument[]): Promise<string[]> {
    if (documents.length === 0) {
      return [];
    }

    const rows = documents.map(doc => ({
      content: doc.content,
      embedding: doc.embedding,
      metadata: doc.metadata
    }));

    const { data, error } = await this.client
      .from(this.tableName)
      .insert(rows)
      .select('id');

    if (error) {
      throw new Error(error.message);
    }

    return data?.map(row => row.id) ?? [];
  }

  /**
   * 유사도 기반 검색
   * match_documents RPC 함수 사용
   */
  async search(
    embedding: EmbeddingVector,
    limit: number = 5
  ): Promise<SearchResult[]> {
    const { data, error } = await this.client.rpc('match_documents', {
      query_embedding: embedding,
      match_count: limit
    });

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []).map((row: any) => ({
      id: row.id,
      content: row.content,
      metadata: row.metadata,
      similarity: row.similarity
    }));
  }

  /**
   * 문서 삭제
   */
  async delete(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    const { error } = await this.client
      .from(this.tableName)
      .delete()
      .in('id', ids);

    if (error) {
      throw new Error(error.message);
    }
  }
}
