import { Module } from '@nestjs/common';
import { RagController } from './rag.controller.js';
import { RagService } from './rag.service.js';
import { LlmService } from './llm.service.js';
import { EmbeddingService } from './embedding.service.js';
import { QdrantService } from './qdrant.service.js';

@Module({
  controllers: [RagController],
  providers: [RagService, LlmService, EmbeddingService, QdrantService]
})
export class RagModule {}
