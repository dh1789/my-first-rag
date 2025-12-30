import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TextLoader } from './text-loader.js';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

describe('TextLoader', () => {
  let tempDir: string;
  let loader: TextLoader;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'text-loader-test-'));
    loader = new TextLoader();
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe('load', () => {
    it('should load a text file and return DocumentChunk array', async () => {
      const testFile = path.join(tempDir, 'test.txt');
      await fs.writeFile(testFile, 'Hello, World!');

      const chunks = await loader.load(testFile);

      expect(chunks).toHaveLength(1);
      expect(chunks[0].content).toBe('Hello, World!');
      expect(chunks[0].metadata.source).toBe(testFile);
    });

    it('should handle empty files', async () => {
      const testFile = path.join(tempDir, 'empty.txt');
      await fs.writeFile(testFile, '');

      const chunks = await loader.load(testFile);

      expect(chunks).toHaveLength(0);
    });

    it('should throw error for non-existent files', async () => {
      const nonExistent = path.join(tempDir, 'nonexistent.txt');

      await expect(loader.load(nonExistent)).rejects.toThrow();
    });

    it('should preserve whitespace and newlines', async () => {
      const testFile = path.join(tempDir, 'multiline.txt');
      const content = 'Line 1\nLine 2\n\nLine 4';
      await fs.writeFile(testFile, content);

      const chunks = await loader.load(testFile);

      expect(chunks[0].content).toBe(content);
    });
  });
});
