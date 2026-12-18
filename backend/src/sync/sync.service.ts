import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { CoinsService } from '../coins/coins.services.js';
import { CoinGeckoClient } from './coingecko.client.js';
import { ItemsService } from '../items/items.service.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SyncService implements OnApplicationBootstrap {
    private readonly logger = new Logger(SyncService.name);

    constructor(
        private readonly coinGecko: CoinGeckoClient,
        private readonly coinsService: CoinsService,
        private readonly itemsService: ItemsService,
        private readonly config: ConfigService,
    ) {}

    /** Sincroniza de una vez al arrancar la app */
    onApplicationBootstrap(): void {
        const syncMs = Number(this.config.get('SYNC_INTERVAL_MS', '300000' ));
        setInterval(() => void this.syncCoins(), syncMs);

        void this.syncCoins();
    }

    /** Sincroniza cada 5 minutos (Trae datos de coingecko y los guarda) */
    async syncCoins(): Promise<void> {
        try {
            const data = await this.coinGecko.getTopCoins(15);
            await this.coinsService.saveMarketData(data);
            // Evalua las alertas con los precios actualizados
            const triggered = await this.itemsService.evaluateAlerts();

            this.logger.log(`Sincronización completada: ${data.length} monedas.`)
        } catch (error) {
            // Si falla CoinGecko, solo registra error y la app sigue funcionando.
            this.logger.error('Error al sincronizar CoinGecko', error);
        }
    }
}
