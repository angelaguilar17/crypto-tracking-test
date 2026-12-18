/** Formato de la moneda como la devuelve el backend */
export interface Coin {
    id: number;
    coingeckoId: string;
    name: string;
    symbol: string;
    imageUrl: string | null;
    currentPrice: number;
    marketCap: number | null;
    marketCapRank: number | null;
    priceChange24h: number | null;
    lastSyncedAt: string;
}