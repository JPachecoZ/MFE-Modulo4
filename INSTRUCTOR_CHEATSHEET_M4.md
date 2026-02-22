# Cheatsheet — Modulo 4: Comunicacion, Ruteo y Seguridad

Pasos exactos para cada transicion entre branches.
Cada seccion es independiente: se puede copiar/pegar.

---

## m4-0 — Setup inicial (branch `main`)

### Prerrequisitos
- Node 20 (`nvm use 20`)
- NO se necesita Angular CLI global — se usa `npx ng`

### Pasos para levantar la app

1. Clonar el repo e instalar dependencias:
   ```bash
   cd /home/jpach/PROGRAMMING/angular/mfe-modulo4
   npm install
   ```

2. Abrir **dos terminales** y levantar ambos proyectos:

   **Terminal 1 — Remote Mapa (puerto 4201):**
   ```bash
   npx ng serve mapa --port 4201
   ```

   **Terminal 2 — Shell (puerto 4200):**
   ```bash
   npx ng serve shell --port 4200
   ```

   > **Importante:** Levantar primero el Remote (mapa) y luego el Shell, para que el Shell pueda encontrar el `remoteEntry.json` del Remote al iniciar.

3. Abrir en el navegador: http://localhost:4200

### Verificar
- http://localhost:4200 → Home con tarjetas "Mapa de Unidades" y "Reportes (Proximamente)"
- Click en "Mapa de Unidades" o en el link "Mapa" del header → grid con 8 unidades de taxi
- http://localhost:4201 → Mapa funcionando standalone (sin Shell)

### Troubleshooting
| Problema | Solucion |
|----------|----------|
| `remoteEntry.json` 404 | El Remote (mapa) no esta corriendo. Levantar con `npx ng serve mapa --port 4201` |
| Pagina en blanco en /mapa | Verificar que ambos proyectos esten corriendo y que el puerto 4201 sea el correcto |
| Error de versiones | Verificar Node 20 con `node -v`. Borrar `node_modules` y reinstalar con `npm install` |

---

## De m4-0 a m4-1 — Browser Storage

**Branch:** `m4-1-browser-storage`

### Pasos

1. Modificar `projects/shell/src/app/home/home.component.ts` — agregar estado y handler:
   ```typescript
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
   ```

2. Modificar `projects/shell/src/app/home/home.component.html` — agregar `<select>` antes de las cards:
   ```html
   <div class="home-filter">
     <label for="filter-status">Filtrar unidades:</label>
     <select id="filter-status" [value]="selectedFilter" (change)="onFilterChange($any($event.target).value)">
       <option value="todos">Todos</option>
       <option value="activo">Activo</option>
       <option value="en_servicio">En Servicio</option>
       <option value="inactivo">Inactivo</option>
     </select>
   </div>
   ```

3. Agregar estilos del filtro en `projects/shell/src/app/home/home.component.css`:
   ```css
   .home-filter {
     display: flex;
     align-items: center;
     justify-content: center;
     gap: 12px;
     margin-bottom: 32px;
   }

   .home-filter label {
     font-weight: 500;
     color: var(--color-text, #1a1a2e);
   }

   .home-filter select {
     padding: 8px 12px;
     border: 1px solid #ddd;
     border-radius: 6px;
     font-size: 0.95rem;
     background: #fff;
     color: var(--color-text, #1a1a2e);
     cursor: pointer;
   }
   ```

4. Modificar `projects/mapa/src/app/mapa/mapa.component.ts` — leer localStorage y filtrar:
   ```typescript
   import { Component, OnInit } from '@angular/core';

   // ... (interface TaxiUnit igual que antes)

   export class MapaComponent implements OnInit {
     // ... units igual

     filterStatus = 'todos';

     ngOnInit(): void {
       this.filterStatus = localStorage.getItem('mfe:filter-status') || 'todos';
     }

     get filteredUnits(): TaxiUnit[] {
       if (this.filterStatus === 'todos') {
         return this.units;
       }
       return this.units.filter(u => u.status === this.filterStatus);
     }

     // ... getStatusLabel igual
   }
   ```

5. Modificar `projects/mapa/src/app/mapa/mapa.component.html` — cambiar `units` por `filteredUnits`:
   ```html
   @for (unit of filteredUnits; track unit.id) {
   ```

