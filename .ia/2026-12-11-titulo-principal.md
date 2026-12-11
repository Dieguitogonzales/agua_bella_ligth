# Cambio del título principal — Agua Bella Light

- **Fecha:** 2026-12-11
- **Tema:** Titular del hero
- **Estado:** Verificado localmente, pendiente de publicación
- **Commit asociado:** Pendiente

## Objetivo

Sustituir el titular principal del hero por el texto solicitado:
«Agua pura para una vida mejor».

## Cambio realizado

Archivo: `agua bella/index.html` (única modificación).

Antes:

```html
<h1>Agua para tu día.<br /><span>Frescura para tu hogar.</span></h1>
```

Después:

```html
<h1>Agua pura para<br />
  <span>una vida mejor</span></h1>
```

Se conserva la estructura de dos líneas y el acento de color del `span`, por
lo que no se altera la maquetación ni los estilos. El espacio en blanco tras
el `<br />` garantiza que el texto accesible y copiable sea exactamente
«Agua pura para una vida mejor».

No se modificó ningún otro archivo del sitio.

## Verificaciones ejecutadas

| Puerta | Comprobación | Resultado |
|---|---|---|
| A | `node --check "agua bella/script.js"` | PASS |
| A | `node scripts/verify-site.mjs` | PASS · 28 checks, 0 FAIL |
| B | Consola y red en 6 anchos | PASS · 0 errores |
| B | Imágenes, WhatsApp, año y anclas | PASS |
| B | Menú móvil con `Escape` (680/390/360) | PASS |
| C | `scrollWidth` = viewport en 6 anchos | PASS |
| C | Titular en 2 líneas, sin desbordamiento | PASS |
| C | Texto recortado y solapamientos | PASS · 0 casos |
| C | Revisión visual de capturas | NO VERIFICADA por el agente |

Capturas en `.verificacion/titulo-principal/` (excluida de Git).

## Resultado

Pendiente de completar tras el despliegue: commit, deployment ID, hora de
`READY` y resultado de Gate D.
