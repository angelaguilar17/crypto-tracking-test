import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer.js';

import {PriceHistory } from './price-history.entity.js'

@Entity('coins')
export class Coin {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'coingecko_id', unique: true })
    coingeckoId!: string;

    @Column()
    name!: string;

    @Column({ length: 20 })
    symbol!: string;

    @Column({ name: 'image_url', type: 'varchar', nullable: true })
    imageUrl!: string | null;

    @Column({ name: 'current_price', type: 'numeric', precision: 20, scale: 8, transformer: decimalTransformer })
    currentPrice!: number;

    @Column({ name: 'market_cap', type: 'numeric', precision: 24, scale: 2, nullable: true, transformer: decimalTransformer })
    marketCap!: number | null;

    @Column({ name: 'market_cap_rank', type: 'int', nullable: true })
    marketCapRank!: number | null;

    @Column({ name: 'price_change_24h', type: 'numeric', precision: 10, scale: 4, nullable: true, transformer: decimalTransformer })
    priceChange24h!: number | null;

    @Column({ name: 'last_synced_at', type: 'timestamptz' })
    lastSyncedAt!: Date;

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
    updatedAt!: Date;

    // Una moneda tiene muchos registros de precio 
    @OneToMany(() => PriceHistory, (history) => history.coin)
    priceHistory!: Relation<PriceHistory[]>;
}