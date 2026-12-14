import { Injectable } from '@nestjs/common';
import {ConfigService} from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class EmbeddingService {
  private readonly AI: GoogleGenAI;
  private readonly model: string;
  private readonly dimension: number;
  constructor(private configService: ConfigService) {
    this.AI = new GoogleGenAI(this.configService.get('GEMINI_API_KEY'));
    this.model = this.configService.get<string>('EMBEDDING_MODEL') ?? 'gemini-embedding-001';
    this.dimension = Number(this.configService.get<string>('EMBEDDING_DIMENSION') ?? 768);
  }

  async generateEmbeddings(text: string, taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT"): Promise<number[]> {
    const response = await this.AI.models.embedContent({
      model: this.model,
      contents: text,
      config: {
        taskType,
        outputDimensionality: this.dimension,
      },
    });

    const vector = response.embeddings?.[0]?.values;
    if (!vector) {
        throw new Error('Failed to generate embeddings');
    }
    return vector;
  }
}
