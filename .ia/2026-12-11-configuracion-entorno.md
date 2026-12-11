# Configuración del entorno de desarrollo — Agua Bella Light

- **Fecha:** 2026-12-11
- **Tema:** Configuración del entorno profesional y reglas permanentes
- **Estado:** Completado, pendiente de revisión y commit
- **Commit asociado:** Pendiente

## Objetivo

Preparar el proyecto como un entorno profesional de desarrollo, definiendo
reglas permanentes para el equipo y para los agentes, y estableciendo un
registro versionado de los prompts de desarrollo.

## Contexto revisado

- El repositorio contiene el sitio estático en la carpeta `agua bella/`
  (`index.html`, `styles.css`, `script.js` y cinco SVG en `assets/images/`).
- El remoto `origin` apunta a
  `https://github.com/Dieguitogonzales/agua_bella_ligth.git`.
- La rama principal es `main`, con seguimiento de `origin/main` y el árbol
  de trabajo limpio antes de estos cambios.
- El proyecto se publica en Vercel en `https://aguabellaligth.vercel.app`,
  con despliegue automático confirmado en el último push a `main`.

## Cambios realizados

- Se creó `AGENTS.md` en la raíz con las instrucciones permanentes del
  proyecto: contexto, flujo de publicación, verificaciones, reglas de
  trabajo y registro de prompts.
- Se creó `.ia/README.md` como índice y guía de convenciones.
- Se creó este archivo como primer registro de prompt.

## Archivos no modificados

- `agua bella/index.html`
- `agua bella/styles.css`
- `agua bella/script.js`
- `agua bella/assets/images/*.svg`
- Configuración de GitHub y de Vercel

## Verificaciones

- [x] Los tres archivos se crearon en las rutas previstas.
- [x] No se modificó ningún archivo HTML, CSS o JavaScript.
- [x] No se eliminaron archivos ni funcionalidades.
- [x] No se ejecutó commit ni push (a la espera de revisión).

## Resultado

Entorno documentado y listo para su revisión. El commit y la publicación en
producción se realizarán únicamente después de la aprobación del usuario.
