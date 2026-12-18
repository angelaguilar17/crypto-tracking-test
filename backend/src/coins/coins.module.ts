import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Coin } from './entities/coin.entity.js';
import { PriceHistory } from './entities/price-history.entity.js';
import { CoinsService } from './coins.services.js';
import { CoinsController } from './coins.controller.js';

@Module({
    imports: [TypeOrmModule.forFeature([Coin, PriceHistory])],
    controllers: [CoinsController],
    providers: [CoinsService],
    exports: [CoinsService], 
})
export class CoinsModule {}