### Verificar
Seleccionar filtro en Home → navegar a Mapa → solo se ven las unidades filtradas.

---

## De m4-1 a m4-2 — Custom Events

**Branch:** `m4-2-custom-events`

### Pasos

1. Revertir `home.component.ts` a su estado original (sin filtro, solo `RouterLink`).

2. Revertir `home.component.html` — quitar el `<select>` del filtro.

3. Revertir `home.component.css` — quitar `.home-filter` styles.

4. Modificar `projects/shell/src/app/app.component.ts` — agregar filtro con CustomEvent:
   ```typescript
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
   ```

5. Modificar `projects/shell/src/app/app.component.html` — agregar `<select>` en header:
   ```html
   <div class="shell-header-actions">
     <select class="shell-filter" [value]="selectedFilter" (change)="onFilterChange($any($event.target).value)">
       <option value="todos">Todos</option>
       <option value="activo">Activo</option>
       <option value="en_servicio">En Servicio</option>
       <option value="inactivo">Inactivo</option>
     </select>

     <nav class="shell-nav">
       <!-- ... links igual -->
     </nav>
   </div>
   ```

6. Agregar estilos en `projects/shell/src/app/app.component.css`:
   ```css
   .shell-header-actions {
     display: flex;
     align-items: center;
     gap: var(--spacing-md);
   }

   .shell-filter {
     padding: 4px 8px;
     border: 1px solid rgba(255, 255, 255, 0.3);
     border-radius: 6px;
     background: rgba(255, 255, 255, 0.1);
     color: #fff;
     font-size: 0.85rem;
     cursor: pointer;
   }

   .shell-filter option {
     color: #333;
     background: #fff;
   }
   ```

7. Modificar `projects/mapa/src/app/mapa/mapa.component.ts` — usar `addEventListener`:
   ```typescript
   import { Component, NgZone, OnInit, OnDestroy } from '@angular/core';

   export class MapaComponent implements OnInit, OnDestroy {
     // ... units igual

     filterStatus = 'todos';

     private filterHandler = (e: Event) => {
       const detail = (e as CustomEvent).detail;
       this.zone.run(() => {
         this.filterStatus = detail.status;
       });
     };

     constructor(private zone: NgZone) {}

     ngOnInit(): void {
       window.addEventListener('fleet:filter-change', this.filterHandler);
     }

     ngOnDestroy(): void {
       window.removeEventListener('fleet:filter-change', this.filterHandler);
     }

     // ... filteredUnits, getStatusLabel igual
   }
   ```

### Punto clave
`NgZone.run()` es necesario porque `addEventListener` opera fuera de la zona de Angular.

### Verificar
Cambiar filtro mientras Mapa esta visible → grid se actualiza al instante.

---

## De m4-2 a m4-3 — Typed Event Bus

**Branch:** `m4-3-typed-event-bus`

### Pasos

1. Crear `projects/shell/src/app/shared/mfe-events.ts` (y copia identica en `projects/mapa/src/app/shared/`):
   ```typescript
   export interface MfeEventMap {
     'fleet:filter-change': { status: string };
   }
   ```

2. Crear `projects/shell/src/app/shared/event-bus.ts` (y copia identica en `projects/mapa/src/app/shared/`):
   ```typescript
   import { MfeEventMap } from './mfe-events';

   type Handler<T> = (data: T) => void;

   class EventBus {
     private listeners = new Map<string, Set<Handler<any>>>();

     on<K extends keyof MfeEventMap>(event: K, handler: Handler<MfeEventMap[K]>): void {
       if (!this.listeners.has(event)) {
         this.listeners.set(event, new Set());
       }
       this.listeners.get(event)!.add(handler);
     }

     off<K extends keyof MfeEventMap>(event: K, handler: Handler<MfeEventMap[K]>): void {
       this.listeners.get(event)?.delete(handler);
     }

     emit<K extends keyof MfeEventMap>(event: K, data: MfeEventMap[K]): void {
       this.listeners.get(event)?.forEach(fn => fn(data));
     }
   }

   declare global {
     interface Window {
       __mfe_event_bus__?: EventBus;
     }
   }

   export function getEventBus(): EventBus {
     if (!window.__mfe_event_bus__) {
       window.__mfe_event_bus__ = new EventBus();
     }
     return window.__mfe_event_bus__;
   }
   ```

