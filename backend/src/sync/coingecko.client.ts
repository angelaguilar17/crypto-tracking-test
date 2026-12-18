import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { CoinMarketData } from '../coins/interfaces/coin-market-data.interface.js';

/** Formato de la respuesta de Coingecko */
interface CoinGeckoMarket {
    id: string;
    symbol: string;
    name: string;
    image: string | null;
    current_price: number | null;
    market_cap: number | null;
    market_cap_rank: number | null;
    price_change_percentage_24h: number | null;
    last_updated: string;
    sparkline_in_7d?: { price: number[] };
}

@Injectable()
export class CoinGeckoClient {
    private readonly baseUrl: string;
    private readonly apiKey?: string;

    constructor(config: ConfigService) {
        this.baseUrl = config.getOrThrow<string>('COINGECKO_API_URL');
        this.apiKey = config.getOrThrow<string>('COINGECKO_API_KEY');
    }

    /** Trae monedas de mayor capitalización en el mercado */
    async getTopCoins(limit: number): Promise<CoinMarketData[]> {
        const params = new URLSearchParams({
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: String(limit),
            page: '1',
            sparkline: 'true', // Precios de los últimos 7 días
        });

        const headers: Record<string, string> = { accept: 'application/json' };
        if (this.apiKey) headers['x-cg-demo-api-key'] = this.apiKey;

        const response = await fetch(`${this.baseUrl}/coins/markets?${params}`, {
            headers,
            signal: AbortSignal.timeout(10_000), // cancela si tarda más de 10s
        });

        if (!response.ok) {
            throw new Error(`CoinGecko respondió ${response.status} ${response.statusText}`);
        }

        const coins = (await response.json()) as CoinGeckoMarket[];

        // Traduce el formato de CoinGecko al de la app
        return coins
            .filter((c) => c.current_price !== null)
            .map((c) => ({
                externalId: c.id,
                name: c.name,
                symbol: c.symbol,
                imageUrl: c.image,
                currentPrice: c.current_price as number,
                marketCap: c.market_cap,
                marketCapRank: c.market_cap_rank,
                priceChange24h: c.price_change_percentage_24h,
                lastUpdated: new Date(c.last_updated),
                sparkline7d: c.sparkline_in_7d?.price ?? [],
            }));
    }
}