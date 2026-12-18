import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CoinsService } from '../coins/coins.services.js';
import { Alert, AlertCondition, AlertStatus } from './entities/alert.entity.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { UpdateItemDto } from './dto/update-item.dto.js';

@Injectable()
export class ItemsService {
    constructor (
        @InjectRepository(Alert) private readonly alertRepo: Repository<Alert>,
        private readonly coinsService: CoinsService,
    ) {}

    /** Lista todas las alertas */
    findAll(): Promise<Alert[]> {
        return this.alertRepo.find({ order: { createdAt: 'DESC' } });
    }

    /** Busca alerta por id */
    async findOne(id: number): Promise<Alert> {
        const alert = await this.alertRepo.findOneBy({ id });
        if (!alert) {
            throw new NotFoundException(`No existe una alerta con id ${id}`);
        }
        return alert;
    }

    async create(dto: CreateItemDto): Promise<Alert> {
        await this.coinsService.findOne(dto.coinId); // valida que la moneda exista
        
        const alert = this.alertRepo.create(dto);
        const saved = await this.alertRepo.save(alert);
        await this.evaluateAlerts(); // por si ya alcanzó su objetivo
        return this.findOne(saved.id);
    }

    async update(id: number, dto: UpdateItemDto): Promise<Alert> {
        await this.findOne(id);

        if (dto.coinId !== undefined) {
            await this.coinsService.findOne(dto.coinId);
        }

        // Al editar, la alerta vuelve a quedar activa para evaluarse con los nuevos datos
        await this.alertRepo.update(id, {
            ...dto,
            status: AlertStatus.ACTIVE,
            triggeredAt: null,
        });
        await this.evaluateAlerts(); // revisa si los nuevos datos ya se cumple
        return this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        const alert = await this.findOne(id); // valida que exista (si no, 404)
        await this.alertRepo.remove(alert);
    }

    /** Revisa alertas activas y marca cumplidas las que alcanzaron su objetivo. */
    async evaluateAlerts(): Promise<number> {
        const activateAlerts = await this.alertRepo.find({
            where: { status: AlertStatus.ACTIVE },
        });

        let triggeredCount =  0;

        for (const alert of activateAlerts) {
            const currentPrice = alert.coin.currentPrice; 

            const reached = 
                alert.condition === AlertCondition.ABOVE
                ? currentPrice >= alert.targetPrice // precio sube
                : currentPrice <= alert.targetPrice; // precio baja

            if (reached) {
                await this.alertRepo.update(alert.id, {
                    status: AlertStatus.TRIGGERED,
                    triggeredAt: new Date(),
                });
                triggeredCount++;
            }
        }

        return triggeredCount;
    }
}