3. Modificar `projects/shell/src/app/app.component.ts` — reemplazar `dispatchEvent` con EventBus:
   ```typescript
   import { getEventBus } from './shared/event-bus';

   onFilterChange(value: string): void {
     this.selectedFilter = value;
     getEventBus().emit('fleet:filter-change', { status: value });
   }
   ```

4. Modificar `projects/mapa/src/app/mapa/mapa.component.ts` — reemplazar `addEventListener/removeEventListener`:
   ```typescript
   import { getEventBus } from '../shared/event-bus';

   private onFilterChange = (data: { status: string }) => {
     this.zone.run(() => {
       this.filterStatus = data.status;
     });
   };

   ngOnInit(): void {
     getEventBus().on('fleet:filter-change', this.onFilterChange);
   }

   ngOnDestroy(): void {
     getEventBus().off('fleet:filter-change', this.onFilterChange);
   }
   ```

### Explicacion del EventBus linea por linea

#### `type Handler<T> = (data: T) => void`

Un tipo que representa "una funcion que recibe datos de tipo T y no retorna nada". La `T` es un generico — un placeholder que se reemplaza segun el contexto:
- Si `T = { status: string }` → `(data: { status: string }) => void`
- Si `T = { token: string | null }` → `(data: { token: string | null }) => void`

¿Por que no `(data: any) => void`? Porque pierdes autocompletado y validacion de TypeScript.

#### `<K extends keyof MfeEventMap>`

Si `MfeEventMap` es:
```typescript
interface MfeEventMap {
  'fleet:filter-change': { status: string };
  'auth:token-change': { token: string | null };
}
```

`keyof MfeEventMap` produce: `'fleet:filter-change' | 'auth:token-change'`

`K extends keyof MfeEventMap` dice: "K puede ser cualquiera de esas keys, pero **solo** esas".

¿Por que no usar `MfeEventMap` directamente? Porque necesitas que TypeScript **vincule** el nombre del evento con su tipo de dato. Cuando escribes `emit<K extends keyof MfeEventMap>(event: K, data: MfeEventMap[K])`, si `event` es `'fleet:filter-change'`, TypeScript infiere que `K = 'fleet:filter-change'` y por lo tanto `data` debe ser `{ status: string }`.

Sin el generico:
```typescript
// Esto NO vincula el evento con su data — deja pasar errores
emit(event: keyof MfeEventMap, data: MfeEventMap[keyof MfeEventMap])
// Permitiria: emit('fleet:filter-change', { token: null }) ← INCORRECTO pero no da error
```

#### Los tres metodos: `on`, `off`, `emit`

Patron **pub/sub** (publicar/suscribir):
- **`on(evento, handler)`** — "Quiero escuchar este evento. Cuando alguien lo emita, ejecuta mi handler." Agrega el handler al Set de listeners.
- **`off(evento, handler)`** — "Ya no quiero escuchar." Elimina ese handler. Por eso se guarda en una variable — para pasar la misma referencia al `off`.
- **`emit(evento, data)`** — "Algo paso, aviso a todos." Recorre todos los handlers registrados para ese evento y los ejecuta.

La estructura interna `Map<string, Set<Handler>>`: un mapa donde cada key es el nombre del evento y el valor es un Set (conjunto sin duplicados) de funciones que escuchan ese evento.

#### `declare global { interface Window { ... } }`

Le dice a TypeScript: "al objeto `window` del navegador, agregale esta propiedad que no existe por defecto." Sin esto, `window.__mfe_event_bus__` da error de compilacion. No cambia nada en runtime — es solo para el compilador.

#### ¿Por que `__mfe_event_bus__` con ese nombre?

- Los doble guion bajo (`__`) son convencion para indicar variable **interna/privada** que no se debe tocar directamente.
- El prefijo `mfe_` (micro-frontend) evita colisiones con otras librerias que tambien pongan cosas en `window`.

#### ¿Por que esta en `window`?

