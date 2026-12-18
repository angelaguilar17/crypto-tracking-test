import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { CoinsService } from '../coins/coins.services.js';
import { CoinGeckoClient } from './coingecko.client.js';

@Injectable()
export class SyncService implements OnApplicationBootstrap {
    private readonly logger = new Logger(SyncService.name);

    constructor(
        private readonly coinGecko: CoinGeckoClient,
        private readonly coinsService: CoinsService,
    ) {}

    /** Sincroniza de una vez al arrancar la app */
    onApplicationBootstrap(): void {
        void this.syncCoins();
    }

    /** Sincroniza cada 5 minutos (Trae datos de coingecko y los guarda) */
    @Cron(CronExpression.EVERY_5_MINUTES)
    async syncCoins(): Promise<void> {
        try {
            const data = await this.coinGecko.getTopCoins(15);
            await this.coinsService.saveMarketData(data);
            this.logger.log(`Sincronización completada: ${data.length} monedas.`)
        } catch (error) {
            // Si falla CoinGecko, solo registra error y la app sigue funcionando.
            this.logger.error('Error al sincronizar CoinGecko', error);
        }
    }
}
