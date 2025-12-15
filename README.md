# my-first-rag

TypeScript로 구현하는 RAG (Retrieval Augmented Generation) 시스템

## 개요

이 프로젝트는 RAG 실전 가이드 블로그 시리즈의 코드 저장소입니다. 6일에 걸쳐 완전한 RAG 시스템을 구축합니다.

### 시리즈 목차

| Day | 주제 | 상태 |
|-----|------|------|
| Day 1 | RAG 개념과 아키텍처 | ✅ 완료 |
| Day 2 | 문서 처리와 청킹 전략 | 🔜 예정 |
| Day 3 | 임베딩과 벡터 데이터베이스 | 🔜 예정 |
| Day 4 | 검색 최적화와 리랭킹 | 🔜 예정 |
| Day 5 | Claude 통합과 답변 생성 | 🔜 예정 |
| Day 6 | 프로덕션 배포와 최적화 | 🔜 예정 |

## 기술 스택

- **Runtime**: Node.js 20+
- **Language**: TypeScript 5.7+
- **LLM**: Claude (Anthropic SDK)
- **Vector DB**: Supabase (Day 3+)
- **Embeddings**: Voyage AI (Day 3+)
- **Testing**: Vitest

## 빠른 시작

### 설치

```bash
# 저장소 클론
git clone https://github.com/dh1789/my-first-rag.git
cd my-first-rag

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에 ANTHROPIC_API_KEY 설정
```

### 실행

```bash
# Day 1 예제 실행
npx tsx examples/day1-basic.ts

# 테스트 실행
npm test

# 빌드
npm run build
```

## 프로젝트 구조

```
my-first-rag/
├── src/
│   ├── index.ts              # 진입점
│   ├── rag/
│   │   └── simple-rag.ts     # SimpleRAG 클래스
│   ├── types/
│   │   └── index.ts          # 타입 정의
│   └── utils/                # 유틸리티 (향후 추가)
├── examples/
│   └── day1-basic.ts         # Day 1 예제
├── documents/                 # 인덱싱할 문서들
├── .env.example              # 환경 변수 템플릿
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Day 1: 기본 구조

Day 1에서는 RAG 시스템의 기본 구조를 구현합니다:

### SimpleRAG 클래스

```typescript
import { SimpleRAG } from 'my-first-rag';

const rag = new SimpleRAG({
  anthropicApiKey: process.env.ANTHROPIC_API_KEY!,
});

// 문서 인덱싱 (Day 2에서 구현)
await rag.ingest([
  { content: '문서 내용', metadata: { source: 'doc.txt' } },
]);

// 질의응답
const answer = await rag.query('질문?');
console.log(answer.text);
```

### 타입 정의

```typescript
interface Document {
  content: string;
  metadata: {
    source: string;
    title?: string;
    [key: string]: unknown;
  };
}

interface Answer {
  text: string;
  sources: Source[];
}

interface Source {
  content: string;
  metadata: DocumentMetadata;
  score: number;
}
```

## 개발

```bash
# 테스트 (watch 모드)
npm run test:watch

# 타입 체크
npm run typecheck

# 빌드
npm run build
```

## 관련 프로젝트

- [my-first-mcp](https://github.com/dh1789/my-first-mcp) - MCP 시리즈
- [my-first-agent](https://github.com/dh1789/my-first-agent) - Claude Agent SDK 시리즈

## 라이선스

Apache-2.0