Shell y Mapa son **aplicaciones separadas**. Cada una tiene su propio bundle, sus propios modulos, sus propios imports. No comparten memoria. Lo **unico** que comparten es `window` porque corren en la misma pestana del navegador.

`getEventBus()` crea un **singleton en window**: la primera app que lo llame crea la instancia, la segunda encuentra que ya existe y la reutiliza.

#### ¿Por que copiar el archivo en ambos proyectos?

Porque son proyectos independientes. Shell no puede hacer `import` de un archivo dentro de Mapa (ni viceversa). El archivo duplicado es solo la **definicion** (~35 lineas). En runtime, ambos apuntan a la **misma instancia** en `window.__mfe_event_bus__`.

En produccion seria un paquete npm compartido (`@taxifleet/event-bus`). Para el curso, duplicar es mas simple.

#### Diagrama

```
┌─────────────────────────────────────────────┐
│                  window                      │
│                                              │
│   __mfe_event_bus__ = EventBus {             │
│     listeners: Map {                         │
│       'fleet:filter-change' → Set [fn, fn]   │
│       'auth:token-change'   → Set [fn]       │
│     }                                        │
│   }                                          │
│                                              │
│  ┌──────────┐  emit()  ┌──────────┐         │
│  │  Shell    │─────────►│  Mapa    │         │
│  │          │  on()    │          │         │
│  └──────────┘          └──────────┘         │
└─────────────────────────────────────────────┘
```

### Verificar
Misma funcionalidad que m4-2 pero con type safety. En consola: `window.__mfe_event_bus__` existe.

---

## De m4-3 a m4-4 — JWT Auth

**Branch:** `m4-4-jwt-auth`

### Pasos

1. Crear `projects/shell/src/app/auth/auth.service.ts`:
   ```typescript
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
         sub: username, role: user.role, name: user.name,
         iat: now, exp: now + 3600,
       };
       const accessToken = this.encodeToken(accessPayload);
       const refreshToken = this.encodeToken({ ...accessPayload, exp: now + 86400 });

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
       if (!payload) { sessionStorage.removeItem('mfe:refresh-token'); return; }
       const now = Math.floor(Date.now() / 1000);
       this.tokenSubject.next(this.encodeToken({
         sub: payload.sub, role: payload.role, name: payload.name,
         iat: now, exp: now + 3600,
       }));
     }

     decodeToken(token: string | null): TokenPayload | null {
       if (!token) return null;
       try {
         const payload = JSON.parse(atob(token.split('.')[1])) as TokenPayload;
         if (payload.exp < Math.floor(Date.now() / 1000)) return null;
         return payload;
       } catch { return null; }
     }

     private encodeToken(payload: TokenPayload): string {
       const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
       const body = btoa(JSON.stringify(payload));
       return `${header}.${body}.`;
     }
   }
   ```

2. Crear `projects/shell/src/app/auth/login.component.ts`:
   ```typescript
   import { Component } from '@angular/core';
   import { FormsModule } from '@angular/forms';
   import { Router } from '@angular/router';
   import { AuthService } from './auth.service';

   @Component({
     selector: 'app-login',
     standalone: true,
     imports: [FormsModule],
     templateUrl: './login.component.html',
     styleUrl: './login.component.css'
   })
   export class LoginComponent {
     username = '';
     password = '';
     error = '';

     constructor(private auth: AuthService, private router: Router) {}

     onSubmit(): void {
       this.error = '';
       const ok = this.auth.login(this.username, this.password);
       if (ok) { this.router.navigate(['/']); }
       else { this.error = 'Usuario no valido'; }
     }
   }
   ```

3. Crear `projects/shell/src/app/auth/login.component.html`:
   ```html
   <div class="login-container">
     <div class="login-card">
       <h2 class="login-title">Iniciar Sesion</h2>
       <form (ngSubmit)="onSubmit()" class="login-form">
         <div class="login-field">
           <label for="username">Usuario</label>
           <input id="username" type="text" [(ngModel)]="username" name="username" placeholder="admin o driver" />
         </div>
         <div class="login-field">
           <label for="password">Contrasena</label>
           <input id="password" type="password" [(ngModel)]="password" name="password" placeholder="cualquier valor" />
         </div>
         @if (error) { <p class="login-error">{{ error }}</p> }
         <button type="submit" class="login-btn">Entrar</button>
       </form>
       <p class="login-hint">Usuarios: <strong>admin</strong> / <strong>driver</strong> (cualquier contrasena)</p>
     </div>
   </div>
   ```

