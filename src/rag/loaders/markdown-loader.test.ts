import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MarkdownLoader } from './markdown-loader.js';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

describe('MarkdownLoader', () => {
  let tempDir: string;
  let loader: MarkdownLoader;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md-loader-test-'));
    loader = new MarkdownLoader();
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe('load', () => {
    it('should parse basic markdown file', async () => {
      const testFile = path.join(tempDir, 'test.md');
      await fs.writeFile(testFile, '# Hello\n\nThis is content.');

      const chunks = await loader.load(testFile);

      expect(chunks.length).toBeGreaterThan(0);
      expect(chunks[0].metadata.source).toBe(testFile);
    });

    it('should extract frontmatter as metadata', async () => {
      const testFile = path.join(tempDir, 'frontmatter.md');
      const content = `---
title: "Test Post"
author: "John"
---

# Content

Some text here.`;
      await fs.writeFile(testFile, content);

      const chunks = await loader.load(testFile);

      expect(chunks[0].metadata.title).toBe('Test Post');
      expect(chunks[0].metadata.author).toBe('John');
    });

    it('should split by headings', async () => {
      const testFile = path.join(tempDir, 'sections.md');
      const content = `# Section 1

Content for section 1.

## Section 2

Content for section 2.

## Section 3

Content for section 3.`;
      await fs.writeFile(testFile, content);

      const chunks = await loader.load(testFile);

      expect(chunks.length).toBeGreaterThanOrEqual(3);
      expect(chunks.some(c => c.metadata.section === 'Section 1')).toBe(true);
    });

    it('should handle markdown without headings', async () => {
      const testFile = path.join(tempDir, 'no-headings.md');
      await fs.writeFile(testFile, 'Just plain text without headings.');

      const chunks = await loader.load(testFile);

      expect(chunks.length).toBe(1);
    });
  });
});
