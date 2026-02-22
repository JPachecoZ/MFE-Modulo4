import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { getEventBus } from '../shared/event-bus';

@Injectable({ providedIn: 'root' })
export class AuthPropagationService {

  constructor(private auth: AuthService) {
    this.auth.token$.subscribe(token => {
      getEventBus().emit('auth:token-change', { token });
    });
  }
}
