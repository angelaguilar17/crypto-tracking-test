import { Routes } from '@angular/router';
import { CoinList } from './pages/coin-list/coin-list';
import { CoinDetail } from './pages/coin-detail/coin-detail';
import { AlertList } from './pages/alert-list/alert-list';
import { AlertForm } from './pages/alert-form/alert-form';

export const routes: Routes = [
    { path: '', component: CoinList, title: 'Crypto Tracking' },
    { path: 'coins/:id', component: CoinDetail, title: 'Detalle - Crypto Tracking' },
    { path: 'alerts', component: AlertList, title: 'Alertas | Crypto Tracking' },
    { path: 'alerts/new', component: AlertForm, title: 'Nueva alerta | Crypto Tracking' },
    { path: 'alerts/:id/edit', component: AlertForm, title: 'Editar alerta | Crypto Tracking' },
    { path: '**', redirectTo: ''},
    
];
