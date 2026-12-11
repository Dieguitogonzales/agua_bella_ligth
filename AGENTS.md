# AGENTS.md — Agua Bella Light

Instrucciones permanentes para cualquier agente o desarrollador que trabaje
en este repositorio.

## 1. Contexto del proyecto

| Dato | Valor |
|---|---|
| Nombre | Agua Bella Light |
| Repositorio GitHub | Dieguitogonzales/agua_bella_ligth |
| Rama principal | main |
| Hosting | Vercel |
| Dominio de producción | https://aguabellaligth.vercel.app |
| Sitio | Carpeta `agua bella/` (HTML, CSS y JS estáticos) |

## 2. Flujo de publicación

- Todo cambio confirmado se publica con `git push origin main`.
- Vercel despliega automáticamente cada push a `main`; no hay pasos
  manuales de despliegue.
- La publicación autónoma está permitida solo si se superan todas las
  puertas de la sección 3 y el cambio está dentro del alcance autorizado.
- No se solicita autorización para publicar cambios ya verificados.
  Sí se solicita para lo indicado en la sección 7.
- Prohibido `git push --force` y reescribir el historial.
- Prohibido usar `create_deployment` del MCP de Vercel para saltarse Git:
  el origen del despliegue es siempre el repositorio.
- Cada publicación se informa con commit, archivos, checks, deployment ID,
  URL y hora en que el estado pasó a READY.

## 3. Verificación obligatoria antes de publicar

Cada puerta es bloqueante. Una comprobación que no pueda ejecutarse se
informa como **NO VERIFICADA** y equivale a no superar la puerta. Nunca se
marca PASS sin evidencia.

### Gate A — Estática

- [ ] `node --check "agua bella/script.js"`
- [ ] `node scripts/verify-site.mjs` → exit 0 y 0 FAIL
- [ ] `git status` refleja solo los archivos previstos.

### Gate B — Funcional

- [ ] Navegador integrado: 0 errores de consola y 0 recursos fallidos.
- [ ] Año dinámico correcto y enlaces con `https://wa.me/?text=`.
- [ ] Anclas internas navegan a su sección.
- [ ] Todas las imágenes cargan (`naturalWidth > 0`).
- [ ] Menú móvil abre/cierra y `Escape` lo cierra.
- [ ] Sin desbordamiento horizontal.

### Gate C — Responsive

- [ ] Capturas en 1440, 900, 768, 680, 390 y 360 px revisadas:
      sin solapamientos, cortes ni texto fuera de su contenedor.

### Gate D — Producción

- [ ] Vercel: deployment del SHA en `READY`, `target: production`.
- [ ] GitHub: estado `success — Deployment has completed`.
- [ ] `https://aguabellaligth.vercel.app` → 200 con el contenido esperado.
- [ ] Assets (`styles.css`, `script.js`, SVG) → 200.
- [ ] Consola del navegador limpia en producción.

Si cualquier puerta falla, **no se publica**.

## 4. Reglas de trabajo

- **No eliminar funcionalidades existentes sin autorización.**
- Mantener siempre el **diseño responsive**.
- No cambiar el diseño, la estructura ni la funcionalidad sin que se solicite.
- Conservar el stack actual (HTML/CSS/JS sin build) salvo autorización.
- No introducir dependencias, frameworks ni servicios externos sin autorización.
- No incluir credenciales, tokens ni datos sensibles en el repositorio.

## 5. Registro de prompts de desarrollo

- Guardar cada prompt de desarrollo en la carpeta `.ia/` como Markdown.
- Formato de nombre: `.ia/AAAA-MM-DD-tema-breve.md`.
- Cada registro debe incluir: fecha, objetivo, cambios realizados,
  verificaciones ejecutadas, resultado y commit asociado.
- Mantener `.ia/README.md` como índice de los registros.
- El registro se crea antes del commit y se completa con el resultado del
  despliegue. Ambos estados quedan versionados.

## 6. Estructura del sitio

```text
agua bella/
├── index.html      Página única (inicio, nosotros, producto, entregas,
│                   galería, contacto)
├── styles.css      Estilos, variables y responsive
├── script.js       Menú móvil, WhatsApp, año y animaciones
└── assets/images/  5 ilustraciones SVG

scripts/
└── verify-site.mjs  Verificador estático previo a publicar

.gitignore           Exclusiones de dependencias, credenciales y temporales
```

## 7. Cuándo pedir autorización

Se debe pedir autorización para: eliminar funcionalidades, rediseñar secciones,
añadir dependencias, cambiar la configuración de Vercel o GitHub, reescribir
el historial o publicar datos sensibles.

No es necesario pedir autorización para: corregir errores, completar archivos,
mejorar accesibilidad o responsive, y publicar cambios ya verificados.

## 8. Procedimiento de publicación

1. Clasificar el encargo (permitido / requiere autorización).
2. Preflight: `git fetch`, árbol limpio y `main` = `origin/main`.
3. Aplicar el cambio solo en los archivos previstos.
4. Ejecutar Gates A, B y C.
5. Crear el registro `.ia/` y actualizar su índice.
6. Stage selectivo y revisión de `git diff --cached`.
7. Commit: un encargo = un commit, mensaje en español.
8. `git push origin main` y verificar `HEAD` = `origin/main`.
9. Seguir el deployment del SHA hasta READY (máximo 10 minutos).
10. Ejecutar Gate D y entregar el informe.

## 9. Límites de autonomía

| Acción | Autorización |
|---|---|
| Corregir errores, textos, estilos, accesibilidad, responsive | Automática (con gates) |
| Añadir contenido en secciones existentes | Automática (con gates) |
| Rediseñar, eliminar funcionalidades, cambiar estructura | Requiere autorización |
| Añadir dependencias o build | Requiere autorización |
| Cambiar configuración de Vercel o GitHub | Requiere autorización |
| Publicar secretos o credenciales | Prohibido |
| `git push --force` o reescribir historial | Prohibido |

## 10. Fallos y rollback

- Máximo 2 intentos de corrección por publicación.
- Si falla un gate local, se corrige y se repite; no se hace commit.
- Si el build queda en `ERROR`, se lee `list_deployment_events` y se
  corrige en un commit nuevo. Vercel mantiene la versión anterior.
- Si el deployment queda `READY` pero Gate D falla, se ejecuta un rollback
  automático de contención al último deployment `READY` anterior, mediante
  `request_rollback` (solo reasigna el alias de producción).
- El rollback no borra deployments, no borra archivos y no reescribe Git.
- Tras un rollback se detiene la publicación y se informa con evidencia.
- Si no existe un deployment `READY` anterior identificable con certeza,
  no se ejecuta ninguna acción destructiva: se detiene y se informa.

## 11. Entorno y herramientas

- Git CLI, Node.js 22, Chrome 159 y el navegador integrado de OpenCode.
- Vercel MCP en modo lectura; escritura solo para rollback de contención.
- No instalar `gh`, `vercel` CLI ni dependencias sin autorización.
- `npm.ps1` está bloqueado por ExecutionPolicy: usar `npm.cmd` solo si se
  autoriza.
- Las URLs de preview están protegidas por SSO: verificar sobre el alias
  de producción `https://aguabellaligth.vercel.app`.
