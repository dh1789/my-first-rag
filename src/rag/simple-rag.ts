import Anthropic from '@anthropic-ai/sdk';
import type { RAGConfig, RAGSystem, Document, Answer } from '../types/index.js';

/**
 * SimpleRAG - Day 1 기본 RAG 시스템 구현
 *
 * Day 1에서는 기본 구조만 구현합니다:
 * - 생성자: Anthropic 클라이언트 초기화
 * - ingest(): 문서 인덱싱 스켈레톤 (Day 2에서 구현)
 * - query(): Claude API로 답변 생성 (벡터 검색은 Day 3에서 추가)
 */
export class SimpleRAG implements RAGSystem {
  private client: Anthropic;
  private model: string;

  constructor(config: RAGConfig) {
    if (!config.anthropicApiKey) {
      throw new Error('anthropicApiKey is required');
    }

    this.client = new Anthropic({
      apiKey: config.anthropicApiKey,
    });

    this.model = config.model ?? 'claude-sonnet-4-20250514';
  }

  /**
   * 문서를 인덱싱합니다 (Day 2에서 구현 예정)
   *
   * Day 1에서는 스켈레톤만 구현:
   * - 문서 개수 로깅
   * - 실제 청킹/임베딩/저장은 Day 2-3에서 구현
   */
  async ingest(documents: Document[]): Promise<void> {
    console.log(`📚 ${documents.length}개 문서 인덱싱 예정`);
    // TODO: Day 2 - 청킹 구현
    // TODO: Day 3 - 임베딩 및 벡터 DB 저장
  }

  /**
   * 질문에 답변합니다
   *
   * Day 1 구현:
   * - Claude API로 답변 생성
   * - 벡터 검색 없이 기본 프롬프트만 사용
   *
   * Day 3+에서 추가 예정:
   * - 벡터 데이터베이스 검색
   * - 검색 결과를 컨텍스트로 주입
   */
  async query(question: string): Promise<Answer> {
    // Day 3+에서 구현: 벡터 검색으로 관련 문서 찾기
    const relevantDocs = '(검색된 문서가 여기에 들어갑니다 - Day 3에서 구현)';

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `다음 문서를 참고하여 질문에 답변해주세요.

문서:
${relevantDocs}

질문: ${question}

문서에 없는 내용은 "문서에서 찾을 수 없습니다"라고 답변해주세요.`,
        },
      ],
    });

    const textBlock = response.content[0];
    const text = textBlock.type === 'text' ? textBlock.text : '답변을 생성할 수 없습니다.';

    return {
      text,
      sources: [], // Day 3+에서 검색 결과로 채워짐
    };
  }
}
