# my-first-rag

TypeScript로 구현하는 RAG (Retrieval Augmented Generation) 시스템

## 개요

이 프로젝트는 RAG 실전 가이드 블로그 시리즈의 코드 저장소입니다. 6일에 걸쳐 완전한 RAG 시스템을 구축합니다.

### 시리즈 목차

| Day | 주제 | 상태 |
|-----|------|------|
| Day 1 | RAG 개념과 아키텍처 | ✅ 완료 |
| Day 2 | 문서 처리와 청킹 전략 | ✅ 완료 |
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
│   │   ├── simple-rag.ts     # SimpleRAG 클래스 (Day 1)
│   │   ├── loaders/          # 문서 로더 (Day 2)
│   │   │   ├── text-loader.ts
│   │   │   └── markdown-loader.ts
│   │   ├── chunkers/         # 청킹 전략 (Day 2)
│   │   │   ├── fixed-size-chunker.ts
│   │   │   └── recursive-chunker.ts
│   │   └── pipeline/         # 처리 파이프라인 (Day 2)
│   │       └── ingestion-pipeline.ts
│   └── types/
│       └── index.ts          # 타입 정의
├── examples/
│   ├── day1-basic.ts         # Day 1 예제
│   └── day2-chunking.ts      # Day 2 예제 (예정)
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

## Day 2: 문서 처리와 청킹

Day 2에서는 문서를 로드하고 청킹하는 기능을 구현합니다:

### 문서 로더 (Document Loaders)

```typescript
import { TextLoader, MarkdownLoader } from 'my-first-rag';

// 텍스트 파일 로드
const textLoader = new TextLoader();
const textDocs = await textLoader.load('document.txt');

// 마크다운 파일 로드 (frontmatter + 섹션 분리)
const mdLoader = new MarkdownLoader();
const mdDocs = await mdLoader.load('document.md');
```

### 청킹 전략 (Chunking Strategies)

```typescript
import { FixedSizeChunker, RecursiveChunker } from 'my-first-rag';

// 고정 크기 청킹 (기본 1000자, 200자 오버랩)
const fixedChunker = new FixedSizeChunker({
  chunkSize: 1000,
  chunkOverlap: 200,
});

// 재귀적 청킹 (의미 단위 분할)
const recursiveChunker = new RecursiveChunker(1000, ['\n\n', '\n', '. ', ' ', '']);

const chunks = recursiveChunker.chunk(document);
```

### 인제스션 파이프라인

```typescript
import { IngestionPipeline, TextLoader, RecursiveChunker } from 'my-first-rag';

// 로더와 청커 조합
const pipeline = new IngestionPipeline(
  new TextLoader(),
  new RecursiveChunker(500)
);

// 단일 파일 처리
const chunks = await pipeline.run('document.txt');

// 여러 파일 일괄 처리
const allChunks = await pipeline.runBatch(['doc1.txt', 'doc2.txt', 'doc3.txt']);
```

### Day 2 타입 정의

```typescript
interface DocumentChunk {
  content: string;
  metadata: {
    source: string;
    chunkIndex?: number;
    chunkTotal?: number;
    [key: string]: unknown;
  };
}

interface ChunkerConfig {
  chunkSize: number;
  chunkOverlap: number;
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
