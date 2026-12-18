import { Coin } from "./coin.model";

export type AlertCondition = 'above' | 'below';
export type AlertStatus = 'active' | 'triggered';

/** Alerta como la devuelve el backend */
export interface Alert {
    id: number;
    coinId: number;
    coin: Coin; // el backend la incluye gracias al eager: true
    condition: AlertCondition;
    targetPrice: number;
    note: string | null;
    status: AlertStatus;
    triggeredAt: string | null;
    createdAt: string;
    updatedAt: string;
}

/** Datos que enviamos al crear o editar */
export interface AlertPayload {
    coinId: number;
    condition: AlertCondition;
    targetPrice: number;
    note: string | null;
}