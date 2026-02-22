import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './auth/login.component';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  {
    path: 'mapa',
    canActivate: [authGuard],
    loadChildren: () => loadRemoteModule('mapa', './Routes')
      .then(m => m.MAPA_ROUTES)
  }
];
