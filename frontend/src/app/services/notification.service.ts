import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
    private readonly snackBar = inject(MatSnackBar);

    /** Mensaje de éxito */
    success(message: string): void {
        this.snackBar.open(message, 'Cerrar', { duration: 3000, panelClass: 'snack-success' });
    }

    /** Mensaje de error */
    error(error: unknown, fallback = 'Ocurrió un error inesperado'): void {
        this.snackBar.open(this.getMessage(error, fallback), 'Cerrar', { duration: 5000, panelClass: 'snack-error' });
    }

    private getMessage(error: unknown, fallback: string): string {
        if (error instanceof HttpErrorResponse) {
            if (error.status === 0) return 'No hay conexión con el servidor';
            const message = error.error?.message;
            if (Array.isArray(message)) return message.join('. ');
            if (typeof message === 'string') return message;
        }
        return fallback;
    }
}