4. Crear `projects/shell/src/app/auth/login.component.css`:
   ```css
   .login-container {
     display: flex;
     justify-content: center;
     padding-top: 60px;
   }

   .login-card {
     background: #fff;
     border-radius: var(--radius, 10px);
     padding: 40px 32px;
     box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
     width: 100%;
     max-width: 380px;
   }

   .login-title {
     text-align: center;
     margin: 0 0 24px;
     color: var(--color-text, #1a1a2e);
   }

   .login-form {
     display: flex;
     flex-direction: column;
     gap: 16px;
   }

   .login-field {
     display: flex;
     flex-direction: column;
     gap: 4px;
   }

   .login-field label {
     font-size: 0.85rem;
     font-weight: 500;
     color: var(--color-text-muted, #666);
   }

   .login-field input {
     padding: 10px 12px;
     border: 1px solid #ddd;
     border-radius: 6px;
     font-size: 1rem;
   }

   .login-error {
     color: var(--color-danger, #dc2626);
     font-size: 0.85rem;
     margin: 0;
   }

   .login-btn {
     padding: 10px;
     background: var(--color-primary, #DD0031);
     color: #fff;
     border: none;
     border-radius: 6px;
     font-size: 1rem;
     font-weight: 500;
     cursor: pointer;
     transition: opacity 0.2s;
   }

   .login-btn:hover {
     opacity: 0.9;
   }

   .login-hint {
     text-align: center;
     margin: 20px 0 0;
     font-size: 0.8rem;
     color: var(--color-text-muted, #666);
   }
   ```

5. Modificar `projects/shell/src/app/app.routes.ts` — agregar ruta de login:
   ```typescript
   import { LoginComponent } from './auth/login.component';

   export const routes: Routes = [
     { path: '', component: HomeComponent },
     { path: 'login', component: LoginComponent },
     { path: 'mapa', loadChildren: () => loadRemoteModule('mapa', './Routes').then(m => m.MAPA_ROUTES) }
   ];
   ```

6. Modificar `projects/shell/src/app/app.component.ts` — inyectar AuthService:
   ```typescript
   constructor(public auth: AuthService) {}

   ngOnInit(): void {
     this.auth.tryRestoreSession();
   }

   logout(): void {
     this.auth.logout();
   }
   ```

7. Modificar `projects/shell/src/app/app.component.html` — agregar auth en header:
   ```html
   @if (auth.isAuthenticated) {
     <span class="shell-user">{{ auth.currentUser?.name }}</span>
     <button class="shell-logout" (click)="logout()">Salir</button>
   } @else {
     <a routerLink="/login" class="shell-login-link">Iniciar Sesion</a>
   }
   ```

8. Agregar estilos de auth en `projects/shell/src/app/app.component.css`:
   ```css
   .shell-user {
     color: #ccc;
     font-size: 0.85rem;
   }

   .shell-logout {
     padding: 4px 12px;
     border: 1px solid rgba(255, 255, 255, 0.3);
     border-radius: 6px;
     background: transparent;
     color: #ccc;
     font-size: 0.85rem;
     cursor: pointer;
     transition: background 0.2s, color 0.2s;
   }

   .shell-logout:hover {
     background: rgba(255, 255, 255, 0.1);
     color: #fff;
   }

   .shell-login-link {
     color: #ccc;
     text-decoration: none;
     font-size: 0.85rem;
     padding: 4px 12px;
     border: 1px solid rgba(255, 255, 255, 0.3);
     border-radius: 6px;
     transition: background 0.2s, color 0.2s;
   }

   .shell-login-link:hover {
     background: rgba(255, 255, 255, 0.1);
     color: #fff;
   }
   ```

### Estrategia de tokens (slide 12)
- **Access token:** solo en memoria (BehaviorSubject) — NUNCA en localStorage
- **Refresh token:** en sessionStorage (en produccion: HttpOnly Cookie)
- **Al recargar:** `tryRestoreSession()` genera nuevo access token desde refresh token

