import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../app.config';
import { Coin } from '../models/coin.model';
import { PricePoint } from '../models/price-point.model';

@Injectable({ providedIn: 'root'})
export class CoinsService {
    private readonly http = inject(HttpClient);

    getAll(): Observable<Coin[]> {
        return this.http.get<Coin[]>(`${API_URL}/coins`)
    }

    getOne(id: number): Observable<Coin> {
        return this.http.get<Coin>(`${API_URL}/coins/${id}`);
    }

    getHistory(id: number): Observable<PricePoint[]> {
        return this.http.get<PricePoint[]>(`${API_URL}/coins/${id}/history`);
    }
}