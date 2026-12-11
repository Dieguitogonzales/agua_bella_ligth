# Flujo profesional de publicación — Agua Bella Light

- **Fecha:** 2026-12-11
- **Tema:** Verificador estático, exclusiones de Git y reglas de publicación
- **Estado:** Verificado localmente, pendiente de publicación
- **Commit asociado:** Pendiente
- **Publicación:** 0 (infraestructura; no cuenta como publicación supervisada del sitio)

## Objetivo

Establecer un flujo reproducible de verificación y publicación que permita
detectar errores antes de cada push, documentar los límites de autonomía del
agente y garantizar que ningún cambio llegue a producción sin superar las
puertas de calidad.

## Contexto revisado

- El sitio no tiene build ni dependencias: HTML, CSS, JS y SVG estáticos en
  `agua bella/`.
- Vercel despliega automáticamente cada push a `main` y conserva el
  deployment anterior ante un build fallido.
- Las URLs de preview están protegidas por SSO; la verificación de producción
  se hace sobre `https://aguabellaligth.vercel.app`.
- `request_rollback` está disponible en el MCP de Vercel con los parámetros
  `{ projectId, deploymentId, description? }` y existen deployments `READY`
  anteriores identificables con certeza.
- No existían `.gitignore` ni `scripts/`.

## Cambios realizados

- **`.gitignore`**: excluye dependencias, `.vercel/`, entornos, claves,
  temporales de verificación, logs y archivos de sistema/editor. No ignora
  ningún archivo del sitio ni `.ia/`.
- **`scripts/verify-site.mjs`**: verificador estático sin dependencias con
  28 comprobaciones (HTML, CSS, JavaScript, seguridad y configuración).
  Nunca imprime valores que puedan ser credenciales; ante una coincidencia
  informa archivo y línea con el valor ocultado.
- **`AGENTS.md`**: se reescribieron las secciones 2 y 3; se amplió la 5 y se
  añadieron las secciones 8 (procedimiento), 9 (límites de autonomía),
  10 (fallos y rollback) y 11 (entorno y herramientas).
- **`.ia/README.md`**: se añadió este registro al índice.

No se modificó ningún archivo de `agua bella/`.

## Verificaciones ejecutadas

| Puerta | Comprobación | Resultado |
|---|---|---|
| A | `node --check "agua bella/script.js"` | PASS |
| A | `node scripts/verify-site.mjs` | PASS · 28 checks, 0 FAIL |
| A | `git status` solo con archivos previstos | PASS |
| B | Consola y red en 6 anchos | PASS · 0 errores, 0 recursos fallidos |
| B | Año dinámico, WhatsApp, anclas, imágenes | PASS |
| B | Menú móvil (abrir, `aria-expanded`, `Escape`) | PASS en 680/390/360 |
| C | Desbordamiento horizontal | PASS · `scrollWidth` = viewport |
| C | Texto recortado y solapamiento de bloques | PASS · 0 casos |
| C | Imágenes cargadas (`naturalWidth > 0`) | PASS · 6/6 en cada ancho |
| C | Revisión visual de capturas humanas | NO VERIFICADA por el agente |
| — | SHA-256 de los 8 archivos del sitio | PASS · idénticos al baseline |
| — | Detección de defectos del verificador (prueba negativa) | PASS · 8 FAIL esperados, secretos ocultados |

Capturas de Gate C en `.verificacion/publicacion-0/` (excluida de Git).

## Resultado

Pendiente de completar tras el despliegue: commit, deployment ID, hora en
que el estado pasó a `READY` y resultado de Gate D.
