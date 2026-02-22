import { Component, NgZone, OnInit } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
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
    private router: Router,
    private zone: NgZone,
  ) {}

  ngOnInit(): void {
    this.auth.tryRestoreSession();

    getEventBus().on('nav:change', (data) => {
      this.zone.run(() => {
        this.router.navigate([data.path]);
      });
    });
  }

  onFilterChange(value: string): void {
    this.selectedFilter = value;
    getEventBus().emit('fleet:filter-change', { status: value });
  }

  logout(): void {
    this.auth.logout();
  }
}
