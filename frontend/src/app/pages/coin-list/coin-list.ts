import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { CoinsService } from '../../services/coins.services';
import { Coin } from '../../models/coin.model';

@Component({
  imports: [CurrencyPipe, DecimalPipe, DatePipe, RouterLink],
  selector: 'app-coin-list',
  styleUrl: './coin-list.scss',
  templateUrl: './coin-list.html',
})

export class CoinList implements OnInit {
    private readonly coinsService = inject(CoinsService);

    // Estado de la pantalla
    coins = signal<Coin[]>([]);
    loading = signal(true);
    errorMessage = signal<string | null>(null);

    ngOnInit(): void {
        this.coinsService.getAll().subscribe({
            next: (coins) => {
                this.coins.set(coins);
                this.loading.set(false);
            },
            error: () => {
                this.errorMessage.set('No se pudieron cargar las monedas. Verifica que el backend esté encendido.')
                this.loading.set(false);
            }
        });
    }
}
