/** Formato propio de datos de mercado de una moneda */
export interface CoinMarketData {
  externalId: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  currentPrice: number;
  marketCap: number | null;
  marketCapRank: number | null;
  priceChange24h: number | null;
  lastUpdated: Date;
  /** Precios de los últimos 7 días para que gráficas arranquen con datos*/
  sparkline7d: number[];
}