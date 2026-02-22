import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { getEventBus } from '../shared/event-bus';
import { TaxiUnit, UNITS } from './units.data';

@Component({
  selector: 'app-unit-detail',
  standalone: true,
  templateUrl: './unit-detail.component.html',
  styleUrl: './unit-detail.component.css'
})
export class UnitDetailComponent implements OnInit {

  unit: TaxiUnit | undefined;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.unit = UNITS.find(u => u.id === id);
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