### Verificar
Login como "admin" → header muestra "Administrador" + Salir. Refresh → sesion restaurada. Logout → limpia todo.

---

## De m4-4 a m4-5 — Auth Propagation

**Branch:** `m4-5-auth-propagation`

### Pasos

1. Actualizar `mfe-events.ts` (en ambos proyectos) — agregar evento de auth:
   ```typescript
   export interface MfeEventMap {
     'fleet:filter-change': { status: string };
     'auth:token-change': { token: string | null };
   }
   ```

2. Crear `projects/shell/src/app/auth/auth-propagation.service.ts`:
   ```typescript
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
   ```

3. Crear `projects/shell/src/app/auth/auth.guard.ts`:
   ```typescript
   import { inject } from '@angular/core';
   import { CanActivateFn, Router } from '@angular/router';
   import { AuthService } from './auth.service';

   export const authGuard: CanActivateFn = () => {
     const auth = inject(AuthService);
     const router = inject(Router);
     if (auth.isAuthenticated) return true;
     return router.createUrlTree(['/login']);
   };
   ```

4. Crear `projects/mapa/src/app/shared/auth-state.service.ts`:
   ```typescript
   import { Injectable, NgZone } from '@angular/core';
   import { BehaviorSubject } from 'rxjs';
   import { getEventBus } from './event-bus';

   interface TokenPayload { sub: string; role: 'admin' | 'driver'; name: string; }

   @Injectable({ providedIn: 'root' })
   export class AuthStateService {
     private tokenSubject = new BehaviorSubject<string | null>(null);
     token$ = this.tokenSubject.asObservable();

     constructor(private zone: NgZone) {
       getEventBus().on('auth:token-change', (data) => {
         this.zone.run(() => { this.tokenSubject.next(data.token); });
       });
     }

     get currentUser(): TokenPayload | null {
       const token = this.tokenSubject.value;
       if (!token) return null;
       try { return JSON.parse(atob(token.split('.')[1])); }
       catch { return null; }
     }
   }
   ```

5. Modificar `projects/shell/src/app/app.routes.ts` — agregar guard:
   ```typescript
   import { authGuard } from './auth/auth.guard';

   { path: 'mapa', canActivate: [authGuard], loadChildren: () => ... }
   ```

6. Modificar `projects/shell/src/app/app.component.ts` — inyectar propagacion, Router y redireccion en logout:
   ```typescript
   import { Component, OnInit } from '@angular/core';
   import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
   import { getEventBus } from './shared/event-bus';
   import { AuthService } from './auth/auth.service';
   import { AuthPropagationService } from './auth/auth-propagation.service';

   // ... @Component igual

   export class AppComponent implements OnInit {
     title = 'shell';
     selectedFilter = 'todos';

     constructor(
       public auth: AuthService,
       private _authPropagation: AuthPropagationService,
       private router: Router,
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
       this.router.navigate(['/']);
     }
   }
   ```

7. Modificar `projects/mapa/src/app/mapa/mapa.component.ts` — inyectar AuthStateService y agregar `roleBadge`:
   ```typescript
   constructor(private zone: NgZone, public authState: AuthStateService) {}

   get roleBadge(): string {
     const user = this.authState.currentUser;
     if (!user) return '';
     return user.role === 'admin' ? 'Admin' : 'Conductor';
   }
   ```

8. Modificar `projects/mapa/src/app/mapa/mapa.component.html` — agregar badge:
   ```html
   <div class="mapa-header">
     <h2 class="mapa-title">Mapa de Unidades — Lima</h2>
     @if (roleBadge) {
       <span class="mapa-role-badge">{{ roleBadge }}</span>
     }
   </div>
   ```

9. Agregar estilos en `projects/mapa/src/app/mapa/mapa.component.css`:
   ```css
   .mapa-header {
     display: flex;
     align-items: center;
     gap: var(--spacing-md, 16px);
     margin-bottom: var(--spacing-lg, 24px);
   }

   .mapa-title {
     font-size: 1.5rem;
     color: var(--color-text, #1a1a2e);
     margin: 0;
   }

   .mapa-role-badge {
     padding: 4px 12px;
     border-radius: 12px;
     font-size: 0.75rem;
     font-weight: 600;
     background: var(--color-primary, #DD0031);
     color: #fff;
   }
   ```
   > **Nota:** El `<h2>` del titulo ya tenia estilos propios. Al envolverlo en `.mapa-header`, hay que asegurar que el margen inferior pase al contenedor (`.mapa-header`) y no quede en el `<h2>` (`.mapa-title` con `margin: 0`).

