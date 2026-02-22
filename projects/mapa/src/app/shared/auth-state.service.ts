import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { getEventBus } from './event-bus';

interface TokenPayload {
  sub: string;
  role: 'admin' | 'driver';
  name: string;
}

@Injectable({ providedIn: 'root' })
export class AuthStateService {

  private tokenSubject = new BehaviorSubject<string | null>(null);
  token$ = this.tokenSubject.asObservable();

  constructor(private zone: NgZone) {
    getEventBus().on('auth:token-change', (data) => {
      this.zone.run(() => {
        this.tokenSubject.next(data.token);
      });
    });
  }

  get currentUser(): TokenPayload | null {
    const token = this.tokenSubject.value;
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }
}
