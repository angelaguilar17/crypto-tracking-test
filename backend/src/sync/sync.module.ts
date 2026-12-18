import { Module } from '@nestjs/common';
import { CoinsModule } from '../coins/coins.module.js';
import { CoinGeckoClient } from './coingecko.client.js';
import { SyncService } from './sync.service.js';
import { ItemsModule } from '../items/items.module.js';

@Module({
    imports: [CoinsModule, ItemsModule], // para usar CoinsService
    providers: [CoinGeckoClient, SyncService],
})

export class SyncModule {}