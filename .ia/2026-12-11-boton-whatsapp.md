# Botón flotante de WhatsApp: «Solicitar agua» — Agua Bella Light

- **Fecha:** 2026-12-11
- **Tema:** Texto del botón flotante de WhatsApp
- **Estado:** Verificado localmente, pendiente de publicación
- **Commit asociado:** Pendiente

## Objetivo

Cambiar el texto visible del botón verde flotante de WhatsApp de
«Pedir agua» a «Solicitar agua».

## Cambio realizado

Archivo: `agua bella/index.html` (única modificación).

```diff
-<a class="whatsapp-float" … aria-label="Pedir un bidón de 20 litros por WhatsApp">
+<a class="whatsapp-float" … aria-label="Solicitar un bidón de 20 litros por WhatsApp">
-  <span>Pedir agua</span>
+  <span>Solicitar agua</span>
```

- Se actualiza el texto visible.
- Se alinea el `aria-label` con el nuevo texto para que lectores de pantalla
  anuncien lo mismo que se ve.
- El enlace (`wa.me`), el mensaje precargado, el color verde (`#12a875`) y
  el resto del botón no cambian.

## Verificaciones ejecutadas

| Puerta | Comprobación | Resultado |
|---|---|---|
| A | `node --check "agua bella/script.js"` | PASS |
| A | `node scripts/verify-site.mjs` | PASS · 28 checks, 0 FAIL |
| B | Consola y red en 6 anchos | PASS · 0 errores |
| B | Texto «Solicitar agua» y `aria-label` | PASS en 6 anchos |
| B | Fondo verde `rgb(18, 168, 117)` | PASS |
| B | Botón completo dentro del viewport | PASS · ancho 137–143 px |
| C | Sin desbordamiento, recortes ni solapamientos | PASS |
| C | Revisión visual de capturas | NO VERIFICADA por el agente |

Capturas en `.verificacion/solicitar-agua/` (excluida de Git).

## Resultado

Pendiente de completar tras el despliegue: commit, deployment ID, hora de
`READY` y resultado de Gate D.
