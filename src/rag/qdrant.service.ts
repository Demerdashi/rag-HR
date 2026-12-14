import { Injectable } from '@nestjs/common';
import { QdrantClient } from '@qdrant/js-client-rest';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class QdrantService {
  private qdrantClient: QdrantClient;
  private collectionName: string = 'rag_collection';

  constructor(private configService: ConfigService) {
    this.qdrantClient = new QdrantClient({
      url: this.configService.get('QDRANT_URL'),
      apiKey: this.configService.get('QDRANT_API_KEY'),
    });
  }

  async stats() {
    // Implementation for initializing the collection
    return this.qdrantClient.getCollection(this.collectionName);
  }
  async upsert(
    id: string, 
    vector: number[],
    text: string,
    source: string
  ){
    await this.qdrantClient.upsert(this.collectionName, {
        wait: true,
        points: [
            { id, vector: { rag_vector: vector }, payload: { text, source } }
        ]
    });
  }
  async search(queryVector: number[], topK = 2) {
    const searchResult = await this.qdrantClient.query(this.collectionName, {
      query: { nearest: queryVector },
      using: 'rag_vector',
      limit: topK,
      with_payload: true,
    });
    return searchResult.points;
  }
}