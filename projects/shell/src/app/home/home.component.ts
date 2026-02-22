import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

  selectedFilter = localStorage.getItem('mfe:filter-status') || 'todos';

  onFilterChange(value: string): void {
    this.selectedFilter = value;
    localStorage.setItem('mfe:filter-status', value);
  }
}
