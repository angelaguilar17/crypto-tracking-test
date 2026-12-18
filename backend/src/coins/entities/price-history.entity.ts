import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { Relation } from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { Coin } from './coin.entity.js';

@Entity('price_history')
@Unique(['coinId', 'recordedAt']) //evita dos precios de la misma moneda en el mismo instante
export class PriceHistory {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => Coin, (coin) => coin.priceHistory, { onDelete: 'CASCADE', nullable: false })
    @JoinColumn({ name: 'coin_id' })
    coin!: Relation<Coin>;

    @Column({ name: 'coin_id' })
    coinId!: number;

    @Column({ type: 'numeric', precision: 20, scale: 8, transformer: decimalTransformer })
    price!: number;

    @Column({ name: 'recorded_at', type: 'timestamptz' })
    recordedAt!: Date;
}