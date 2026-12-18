import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { AlertsService } from '../../services/alerts.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { Alert } from '../../models/alert.model';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatIconModule],
  selector: 'app-alert-list',
  styleUrl: './alert-list.scss',
  templateUrl: './alert-list.html',
})
export class AlertList implements OnInit{
  private readonly alertsService = inject(AlertsService);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotificationService);

  alerts = signal<Alert[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadAlerts();
  }

  loadAlerts(): void {
    this.loading.set(true);
    this.alertsService.getAll().subscribe({
      next: (alerts) => {
        this.alerts.set(alerts);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('No se cargaron las alertas. Verifica que el backend esté encendido.');
        this.loading.set(false);
      }
    });
  }

  confirmDelete(alert: Alert): void {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Eliminar alerta',
        message: `¿Seguro que desea eliminar la alerta de ${alert.coin.name}? Esta acción no se puede deshacer.`,
      }
    });

    // Solo elimina si el usuario confirma
    dialogRef.afterClosed(). subscribe((confirmed) => {
      if (confirmed) this.deleteAlert(alert.id);
    });

  }
  private deleteAlert(id: number): void {
    this.alertsService.remove(id).subscribe({
      next: () => {
        this.notify.success('Alerta eliminada');
        this.loadAlerts();
      },
      error: (err) => this.notify.error(err, 'No se pudo eliminar la alerta'),
    });
  }
}
