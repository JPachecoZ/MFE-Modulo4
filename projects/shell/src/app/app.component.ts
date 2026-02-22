import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'shell';
  selectedFilter = 'todos';

  onFilterChange(value: string): void {
    this.selectedFilter = value;
    window.dispatchEvent(new CustomEvent('fleet:filter-change', {
      detail: { status: value }
    }));
  }
}
