export interface MfeEventMap {
  'fleet:filter-change': { status: string };
  'auth:token-change': { token: string | null };
}
