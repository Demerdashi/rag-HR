import { Injectable } from '@nestjs/common';
import { QdrantService } from './qdrant.service.js';
import { EmbeddingService } from './embedding.service.js';
import { randomUUID } from 'crypto';
import { LlmService } from './llm.service.js';

@Injectable()
export class RagService {
    constructor(
        private readonly qdrantService: QdrantService,
        private readonly embeddingService: EmbeddingService,
        private readonly llmService: LlmService
    ) {}
    chunkText(text: string, chunkSize: number = 100, overlap: number = 20): string[] {
        const words = text.trim().split(/\s+/);
        const chunks: string[] = [];
        for (let i = 0; i < words.length; i += chunkSize - overlap) {
            const chunk = words.slice(i, i + chunkSize).join(' ');
            chunks.push(chunk);
            if (i + chunkSize >= words.length) {
                break
        }
    }
    return chunks;
    }
    async store(text: string, source: string) {
        const chunks = this.chunkText(text);
        for (const chunk of chunks) {
            const vector = await this.embeddingService.generateEmbeddings(chunk,"RETRIEVAL_DOCUMENT");
            const id = randomUUID();
            await this.qdrantService.upsert(id, vector, text, source);
        }
        return { message: 'Text stored successfully', chunksStored: chunks.length };
    }
    async getData(text: string) {
        const queryVector = await this.embeddingService.generateEmbeddings(text, "RETRIEVAL_QUERY");
        const results = await this.qdrantService.search(queryVector);
        return results;
    }
    async ask(question: string) {
        const results = await this.getData(question);
        const context = results.map(match => match.payload?.text ?? '').join('\n\n');
        const answer = await this.llmService.generate(question, context);
        return {
            answer,
            sources: results.map(match => match.payload?.source ?? ''),
            scores: results.map(match => match.score ?? 0)
        };
    }
}
