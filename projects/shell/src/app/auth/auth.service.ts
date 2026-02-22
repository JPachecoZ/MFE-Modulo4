import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface TokenPayload {
  sub: string;
  role: 'admin' | 'driver';
  name: string;
  iat: number;
  exp: number;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private tokenSubject = new BehaviorSubject<string | null>(null);
  token$ = this.tokenSubject.asObservable();

  get isAuthenticated(): boolean {
    return this.tokenSubject.value !== null;
  }

  get currentUser(): TokenPayload | null {
    return this.decodeToken(this.tokenSubject.value);
  }

  login(username: string, _password: string): boolean {
    const users: Record<string, { role: 'admin' | 'driver'; name: string }> = {
      admin:  { role: 'admin',  name: 'Administrador' },
      driver: { role: 'driver', name: 'Conductor' },
    };

    const user = users[username];
    if (!user) return false;

    const now = Math.floor(Date.now() / 1000);
    const accessPayload: TokenPayload = {
      sub: username,
      role: user.role,
      name: user.name,
      iat: now,
      exp: now + 3600, // 1 hora
    };

    const accessToken = this.encodeToken(accessPayload);
    const refreshToken = this.encodeToken({ ...accessPayload, exp: now + 86400 }); // 24h

    this.tokenSubject.next(accessToken);
    sessionStorage.setItem('mfe:refresh-token', refreshToken);

    return true;
  }

  logout(): void {
    this.tokenSubject.next(null);
    sessionStorage.removeItem('mfe:refresh-token');
  }

  tryRestoreSession(): void {
    const refreshToken = sessionStorage.getItem('mfe:refresh-token');
    if (!refreshToken) return;

    const payload = this.decodeToken(refreshToken);
    if (!payload) {
      sessionStorage.removeItem('mfe:refresh-token');
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    const newAccess: TokenPayload = {
      sub: payload.sub,
      role: payload.role,
      name: payload.name,
      iat: now,
      exp: now + 3600,
    };

    this.tokenSubject.next(this.encodeToken(newAccess));
  }

  decodeToken(token: string | null): TokenPayload | null {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1])) as TokenPayload;
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) return null;
      return payload;
    } catch {
      return null;
    }
  }

  private encodeToken(payload: TokenPayload): string {
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const body = btoa(JSON.stringify(payload));
    return `${header}.${body}.`;
  }
}
