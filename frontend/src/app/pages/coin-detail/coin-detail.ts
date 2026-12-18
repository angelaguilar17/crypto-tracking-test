import { Component, ElementRef, OnDestroy, OnInit, inject, signal, viewChild } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import Chart from 'chart.js/auto';
import { CoinsService } from '../../services/coins.services';
import { Coin } from '../../models/coin.model';
import { PricePoint } from '../../models/price-point.model';

@Component({
  imports: [CurrencyPipe, DecimalPipe, DatePipe, RouterLink, MatIconModule],
  selector: 'app-coin-detail',
  styleUrl: './coin-detail.scss',
  templateUrl: './coin-detail.html',
})
export class CoinDetail implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly coinsService = inject(CoinsService);

  // Referencia al <canvas> del HTML donde se dibuja la gráfica
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('priceChart');
  private chart?: Chart;

  // Estado de la pantalla
  coin = signal<Coin | null>(null);
  periodChange = signal<number | null>(null); // variación % en los 7 días
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    // Escuchamos el id de la URL. Si cambia (por ejemplo, desde el menú del
    // encabezado), volvemos a cargar sin salir de la pantalla.
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.loadCoin(id);
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy(); // liberamos la gráfica al salir de la pantalla
  }

  private loadCoin(id: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    // Datos de la moneda
    this.coinsService.getOne(id).subscribe({
      next: (coin) => this.coin.set(coin),
      error: () => {
        this.errorMessage.set('No encontramos esta moneda.');
        this.loading.set(false);
      },
    });

    // Historial para la gráfica
    this.coinsService.getHistory(id).subscribe({
      next: (points) => {
        this.loading.set(false);
        this.drawChart(points);
      },
      error: () => this.loading.set(false),
    });
  }

  private drawChart(points: PricePoint[]): void {
    this.chart?.destroy(); // si ya había una gráfica (otra moneda), la borramos

    if (points.length === 0) {
      this.periodChange.set(null);
      return;
    }

    // Compara el ultimo y primer precio
    const first = points[0].price;
    const last = points[points.length - 1].price;
    this.periodChange.set(((last - first) / first) * 100);

    const color = last >= first ? '#16a34a' : '#dc2626'; 

    this.chart = new Chart(this.canvas().nativeElement, {
      type: 'line',
      data: {
        labels: points.map((p) =>
          new Date(p.recordedAt).toLocaleString('es-CO', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
        ),
        datasets: [
          {
            label: 'Precio (USD)',
            data: points.map((p) => p.price),
            borderColor: color,
            backgroundColor: color + '22', // el mismo color, transparente, para el relleno
            fill: true,
            pointRadius: 0,   // sin puntos: solo la línea
            tension: 0.2,     // la línea un poco suavizada
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { ticks: { maxTicksLimit: 8 } } }, // máximo 8 fechas en el eje X
      },
    });
  }


}
