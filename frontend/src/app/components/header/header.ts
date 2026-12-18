import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { CoinsService } from '../../services/coins.services';
import { Coin } from '../../models/coin.model';

@Component({
  imports: [RouterLink, MatToolbarModule, MatButtonModule, MatIconModule, MatMenuModule],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})

export class Header implements OnInit {
  private readonly CoinsSerive = inject(CoinsService);

  // monedas para menu desplegable
  coins = signal<Coin[]>([]);

  ngOnInit(): void {
    this.CoinsSerive.getAll().subscribe({
      next: (coins) => this.coins.set(coins),
      error: () => this.coins.set([]), //si falla, el menu muestra "no hay monedas"
    })
  }
}
