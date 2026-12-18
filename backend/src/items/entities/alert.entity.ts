import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { Relation } from 'typeorm';

import { decimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { Coin } from '../../coins/entities/coin.entity.js';

export enum AlertCondition {
  ABOVE = 'above', // avisar si el precio SUBE por encima del objetivo
  BELOW = 'below', // avisar si el precio BAJA por debajo del objetivo
}

export enum AlertStatus {
  ACTIVE = 'active',
  TRIGGERED = 'triggered', // ya se cumplió
}

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn()
  id!: number;

  // eager: al consultar una alerta, trae los datos de su moneda
  @ManyToOne(() => Coin, { onDelete: 'CASCADE', nullable: false, eager: true })
  @JoinColumn({ name: 'coin_id' })
  coin!: Relation<Coin>;

  @Column({ name: 'coin_id' })
  coinId!: number;

  @Column({ type: 'enum', enum: AlertCondition })
  condition!: AlertCondition;

  @Column({ name: 'target_price', type: 'numeric', precision: 20, scale: 8, transformer: decimalTransformer })
  targetPrice!: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note!: string | null;

  @Column({ type: 'enum', enum: AlertStatus, default: AlertStatus.ACTIVE })
  status!: AlertStatus;

  @Column({ name: 'triggered_at', type: 'timestamptz', nullable: true })
  triggeredAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}