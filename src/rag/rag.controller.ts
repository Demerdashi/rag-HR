import { Body, Controller, Get, Post } from '@nestjs/common';
import { QdrantService } from './qdrant.service.js';
import { EmbeddingService } from './embedding.service.js';
import { RagService } from './rag.service.js';


@Controller('rag')
export class RagController {
    constructor(
        private readonly qdrantService: QdrantService,
        private readonly embeddingService: EmbeddingService,
        private readonly ragService: RagService
    ) {}
    @Get('stats')
    stats() {
        return this.qdrantService.stats();
    }
    @Post('embeddings')
    async generateEmbeddings(@Body('text') text: string){
        const vector = await this.embeddingService.generateEmbeddings(text);
        return { 
            dimension : vector.length, vector };
    }  
    @Post('chunk')
    chunkText(@Body('text') text: string){
        return this.ragService.chunkText(text, 5, 2);
    }
    @Post('store')
    async store(@Body('text') text: string, @Body('source') source: string){
        return this.ragService.store(text, source);
    }
    @Post('search')
    async search(@Body('text') text: string){
        return this.ragService.getData(text);
    }
    @Post('ask')
    async ask(@Body('text') text: string){
        return this.ragService.ask(text);
    }
}
