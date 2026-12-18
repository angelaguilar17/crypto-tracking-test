/** Un punto del historial de precios */
export interface PricePoint {
    id: number;
    coinId: number;
    price: number;
    recordedAt: string;
}