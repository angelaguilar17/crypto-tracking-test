import { afterEach, describe, expect, it, vi } from 'vitest';
import { CoinGeckoClient } from './coingecko.client.js'

//ConfigService FALSO
const config = {
    getOrThrow: vi.fn((key: string) => (key === 'COINGECKO_API_URL' ? 'https://api.test' : '')),
};

//Moneda como la envía coincgeko
const bitcoinFromApi = {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://img.test/btc.png',
    current_price: 43000,
    market_cap: 850000000000,
    market_cap_rank: 1,
    price_change_percentage_24h: 1.5,
    last_updated: '2026-12-17T14:00:00.000Z',
    sparkline_in_7d: { price: [42000, 42500] },
};

/** Reemplaza fetch por uno falso que responde lo quese le indique */
function mockFetch(response: { ok: boolean; status?: number; statusText?: string; body?: unknown }) {
    vi.stubGlobal(
        'fetch',
    vi.fn().mockResolvedValue({ ...response, json: async () => response.body }),
    );
}

describe('CoinGeckoClient.getTopCoins', () => {
    afterEach(() => vi.unstubAllGlobals()); // devuelve el fetch real después de cada prueba

    it('traduce la respuesta de CoinGecko al formato de la app', async () => {
        mockFetch({ ok: true, body: [bitcoinFromApi] });
        const client = new CoinGeckoClient(config as never);

        const [coin] = await client.getTopCoins(10);

        expect(coin).toMatchObject({
            externalId: 'bitcoin',
            currentPrice: 43000,
            marketCapRank: 1,
            sparkline7d: [42000, 42500],
        });
        expect(coin.lastUpdated).toBeInstanceOf(Date); // el texto se convirtió en fecha
    });

    it('descarta las monedas que no tienen precio', async () => {
        mockFetch({ ok: true, body: [bitcoinFromApi, { ...bitcoinFromApi, id: 'sin-precio', current_price: null }] });
        const client = new CoinGeckoClient(config as never);

        const coins = await client.getTopCoins(10);

        expect(coins).toHaveLength(1);
    });

    it('lanza un error si CoinGecko responde con error (por ejemplo, 429)', async () => {
        mockFetch({ ok: false, status: 429, statusText: 'Too Many Requests' });
        const client = new CoinGeckoClient(config as never);

        await expect(client.getTopCoins(10)).rejects.toThrow('429');
    });
});