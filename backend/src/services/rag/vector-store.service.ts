// ============================================================
// NexusAI — Vector Store Service (ChromaDB)
// Stores and retrieves document embeddings for RAG
// ============================================================

import { ChromaClient, Collection } from 'chromadb';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { RAGDocument, RAGSource } from '../../types';
import { modelRouter } from '../ai/model-router.service';
import { v4 as uuidv4 } from 'uuid';

export class VectorStoreService {
  private client: ChromaClient;
  private collections = new Map<string, Collection>();

  constructor() {
    this.client = new ChromaClient({ path: config.vectorDb.chromaUrl });
  }

  /** Get or create a collection (one per user for isolation) */
  private async getCollection(collectionName: string): Promise<Collection> {
    if (this.collections.has(collectionName)) {
      return this.collections.get(collectionName)!;
    }

    const collection = await this.client.getOrCreateCollection({
      name: collectionName,
      metadata: { 'hnsw:space': 'cosine' },
    });

    this.collections.set(collectionName, collection);
    return collection;
  }

  /** Add documents to the vector store */
  async addDocuments(
    documents: RAGDocument[],
    collectionName: string
  ): Promise<void> {
    const collection = await this.getCollection(collectionName);

    const ids = documents.map((d) => d.id || uuidv4());
    const texts = documents.map((d) => d.content);
    const metadatas = documents.map((d) => d.metadata as Record<string, string | number | boolean>);

    // Generate embeddings in batch
    const embeddings = await modelRouter.embedBatch(texts);

    await collection.add({
      ids,
      embeddings,
      documents: texts,
      metadatas,
    });

    logger.info({
      event: 'vector_store_add',
      collection: collectionName,
      count: documents.length,
    });
  }

  /** Query the vector store for similar documents */
  async query(
    queryText: string,
    collectionName: string,
    topK = 5
  ): Promise<RAGSource[]> {
    const collection = await this.getCollection(collectionName);

    // Generate query embedding
    const { embedding } = await modelRouter.embed(queryText);

    const results = await collection.query({
      queryEmbeddings: [embedding],
      nResults: topK,
      include: ['documents', 'metadatas', 'distances'],
    });

    if (!results.documents[0]) return [];

    return results.documents[0].map((doc, i) => ({
      content: doc || '',
      source: (results.metadatas[0]?.[i] as { source?: string })?.source || 'unknown',
      score: 1 - (results.distances?.[0]?.[i] || 0), // Convert distance to similarity
    }));
  }

  /** Delete all documents for a collection */
  async deleteCollection(collectionName: string): Promise<void> {
    await this.client.deleteCollection({ name: collectionName });
    this.collections.delete(collectionName);
    logger.info({ event: 'collection_deleted', collection: collectionName });
  }

  /** Count documents in a collection */
  async count(collectionName: string): Promise<number> {
    try {
      const collection = await this.getCollection(collectionName);
      return collection.count();
    } catch {
      return 0;
    }
  }
}

export const vectorStore = new VectorStoreService();
