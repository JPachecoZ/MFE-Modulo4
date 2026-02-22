import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { getEventBus } from './shared/event-bus';
import { AuthService } from './auth/auth.service';
import { AuthPropagationService } from './auth/auth-propagation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'shell';
  selectedFilter = 'todos';

  constructor(
    public auth: AuthService,
    private _authPropagation: AuthPropagationService,
  ) {}

  ngOnInit(): void {
    this.auth.tryRestoreSession();
  }

  onFilterChange(value: string): void {
    this.selectedFilter = value;
    getEventBus().emit('fleet:filter-change', { status: value });
  }

  logout(): void {
    this.auth.logout();
  }
}
