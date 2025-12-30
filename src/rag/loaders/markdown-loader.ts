import fs from 'fs/promises';
import matter from 'gray-matter';
import type { DocumentChunk, DocumentLoaderInterface } from '../../types/index.js';

/**
 * MarkdownLoader - 마크다운 파일 로더
 *
 * Day 2: Frontmatter 추출 및 헤딩 기반 섹션 분리
 */
export class MarkdownLoader implements DocumentLoaderInterface {
  async load(filePath: string): Promise<DocumentChunk[]> {
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const { data: frontmatter, content } = matter(fileContent);

    // 헤딩 기준으로 섹션 분리
    const sections = this.splitByHeadings(content);
    const chunks: DocumentChunk[] = [];

    for (const section of sections) {
      if (section.content.trim().length > 0) {
        chunks.push({
          content: section.content,
          metadata: {
            source: filePath,
            section: section.heading,
            ...frontmatter,
          },
        });
      }
    }

    return chunks;
  }

  private splitByHeadings(content: string): Array<{ heading: string; content: string }> {
    const headingRegex = /^(#{1,3})\s+(.+)$/gm;
    const sections: Array<{ heading: string; content: string }> = [];

    let lastIndex = 0;
    let lastHeading = 'Introduction';
    let match;

    while ((match = headingRegex.exec(content)) !== null) {
      if (lastIndex < match.index) {
        const sectionContent = content.slice(lastIndex, match.index).trim();
        if (sectionContent) {
          sections.push({ heading: lastHeading, content: sectionContent });
        }
      }
      lastHeading = match[2];
      lastIndex = match.index + match[0].length;
    }

    // 마지막 섹션
    const remaining = content.slice(lastIndex).trim();
    if (remaining) {
      sections.push({ heading: lastHeading, content: remaining });
    }

    // 헤딩이 없는 경우
    if (sections.length === 0 && content.trim()) {
      sections.push({ heading: 'Introduction', content: content.trim() });
    }

    return sections;
  }
}
