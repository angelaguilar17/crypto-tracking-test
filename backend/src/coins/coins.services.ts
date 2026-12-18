import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository, In, IsNull, Not } from 'typeorm';

import { Coin } from './entities/coin.entity.js';
import { PriceHistory } from './entities/price-history.entity.js';
import { CoinMarketData } from './interfaces/coin-market-data.interface.js';
import { cursorTo } from 'readline';


const ONE_HOUR_MS = 60 * 60 * 1000;

@Injectable()
export class CoinsService{
    constructor(
        @InjectRepository(Coin) private readonly coinRepo: Repository<Coin>,
        @InjectRepository(PriceHistory) private readonly historyRepo: Repository<PriceHistory>,
    ) {}

    /** Devuelve las monedas, ordenadas por capitalización */
    findAll(): Promise<Coin[]> {
        return this.coinRepo.find({ 
            where: { marketCapRank: Not(IsNull()) }, // solo las que están dentro del top actual
            order: { marketCapRank: 'ASC' } });
    }

    /** Devuelve una moneda por su id */
    async findOne(id: number): Promise<Coin> {
        const coin = await this.coinRepo.findOneBy({ id });
        if (!coin) {
            throw new NotFoundException(`No existe una moneda con id ${id}`);
        }
        return coin;
    }

    /** Devuelve los precios de los últimos 7 días*/
    async findHistory(id: number): Promise<PriceHistory[]> {
        await this.findOne(id);

        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * ONE_HOUR_MS);

        return this.historyRepo.find({
            where: { coinId: id, recordedAt: MoreThanOrEqual(sevenDaysAgo) },
            order: { recordedAt: 'ASC'},
        });
    }


    /** Guarda las monedas que llegan de la API, sin duplicar */
    async saveMarketData(data: CoinMarketData[]): Promise<void> {
        for (const item of data) {
            // Determina si la moneda es nueva
            let coin = await this.coinRepo.findOneBy({ coingeckoId: item.externalId });
            const isNew = coin === null;

            //Si no existe la moneda, se crea
            if (coin === null) {
                coin = this.coinRepo.create({ coingeckoId: item.externalId});
            }

            // Si ya existe, actualiza datos
            coin.name = item.name;
            coin.symbol = item.symbol.toUpperCase();
            coin.imageUrl = item.imageUrl;
            coin.currentPrice = item.currentPrice;
            coin.marketCap = item.marketCap;
            coin.marketCapRank = item.marketCapRank;
            coin.priceChange24h = item.priceChange24h;
            coin.lastSyncedAt = new Date();

            coin = await this.coinRepo.save(coin);

            // Carga los datos de la última semana si esnueva.
            if (isNew) {
                await this.saveLastWeek(coin, item);
            }

            await this.savePrice(coin.id, item.currentPrice, item.lastUpdated);
        }

        // Si una moneda sale del ranking, conserva su historial, pero pierde el ranking
        const currentIds = data.map((item) => item.externalId);
        if (currentIds.length > 0) {
            await this.coinRepo.update(
                { coingeckoId: Not(In(currentIds)) },
                { marketCapRank: null },
            );
        }
    }

    /** Guarda un precio en el historial, solo si no estaba guardado ya. */
    private async savePrice(coinId: number, price: number, recordedAt: Date): Promise<void> {
        const alreadySaved = await this.historyRepo.existsBy({ coinId, recordedAt });
        if (!alreadySaved) {
            await this.historyRepo.save({ coinId, price, recordedAt });
        }
    }


    private async saveLastWeek(coin: Coin, item: CoinMarketData): Promise<void> {
        const prices = item.sparkline7d;
        const points = [];

        for (let i = 0; i < prices.length; i++) {
            const hoursAgo = prices.length - i; //primer precio, el más antiguo
            const date = new Date(item.lastUpdated.getTime() - hoursAgo * ONE_HOUR_MS); // calcula cuantas horas atrás fue el precio para la gráfica
            points.push({ coinId: coin.id, price: prices[i], recordedAt: date });
        }

        await this.historyRepo.save(points); // guarda todos de una vez
    }
}