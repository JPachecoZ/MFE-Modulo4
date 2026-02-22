import { Component, NgZone, OnInit, OnDestroy } from '@angular/core';
import { getEventBus } from '../shared/event-bus';
import { AuthStateService } from '../shared/auth-state.service';
import { TaxiUnit, UNITS } from './units.data';

@Component({
  selector: 'app-mapa',
  standalone: true,
  templateUrl: './mapa.component.html',
  styleUrl: './mapa.component.css'
})
export class MapaComponent implements OnInit, OnDestroy {

  units: TaxiUnit[] = UNITS;
  filterStatus = 'todos';

  private onFilterChange = (data: { status: string }) => {
    this.zone.run(() => {
      this.filterStatus = data.status;
    });
  };

  constructor(
    private zone: NgZone,
    public authState: AuthStateService,
  ) {}

  ngOnInit(): void {
    getEventBus().on('fleet:filter-change', this.onFilterChange);
  }

  ngOnDestroy(): void {
    getEventBus().off('fleet:filter-change', this.onFilterChange);
  }

  get filteredUnits(): TaxiUnit[] {
    if (this.filterStatus === 'todos') {
      return this.units;
    }
    return this.units.filter(u => u.status === this.filterStatus);
  }

  get roleBadge(): string {
    const user = this.authState.currentUser;
    if (!user) return '';
    return user.role === 'admin' ? 'Admin' : 'Conductor';
  }

  navigateTo(path: string): void {
    getEventBus().emit('nav:change', { path });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'activo':      return 'Activo';
      case 'en_servicio': return 'En Servicio';
      case 'inactivo':    return 'Inactivo';
      default:            return status;
    }
  }
}
