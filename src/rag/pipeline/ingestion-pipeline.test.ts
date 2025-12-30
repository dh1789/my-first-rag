import { describe, it, expect, vi, beforeEach } from 'vitest';
import { IngestionPipeline } from './ingestion-pipeline.js';
import type { DocumentChunk, DocumentLoaderInterface, ChunkerInterface } from '../../types/index.js';

describe('IngestionPipeline', () => {
  // Mock loader
  const mockLoader: DocumentLoaderInterface = {
    load: vi.fn(),
  };

  // Mock chunker
  const mockChunker: ChunkerInterface = {
    chunk: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('run', () => {
    it('should load and chunk documents', async () => {
      const loadedDocs: DocumentChunk[] = [
        { content: 'Test content', metadata: { source: 'test.txt' } },
      ];
      const chunkedDocs: DocumentChunk[] = [
        { content: 'Test', metadata: { source: 'test.txt', chunkIndex: 0 } },
        { content: 'content', metadata: { source: 'test.txt', chunkIndex: 1 } },
      ];

      vi.mocked(mockLoader.load).mockResolvedValue(loadedDocs);
      vi.mocked(mockChunker.chunk).mockReturnValue(chunkedDocs);

      const pipeline = new IngestionPipeline(mockLoader, mockChunker);
      const result = await pipeline.run('test.txt');

      expect(mockLoader.load).toHaveBeenCalledWith('test.txt');
      expect(mockChunker.chunk).toHaveBeenCalledWith(loadedDocs[0]);
      expect(result).toEqual(chunkedDocs);
    });

    it('should process multiple documents from loader', async () => {
      const loadedDocs: DocumentChunk[] = [
        { content: 'Doc 1', metadata: { source: 'test.txt', section: 'intro' } },
        { content: 'Doc 2', metadata: { source: 'test.txt', section: 'body' } },
      ];

      vi.mocked(mockLoader.load).mockResolvedValue(loadedDocs);
      vi.mocked(mockChunker.chunk)
        .mockReturnValueOnce([{ content: 'Doc 1', metadata: { source: 'test.txt', section: 'intro', chunkIndex: 0 } }])
        .mockReturnValueOnce([{ content: 'Doc 2', metadata: { source: 'test.txt', section: 'body', chunkIndex: 0 } }]);

      const pipeline = new IngestionPipeline(mockLoader, mockChunker);
      const result = await pipeline.run('test.txt');

      expect(mockChunker.chunk).toHaveBeenCalledTimes(2);
      expect(result.length).toBe(2);
    });

    it('should return empty array when loader returns empty', async () => {
      vi.mocked(mockLoader.load).mockResolvedValue([]);

      const pipeline = new IngestionPipeline(mockLoader, mockChunker);
      const result = await pipeline.run('empty.txt');

      expect(result).toEqual([]);
      expect(mockChunker.chunk).not.toHaveBeenCalled();
    });

    it('should flatten chunks from multiple documents', async () => {
      const loadedDocs: DocumentChunk[] = [
        { content: 'Long document 1', metadata: { source: 'test.txt' } },
        { content: 'Long document 2', metadata: { source: 'test.txt' } },
      ];

      vi.mocked(mockLoader.load).mockResolvedValue(loadedDocs);
      vi.mocked(mockChunker.chunk)
        .mockReturnValueOnce([
          { content: 'Chunk 1a', metadata: { source: 'test.txt', chunkIndex: 0 } },
          { content: 'Chunk 1b', metadata: { source: 'test.txt', chunkIndex: 1 } },
        ])
        .mockReturnValueOnce([
          { content: 'Chunk 2a', metadata: { source: 'test.txt', chunkIndex: 0 } },
        ]);

      const pipeline = new IngestionPipeline(mockLoader, mockChunker);
      const result = await pipeline.run('test.txt');

      expect(result.length).toBe(3);
      expect(result[0].content).toBe('Chunk 1a');
      expect(result[1].content).toBe('Chunk 1b');
      expect(result[2].content).toBe('Chunk 2a');
    });
  });

  describe('runBatch', () => {
    it('should process multiple sources', async () => {
      vi.mocked(mockLoader.load)
        .mockResolvedValueOnce([{ content: 'File 1', metadata: { source: 'file1.txt' } }])
        .mockResolvedValueOnce([{ content: 'File 2', metadata: { source: 'file2.txt' } }]);

      vi.mocked(mockChunker.chunk)
        .mockReturnValueOnce([{ content: 'File 1', metadata: { source: 'file1.txt', chunkIndex: 0 } }])
        .mockReturnValueOnce([{ content: 'File 2', metadata: { source: 'file2.txt', chunkIndex: 0 } }]);

      const pipeline = new IngestionPipeline(mockLoader, mockChunker);
      const result = await pipeline.runBatch(['file1.txt', 'file2.txt']);

      expect(mockLoader.load).toHaveBeenCalledTimes(2);
      expect(result.length).toBe(2);
    });
  });
});