### Verificar
Sin login → /mapa redirige a /login. Login → Mapa muestra badge "Admin" o "Conductor". Logout → redirige fuera.

---

## De m4-5 a m4-6 — Routing Events

**Branch:** `m4-6-routing-events`

### Pasos

1. Actualizar `mfe-events.ts` (en ambos proyectos) — agregar evento de navegacion:
   ```typescript
   export interface MfeEventMap {
     'fleet:filter-change': { status: string };
     'auth:token-change': { token: string | null };
     'nav:change': { path: string };
   }
   ```

2. Crear `projects/mapa/src/app/mapa/units.data.ts` — extraer data:
   ```typescript
   export interface TaxiUnit {
     id: number;
     driver: string;
     plate: string;
     status: 'activo' | 'inactivo' | 'en_servicio';
     lat: number;
     lng: number;
   }

   export const UNITS: TaxiUnit[] = [
     { id: 1, driver: 'Carlos Huaman', plate: 'ABC-123', status: 'activo', lat: -12.0464, lng: -77.0428 },
     // ... (8 unidades)
   ];
   ```

3. Modificar `projects/mapa/src/app/mapa/mapa.component.ts` — importar de units.data, agregar `navigateTo()`:
   ```typescript
   import { TaxiUnit, UNITS } from './units.data';

   units: TaxiUnit[] = UNITS;

   navigateTo(path: string): void {
     getEventBus().emit('nav:change', { path });
   }
   ```

4. Modificar `projects/mapa/src/app/mapa/mapa.component.html` — agregar botones:
   ```html
   <button class="mapa-btn-detail" (click)="navigateTo('/mapa/unit/' + unit.id)">Ver Detalle</button>
   <!-- Al final del container: -->
   <button class="mapa-btn-back" (click)="navigateTo('/')">Volver al Home</button>
   ```

5. Crear `projects/mapa/src/app/mapa/unit-detail.component.ts`:
   ```typescript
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
   ```

6. Crear `projects/mapa/src/app/mapa/unit-detail.component.html`:
   ```html
   @if (unit) {
     <div class="mapa-detail">
       <h2 class="mapa-detail-title">{{ unit.driver }}</h2>

       <div class="mapa-detail-info">
         <div class="mapa-detail-row">
           <span class="mapa-detail-label">Placa</span>
           <span>{{ unit.plate }}</span>
         </div>
         <div class="mapa-detail-row">
           <span class="mapa-detail-label">Estado</span>
           <span>{{ getStatusLabel(unit.status) }}</span>
         </div>
         <div class="mapa-detail-row">
           <span class="mapa-detail-label">Coordenadas</span>
           <span class="mapa-coords">{{ unit.lat }}, {{ unit.lng }}</span>
         </div>
       </div>

       <div class="mapa-detail-actions">
         <button class="mapa-btn-back" (click)="navigateTo('/mapa')">Volver</button>
       </div>
     </div>
   } @else {
     <div class="mapa-detail">
       <p>Unidad no encontrada.</p>
       <button class="mapa-btn-back" (click)="navigateTo('/mapa')">Volver</button>
     </div>
   }
   ```

