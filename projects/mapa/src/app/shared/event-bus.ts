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
    // SEGURIDAD: En produccion, validar la estructura del payload antes de emitir.
    // Ejemplo: verificar que 'status' sea un valor permitido, que 'token' sea string, etc.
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
