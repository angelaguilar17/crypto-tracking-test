import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../app.config';
import { Alert, AlertPayload } from '../models/alert.model';

@Injectable( { providedIn: 'root' })
export class AlertsService {
    private readonly http = inject(HttpClient);
    private readonly url = `${API_URL}/items`;

    getAll(): Observable<Alert[]> { 
        return this.http.get<Alert[]>(this.url);
    }

    getOne(id: number): Observable<Alert> {
        return this.http.get<Alert>(`${this.url}/${id}`);
    }

    create(payload: AlertPayload): Observable<Alert> {
        return this.http.post<Alert>(this.url, payload);
    }

    update(id: number, payload: AlertPayload): Observable<Alert> {
        return this.http.put<Alert>(`${this.url}/${id}`, payload); 
    }

    remove(id: number): Observable<void> {
        return this.http.delete<void>(`${this.url}/${id}`);
    }
}