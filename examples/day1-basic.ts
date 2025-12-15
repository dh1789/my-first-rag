/**
 * Day 1 예제: 기본 RAG 시스템 구조 확인
 *
 * 실행 방법:
 * 1. .env 파일에 ANTHROPIC_API_KEY 설정
 * 2. npx tsx examples/day1-basic.ts
 */
import 'dotenv/config';
import { SimpleRAG } from '../src/index.js';

async function main() {
  // API 키 확인
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('❌ ANTHROPIC_API_KEY가 설정되지 않았습니다.');
    console.log('💡 .env 파일을 생성하고 API 키를 설정하세요.');
    process.exit(1);
  }

  // RAG 시스템 초기화
  const rag = new SimpleRAG({
    anthropicApiKey: apiKey,
  });

  console.log('🚀 RAG 시스템 초기화 완료\n');

  // Day 1: 문서 인덱싱 (스켈레톤)
  console.log('📚 문서 인덱싱 테스트:');
  await rag.ingest([
    { content: '회사 휴가 정책: 연간 15일의 유급 휴가가 제공됩니다.', metadata: { source: 'policy.txt' } },
    { content: '원격 근무: 주 2회 재택근무가 가능합니다.', metadata: { source: 'policy.txt' } },
  ]);

  // Day 1: 질의응답 (아직 벡터 검색 없음)
  console.log('\n❓ 질의응답 테스트:');
  const question = '회사 휴가 정책이 어떻게 되나요?';
  console.log(`질문: ${question}\n`);

  const answer = await rag.query(question);

  console.log('💬 답변:', answer.text);
  console.log('\n📎 출처:', answer.sources.length === 0 ? '(Day 3에서 구현 예정)' : answer.sources);

  console.log('\n✅ Day 1 기본 구조 테스트 완료!');
  console.log('📌 다음 단계: Day 2에서 문서 처리와 청킹 구현');
}

main().catch(console.error);
