import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AlertsService } from '../../services/alerts.service';
import { CoinsService } from '../../services/coins.services';
import { NotificationService } from '../../services/notification.service';
import { Coin } from '../../models/coin.model';
import { AlertCondition, AlertPayload } from '../../models/alert.model';

@Component({
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  selector: 'app-alert-form',
  styleUrl: './alert-form.scss',
  templateUrl: './alert-form.html',
})

export class AlertForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly alertsService = inject(AlertsService);
  private readonly coinsService = inject(CoinsService);
  private readonly notify = inject(NotificationService);

  coins = signal<Coin[]>([]);
  alertId = signal<number | null>(null);
  isEditing = computed(() => this.alertId() !== null); // true si estamos editando
  saving = signal(false);

  // El formulario con sus campos y reglas de validación
  form = this.fb.group({
    coinId: [null as number | null, Validators.required],
    condition: ['above' as AlertCondition, Validators.required],
    targetPrice: [null as number | null, [Validators.required, Validators.min(0.00000001)]],
    note: ['', Validators.maxLength(255)],
  });

  ngOnInit(): void {
    // Monedas para el selector
    this.coinsService.getAll().subscribe({
      next: (coins) => this.coins.set(coins),
      error: (err) => this.notify.error(err, 'No se pudieron cargar las monedas'),
    });

    // Si la URL trae un id (/alerts/5/edit), estamos editando: cargamos la alerta
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.alertId.set(Number(id));
      this.alertsService.getOne(Number(id)).subscribe({
        next: (alert) =>
          this.form.patchValue({
            coinId: alert.coinId,
            condition: alert.condition,
            targetPrice: alert.targetPrice,
            note: alert.note ?? '',
          }),
        error: (err) => {
          this.notify.error(err, 'No se encontró la alerta');
          void this.router.navigate(['/alerts']);
        },
      });
    }
  }

  save(): void {
    // Si hay errores, los mostramos todos y no enviamos nada
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: AlertPayload = {
      coinId: value.coinId!,
      condition: value.condition!,
      targetPrice: Number(value.targetPrice),
      note: value.note?.trim() || null,
    };

    this.saving.set(true);
    const id = this.alertId();
    const request = id ? this.alertsService.update(id, payload) : this.alertsService.create(payload);

    request.subscribe({
      next: () => {
        this.notify.success(id ? 'Alerta actualizada' : 'Alerta creada');
        void this.router.navigate(['/alerts']);
      },
      error: (err) => {
        this.notify.error(err, 'No se pudo guardar la alerta');
        this.saving.set(false);
      },
    });
  }
}
