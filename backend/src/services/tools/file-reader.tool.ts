// ============================================================
// NexusAI — File Reader Tool
// Extracts text from PDF, TXT, MD, DOCX files
// ============================================================

import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import { logger } from '../../utils/logger';
import { formatBytes } from '../../utils/helpers';

export interface FileReadResult {
  content: string;
  pageCount?: number;
  wordCount: number;
  fileSize: string;
  filename: string;
}

export class FileReaderTool {
  /** Read and extract text from a file based on its MIME type */
  async readFile(filePath: string): Promise<FileReadResult> {
    const filename = path.basename(filePath);
    const ext = path.extname(filename).toLowerCase();
    const stats = fs.statSync(filePath);
    const fileSize = formatBytes(stats.size);

    logger.info({ event: 'file_read', filename, ext, size: fileSize });

    let content = '';
    let pageCount: number | undefined;

    switch (ext) {
      case '.pdf':
        ({ content, pageCount } = await this.readPDF(filePath));
        break;
      case '.txt':
      case '.md':
      case '.markdown':
        content = fs.readFileSync(filePath, 'utf-8');
        break;
      default:
        throw new Error(`Unsupported file type: ${ext}`);
    }

    const wordCount = content.split(/\s+/).filter(Boolean).length;

    return { content, pageCount, wordCount, fileSize, filename };
  }

  private async readPDF(filePath: string): Promise<{ content: string; pageCount: number }> {
    const buffer = fs.readFileSync(filePath);
    const parsed = await pdfParse(buffer);
    return {
      content: parsed.text,
      pageCount: parsed.numpages,
    };
  }

  /** Chunk document into overlapping segments for RAG indexing */
  chunkDocument(
    content: string,
    chunkSize = 1000,
    chunkOverlap = 200
  ): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < content.length) {
      const end = Math.min(start + chunkSize, content.length);
      chunks.push(content.slice(start, end));
      start += chunkSize - chunkOverlap;
    }

    return chunks;
  }

  /** Clean extracted text — remove excessive whitespace/artifacts */
  cleanText(text: string): string {
    return text
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }
}

export const fileReaderTool = new FileReaderTool();