7. Crear `projects/mapa/src/app/mapa/unit-detail.component.css`:
   ```css
   .mapa-detail {
     max-width: 500px;
     margin: 0 auto;
     background: #fff;
     border-radius: var(--radius, 10px);
     padding: var(--spacing-lg, 24px);
     box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
   }

   .mapa-detail-title {
     font-size: 1.4rem;
     color: var(--color-text, #1a1a2e);
     margin: 0 0 20px;
   }

   .mapa-detail-info {
     display: flex;
     flex-direction: column;
     gap: 12px;
   }

   .mapa-detail-row {
     display: flex;
     justify-content: space-between;
     padding: 8px 0;
     border-bottom: 1px solid #f0f0f0;
     font-size: 0.9rem;
   }

   .mapa-detail-label {
     font-weight: 600;
     color: var(--color-text, #1a1a2e);
   }

   .mapa-coords {
     font-family: monospace;
     font-size: 0.85rem;
   }

   .mapa-detail-actions {
     margin-top: 24px;
   }

   .mapa-btn-back {
     padding: var(--spacing-sm, 8px) var(--spacing-md, 16px);
     background: transparent;
     color: var(--color-text-muted, #666);
     border: 1px solid #ddd;
     border-radius: 6px;
     font-size: 0.85rem;
     cursor: pointer;
     transition: background 0.2s;
   }

   .mapa-btn-back:hover {
     background: #f0f0f0;
   }
   ```

8. Modificar `projects/mapa/src/app/mapa/mapa.routes.ts` — agregar ruta de detalle:
   ```typescript
   import { UnitDetailComponent } from './unit-detail.component';

   export const MAPA_ROUTES: Routes = [
     { path: '', component: MapaComponent },
     { path: 'unit/:id', component: UnitDetailComponent },
   ];
   ```

9. Modificar `projects/shell/src/app/app.component.ts` — escuchar `nav:change`:
   ```typescript
   import { Router } from '@angular/router';

   constructor(
     // ... existentes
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
   ```

### Punto clave
El MFE nunca navega directamente — emite `nav:change` y el Shell ejecuta `router.navigate()`. Esto mantiene el control de ruteo en el Shell.

### Verificar
Click "Ver Detalle" → URL cambia a /mapa/unit/3. "Volver" → /mapa. "Volver al Home" → /. El Shell ejecuta todas las navegaciones.

---

## De m4-6 a m4-7 — Security Checklist

**Branch:** `m4-7-security-checklist`

### Pasos

1. Crear `SECURITY.md` — checklist de seguridad (XSS, Token Hijacking, CSRF, Supply Chain, Event Bus, CSP).

2. Modificar `projects/shell/src/index.html` — agregar meta tag CSP:
   ```html
   <meta http-equiv="Content-Security-Policy"
         content="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' http://localhost:4201; style-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:4201;">
   ```

3. Agregar comentarios de seguridad en `event-bus.ts` (ambos proyectos) — sobre validacion de payloads.

4. Verificar que `auth.service.ts` ya valida expiracion del token en `decodeToken()`:
   ```typescript
   if (payload.exp < Math.floor(Date.now() / 1000)) return null;
   ```

### Verificar
```bash
npx ng build shell && npx ng build mapa
```
Build exitoso. CSP visible en view-source de index.html. Token expirado se rechaza automaticamente.

---

## Resumen de archivos clave por branch

| Branch | Archivos clave |
|--------|---------------|
| m4-1 | `home.component.ts/html` (dropdown) + `mapa.component.ts` (localStorage.getItem) |
| m4-2 | `app.component.ts` (dispatchEvent) + `mapa.component.ts` (addEventListener + NgZone) |
| m4-3 | `shared/event-bus.ts` + `shared/mfe-events.ts` (duplicado en ambos proyectos) |
| m4-4 | `auth/auth.service.ts` + `auth/login.component.ts` + `app.routes.ts` |
| m4-5 | `auth/auth-propagation.service.ts` + `auth/auth.guard.ts` + `mapa/shared/auth-state.service.ts` |
| m4-6 | `mapa/units.data.ts` + `mapa/unit-detail.component.ts` + `mapa/mapa.routes.ts` |
| m4-7 | `SECURITY.md` + `index.html` (CSP) + `event-bus.ts` (comentarios) |

## Conceptos clave por branch

| Branch | Concepto |
|--------|----------|
| m4-1 | Comunicacion via localStorage (simple, asincronico) |
| m4-2 | CustomEvent (sincrono, en tiempo real, pero sin tipos) |
| m4-3 | Event Bus tipado (type-safe, singleton, escalable) |
| m4-4 | JWT simulado — access en memoria, refresh en sessionStorage |
| m4-5 | Propagacion de auth via EventBus, route guard con CanActivateFn |
| m4-6 | Ruteo programatico — MFE emite, Shell navega |
| m4-7 | CSP, token expiry, checklist de seguridad |
