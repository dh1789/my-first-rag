/**
 * Voyage AI Embedder - Day 3
 * 텍스트를 벡터로 변환하는 임베더
 */
import { VoyageAIClient } from 'voyageai';
import type {
  EmbedderInterface,
  EmbedderConfig,
  EmbeddingResult
} from '../../types/index.js';

/**
 * Voyage AI 임베더
 * voyage-3 모델을 사용하여 텍스트를 1024차원 벡터로 변환
 */
export class VoyageEmbedder implements EmbedderInterface {
  private client: VoyageAIClient;
  private model: string;

  constructor(config: EmbedderConfig) {
    if (!config.apiKey) {
      throw new Error('API key is required');
    }

    this.client = new VoyageAIClient({ apiKey: config.apiKey });
    this.model = config.model ?? 'voyage-3';
  }

  /**
   * 단일 텍스트를 벡터로 변환
   */
  async embed(text: string): Promise<EmbeddingResult> {
    if (!text || text.trim() === '') {
      throw new Error('Text cannot be empty');
    }

    const response = await this.client.embed({
      input: [text],
      model: this.model
    });

    const data = response.data ?? [];
    const usage = response.usage ?? { totalTokens: 0 };

    return {
      embedding: data[0]?.embedding ?? [],
      model: response.model ?? this.model,
      usage: {
        totalTokens: usage.totalTokens ?? 0
      }
    };
  }

  /**
   * 여러 텍스트를 한 번에 벡터로 변환
   */
  async embedBatch(texts: string[]): Promise<EmbeddingResult[]> {
    if (texts.length === 0) {
      return [];
    }

    const response = await this.client.embed({
      input: texts,
      model: this.model
    });

    const data = response.data ?? [];
    const usage = response.usage ?? { totalTokens: 0 };
    const totalTokens = usage.totalTokens ?? 0;

    return data.map((item) => ({
      embedding: item.embedding ?? [],
      model: response.model ?? this.model,
      usage: {
        totalTokens: Math.floor(totalTokens / texts.length)
      }
    }));
  }
}
