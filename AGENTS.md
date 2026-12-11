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
- Vercel despliega automáticamente cada push a `main`; no se requieren
  pasos manuales de despliegue.
- **No solicitar autorización para cada publicación**, siempre que los
  permisos del entorno lo permitan. Si el sistema exige aprobación para
  una acción concreta, pedirla solo para esa acción.
- No se permite `git push --force` ni reescribir el historial sin
  autorización explícita.

## 3. Verificación obligatoria antes de publicar

Antes de cada commit o push, comprobar:

- [ ] El HTML carga sin errores y está completo (etiquetas cerradas).
- [ ] No hay errores en la consola del navegador.
- [ ] Todos los enlaces internos (`#secciones`) y recursos
      (`styles.css`, `script.js`, `assets/images/*`) resuelven.
- [ ] El diseño funciona en escritorio, tablet y móvil
      (breakpoints existentes: 900 px, 680 px y 370 px).
- [ ] `git status` refleja solo los archivos previstos.
- [ ] El cambio no rompe el menú móvil, los enlaces de WhatsApp,
      el año dinámico ni las animaciones.

Si alguna verificación falla, **no publicar** hasta corregirla.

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

## 6. Estructura del sitio

```text
agua bella/
├── index.html      Página única (inicio, nosotros, producto, entregas,
│                   galería, contacto)
├── styles.css      Estilos, variables y responsive
├── script.js       Menú móvil, WhatsApp, año y animaciones
└── assets/images/  5 ilustraciones SVG
```

## 7. Cuándo pedir autorización

Se debe pedir autorización para: eliminar funcionalidades, rediseñar secciones,
añadir dependencias, cambiar la configuración de Vercel o GitHub, reescribir
el historial o publicar datos sensibles.

No es necesario pedir autorización para: corregir errores, completar archivos,
mejorar accesibilidad o responsive, y publicar cambios ya verificados.
