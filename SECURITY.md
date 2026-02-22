# Checklist de Seguridad — Micro Frontends

## 1. Cross-Site Scripting (XSS)
- [ ] Usar Angular template binding (`{{ }}`) — escapa HTML automaticamente
- [ ] Nunca usar `innerHTML` con datos del usuario sin sanitizar
- [ ] Configurar Content Security Policy (CSP) para bloquear scripts inline
- [ ] Validar payloads del EventBus antes de renderizar

## 2. Token Hijacking
- [ ] Access token solo en memoria (BehaviorSubject), nunca en localStorage
- [ ] Refresh token en HttpOnly Cookie (produccion) o sessionStorage (dev)
- [ ] Validar expiracion del token antes de usarlo
- [ ] Limpiar tokens al hacer logout (memoria + storage)

## 3. Cross-Site Request Forgery (CSRF)
- [ ] Usar HttpOnly Cookies con SameSite=Strict para refresh tokens
- [ ] Implementar CSRF tokens en formularios que mutan datos
- [ ] No confiar en localStorage para datos sensibles

## 4. Event Bus Security
- [ ] Validar estructura de payloads recibidos
- [ ] No confiar ciegamente en datos del EventBus para renderizar HTML
- [ ] En produccion: considerar origen de eventos (window.origin)
- [ ] Tipar todos los eventos con MfeEventMap

## 5. Supply Chain
- [ ] Auditar dependencias regularmente (`npm audit`)
- [ ] Fijar versiones exactas en package-lock.json
- [ ] Revisar remoteEntry.json de MFEs — asegurar que vienen de origenes confiables
- [ ] En produccion: Subresource Integrity (SRI) para scripts externos

## 6. Content Security Policy (CSP)
- Desarrollo: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';`
- Produccion: eliminar `unsafe-inline`, usar nonces o hashes
- Ver `projects/shell/src/index.html` para la meta tag CSP

## 7. Comunicacion entre MFEs
- [ ] EventBus singleton compartido — una sola fuente de verdad
- [ ] No exponer tokens via localStorage (usar EventBus en su lugar)
- [ ] Cada MFE valida los datos que recibe antes de actuar
