import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ItemsService } from './items.service.js';
import { AlertCondition, AlertStatus } from './entities/alert.entity.js';

/** alerta de ejemplo */
function makeAlert(overrides: Record<string, unknown> = {}) {
    return {
        id: 1,
        coinId: 1,
        condition: AlertCondition.ABOVE,
        targetPrice: 50000,
        status: AlertStatus.ACTIVE,
        coin: { currentPrice: 43000 },
        ...overrides,
    };
}

describe('ItemsService.evaluateAlerts', () => {
    let alertRepo: Record<string, ReturnType<typeof vi.fn>>;
    let service: ItemsService;

    beforeEach(() => {
        // Repositorio falso de alertas
        alertRepo = { find: vi.fn(), update: vi.fn() };
        // CoinsService no se usa en evaluateAlerts, así que se pasa objeto vacío
        service = new ItemsService(alertRepo as never, {} as never);
    });

    it('solo revisa las alertas activas', async () => {
        alertRepo.find.mockResolvedValue([]);

        await service.evaluateAlerts();

        expect(alertRepo.find).toHaveBeenCalledWith({ where: { status: AlertStatus.ACTIVE } });
    });

    it('marca como cumplida una alerta "above" cuando el precio supera el objetivo', async () => {
        alertRepo.find.mockResolvedValue([makeAlert({ targetPrice: 40000, coin: { currentPrice: 43000 } })]);

        const triggered = await service.evaluateAlerts();

        expect(triggered).toBe(1);
        expect(alertRepo.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ status: AlertStatus.TRIGGERED }),
        );
    });

    it('no marca una alerta "above" si el precio todavía no llega', async () => {
        alertRepo.find.mockResolvedValue([makeAlert({ targetPrice: 50000, coin: { currentPrice: 43000 } })]);

        const triggered = await service.evaluateAlerts();

        expect(triggered).toBe(0);
        expect(alertRepo.update).not.toHaveBeenCalled();
    });

    it('marca como cumplida una alerta "below" cuando el precio baja del objetivo', async () => {
        alertRepo.find.mockResolvedValue([
        makeAlert({ condition: AlertCondition.BELOW, targetPrice: 45000, coin: { currentPrice: 43000 } }),
        ]);

        const triggered = await service.evaluateAlerts();

        expect(triggered).toBe(1);
    });

    it('cuenta como cumplida cuando el precio es exactamente igual al objetivo', async () => {
        alertRepo.find.mockResolvedValue([makeAlert({ targetPrice: 43000, coin: { currentPrice: 43000 } })]);

        const triggered = await service.evaluateAlerts();

        expect(triggered).toBe(1);
    });
})