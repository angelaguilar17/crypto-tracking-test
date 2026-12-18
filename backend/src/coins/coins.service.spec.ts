import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CoinsService } from './coins.services.js';
import { CoinMarketData } from './interfaces/coin-market-data.interface.js';

/** datos de mercado de ejemplo */
function makeMarketData(overrides: Partial<CoinMarketData> = {}): CoinMarketData {
    return {
        externalId: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'btc',
        imageUrl: null,
        currentPrice: 43000,
        marketCap: 850000000000,
        marketCapRank: 1,
        priceChange24h: 1.5,
        lastUpdated: new Date('2026-12-17T14:00:00Z'),
        sparkline7d: [42000, 42500],
        ...overrides,
    };
}

describe('CoinsService.saveMarketData', () => {
    let coinRepo: Record<string, ReturnType<typeof vi.fn>>;
    let historyRepo: Record<string, ReturnType<typeof vi.fn>>;
    let service: CoinsService;

    beforeEach(() => {
        coinRepo = {

            findOneBy: vi.fn(),
            create: vi.fn((data) => ({ ...data })),
            save: vi.fn(async (coin) => ({ id: 1, ...coin })), // simula que la base le asigna id 1
            update: vi.fn(),
        };
        historyRepo = {
            existsBy: vi.fn().mockResolvedValue(false), // el precio no está guardado por defecto
            save: vi.fn(),
        };
        service = new CoinsService(coinRepo as never, historyRepo as never);
    });

    it('crea la moneda si no existe', async () => {
        coinRepo.findOneBy.mockResolvedValue(null); // no existe la moneda

        await service.saveMarketData([makeMarketData()]);

        expect(coinRepo.create).toHaveBeenCalledWith({ coingeckoId: 'bitcoin' });
        expect(coinRepo.save).toHaveBeenCalledTimes(1);
    });

    it('actualiza la moneda si existe en vez de duplicarla', async () => {
        coinRepo.findOneBy.mockResolvedValue({ id: 1, coingeckoId: 'bitcoin', currentPrice: 40000 });

        await service.saveMarketData([makeMarketData({ currentPrice: 45000 })]);

        expect(coinRepo.create).not.toHaveBeenCalled(); //no duplica
        expect(coinRepo.save).toHaveBeenCalledWith(
            expect.objectContaining({ id: 1, currentPrice: 45000 }), //actualiza
        );
    });

    it('carga la ultima semana de datos si la moneda es neuva', async () => {
        coinRepo.findOneBy.mockResolvedValue(null);

        await service.saveMarketData([makeMarketData()]);

        // sparkline7d tiene 2 precios en el ejemplo
        expect(historyRepo.save).toHaveBeenNthCalledWith(1, [
            expect.objectContaining({ price: 42000 }),
            expect.objectContaining({ price: 42500 }),
        ]);
    });

    it('no vuelve a guardar un precio que ya estaba en el historial', async () => {
        coinRepo.findOneBy.mockResolvedValue({ id: 1, coingeckoId: 'bitcoin' });
        historyRepo.existsBy.mockResolvedValue(true); // ese precio ya estaba

        await service.saveMarketData([makeMarketData()]);

        expect(historyRepo.save).not.toHaveBeenCalled();
  });
})