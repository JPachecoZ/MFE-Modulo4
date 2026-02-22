import { Routes } from '@angular/router';
import { MapaComponent } from './mapa.component';
import { UnitDetailComponent } from './unit-detail.component';

export const MAPA_ROUTES: Routes = [
  { path: '', component: MapaComponent },
  { path: 'unit/:id', component: UnitDetailComponent },
];
