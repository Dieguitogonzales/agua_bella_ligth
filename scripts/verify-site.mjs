#!/usr/bin/env node
/**
 * Verificador estático de Agua Bella Light.
 *
 * Uso:
 *   node scripts/verify-site.mjs [--root "agua bella"] [--json]
 *
 * Códigos de salida:
 *   0 = todas las comprobaciones pasan
 *   1 = una o más comprobaciones fallan
 *   2 = error interno (argumentos o rutas inválidas)
 *
 * Solo usa módulos nativos de Node. No escribe archivos, no ejecuta el JS
 * del sitio y nunca imprime valores que puedan ser credenciales: ante una
 * coincidencia sensible informa únicamente el archivo y la línea.
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(HERE, "..");
const DEFAULT_ROOT = "agua bella";

const VOID_ELEMENTS = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(" ")
);
const OPTIONAL_CLOSE = new Set([
  "p", "li", "dt", "dd", "option", "optgroup",
  "thead", "tbody", "tfoot", "tr", "td", "th",
]);
const BLOCK_OPENERS = new Set([
  "address", "article", "aside", "blockquote", "details", "div", "dl",
  "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3",
  "h4", "h5", "h6", "header", "hr", "main", "nav", "ol", "p", "pre",
  "section", "table", "ul",
]);
const ALLOWED_CONFIG_KEYS = new Set(["$schema", "plugins", "mcp"]);
const ALLOWED_MCP_SERVER_KEYS = new Set([
  "type", "url", "command", "environment", "headers", "disabled", "enabled",
]);

const SECRET_RULES = [
  { label: "clave tipo OpenAI", re: /\bsk-[A-Za-z0-9_-]{20,}\b/g },
  { label: "token de GitHub", re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g },
  { label: "token de Slack", re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { label: "clave de Google", re: /\bAIza[0-9A-Za-z_-]{30,}\b/g },
  { label: "clave de AWS", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { label: "clave privada", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { label: "JWT", re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { label: "asignación de secreto", re: /\b(?:password|passwd|secret|api[_-]?key|access[_-]?token)\s*[:=]\s*["'][^"'\s]{6,}["']/gi },
];

const results = [];

function add(status, id, message) {
  results.push({ id, status, message });
}

function pass(id, message) {
  add("PASS", id, message);
}

function fail(id, message) {
  add("FAIL", id, message);
}

function lineOf(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text[i] === "\n") line += 1;
  }
  return line;
}

function readText(filePath) {
  return readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
}

function rel(filePath) {
  return path.relative(PROJECT_ROOT, filePath).replace(/\\/g, "/");
}

function attrValue(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const match = tag.match(re);
  return match ? (match[1] ?? match[2]) : null;
}

function parseArgs(argv) {
  const options = { root: DEFAULT_ROOT, json: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      options.json = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--root") {
      const value = argv[i + 1];
      if (!value) throw new Error("Falta el valor de --root");
      options.root = value;
      i += 1;
    } else if (arg.startsWith("--root=")) {
      options.root = arg.slice("--root=".length);
    } else {
      throw new Error(`Argumento no reconocido: ${arg}`);
    }
  }
  return options;
}

function printHelp() {
  console.log("Verificador estático de Agua Bella Light");
  console.log("");
  console.log("Uso: node scripts/verify-site.mjs [--root <carpeta>] [--json]");
  console.log("");
  console.log(`  --root    Carpeta del sitio (por defecto: "${DEFAULT_ROOT}")`);
  console.log("  --json    Salida legible por máquina");
  console.log("  --help    Muestra esta ayuda");
}

function checkHtml(htmlPath) {
  if (!existsSync(htmlPath)) {
    fail("H01", `No existe ${rel(htmlPath)}`);
    return;
  }

  const html = readText(htmlPath);
  if (html.trim().length === 0) {
    fail("H01", `${rel(htmlPath)} está vacío`);
    return;
  }
  pass("H01", `${rel(htmlPath)} (${Buffer.byteLength(html, "utf8")} bytes)`);

  // H02 — etiquetas balanceadas (ignora comentarios, doctype y contenido de script/style)
  const masked = html
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, "$1$2")
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, "$1$2");
  const tagPattern =
    /<!--[\s\S]*?-->|<![^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^"'<>])*)>/g;
  const stack = [];
  let openCount = 0;
  let balanceError = null;
  let match;
  while ((match = tagPattern.exec(masked)) !== null) {
    const closingName = match[1];
    const openingName = match[2];
    if (closingName) {
      const name = closingName.toLowerCase();
      const top = stack[stack.length - 1];
      if (!top) {
        balanceError = `cierre sin apertura: </${name}> (línea ${lineOf(masked, match.index)})`;
        break;
      }
      if (top.name !== name) {
        let closed = false;
        while (stack.length > 0 && OPTIONAL_CLOSE.has(stack[stack.length - 1].name) && stack[stack.length - 1].name !== name) {
          stack.pop();
          closed = true;
        }
        if (closed && stack[stack.length - 1]?.name === name) {
          stack.pop();
          continue;
        }
        balanceError = `se esperaba </${top.name}> y se encontró </${name}> (línea ${lineOf(masked, match.index)})`;
        break;
      }
      stack.pop();
    } else if (openingName) {
      const name = openingName.toLowerCase();
      const attributes = match[3] ?? "";
      const selfClosing = attributes.trimEnd().endsWith("/");
      if (BLOCK_OPENERS.has(name)) {
        while (stack.length > 0 && stack[stack.length - 1].name === "p") stack.pop();
      }
      if (!selfClosing && !VOID_ELEMENTS.has(name)) {
        stack.push({ name });
      }
      openCount += 1;
    }
  }
  if (balanceError) {
    fail("H02", balanceError);
  } else if (stack.length > 0) {
    fail("H02", `quedan abiertas: ${stack.map((t) => `<${t.name}>`).join(", ")}`);
  } else {
    pass("H02", `etiquetas balanceadas (${openCount} aperturas)`);
  }

  // H03 — un solo <h1>
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count === 1) pass("H03", "un solo <h1>");
  else fail("H03", `se encontraron ${h1Count} etiquetas <h1>`);

  // H04 — lang y viewport
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] ?? "";
  const lang = attrValue(htmlTag, "lang");
  const viewport = html.match(/<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i)?.[0] ?? "";
  if (lang && lang.toLowerCase().startsWith("es")) pass("H04a", `lang="${lang}"`);
  else fail("H04a", "falta lang=\"es\" en <html>");
  if (viewport && /width\s*=\s*device-width/i.test(viewport)) pass("H04b", "meta viewport presente");
  else fail("H04b", "falta meta viewport con width=device-width");

  // H05 — title
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
  if (title) pass("H05", `title="${title}"`);
  else fail("H05", "<title> vacío o ausente");

  // H06 — IDs únicos
  const idMatches = [...html.matchAll(/\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)];
  const ids = idMatches.map((m) => m[1] ?? m[2]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicates.length === 0) pass("H06", `${ids.length} IDs únicos`);
  else fail("H06", `IDs duplicados: ${duplicates.join(", ")}`);

  // H07 — anclas internas
  const internalAnchors = [...html.matchAll(/\bhref\s*=\s*(?:"(#[^"]+)"|'(#[^']+)')/gi)]
    .map((m) => (m[1] ?? m[2]).slice(1));
  const brokenAnchors = [...new Set(internalAnchors.filter((target) => !ids.includes(target)))];
  if (brokenAnchors.length === 0) pass("H07", `${internalAnchors.length} anclas resueltas`);
  else fail("H07", `anclas sin destino: ${brokenAnchors.join(", ")}`);

  // H08 — recursos locales
  const refMatches = [...html.matchAll(/\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)]
    .map((m) => ({ value: m[1] ?? m[2], index: m.index }));
  const missingRefs = [];
  for (const ref of refMatches) {
    const value = ref.value.trim();
    if (!value || value.startsWith("#") || value.startsWith("//")) continue;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) continue;
    let clean = value.split("?")[0].split("#")[0];
    try {
      clean = decodeURIComponent(clean);
    } catch {
      /* se valida con el valor original */
    }
    const target = path.resolve(path.dirname(htmlPath), clean);
    if (!existsSync(target) || !statSync(target).isFile()) {
      missingRefs.push(`${value} (línea ${lineOf(html, ref.index)})`);
    }
  }
  if (missingRefs.length === 0) pass("H08", "todos los recursos locales existen");
  else fail("H08", `recursos ausentes: ${missingRefs.join(", ")}`);

  // H09 — alt en imágenes
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const imagesWithoutAlt = images.filter((tag) => attrValue(tag, "alt") === null);
  if (imagesWithoutAlt.length === 0) pass("H09", `${images.length} imágenes con alt`);
  else fail("H09", `${imagesWithoutAlt.length} imágenes sin atributo alt`);

  // H10 — target=_blank con noopener
  const blankLinks = [...html.matchAll(/<a\b[^>]*>/gi)]
    .map((m) => m[0])
    .filter((tag) => /target\s*=\s*["']_blank["']/i.test(tag));
  const unsafeLinks = blankLinks.filter((tag) => !/noopener/i.test(attrValue(tag, "rel") ?? ""));
  if (unsafeLinks.length === 0) pass("H10", `${blankLinks.length} enlaces _blank seguros`);
  else fail("H10", `${unsafeLinks.length} enlaces target="_blank" sin noopener`);

  // H11 — sin http://
  if (!/\b(?:src|href)\s*=\s*["']http:\/\//i.test(html)) pass("H11", "sin recursos http://");
  else fail("H11", "hay recursos servidos por http://");

  // H12 — CSS y JS referenciados correctamente
  const cssLinkCount = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((m) => m[0])
    .filter((tag) => /rel\s*=\s*["']stylesheet["']/i.test(tag) && attrValue(tag, "href") === "styles.css")
    .length;
  const scriptTags = [...html.matchAll(/<script\b[^>]*>/gi)]
    .map((m) => m[0])
    .filter((tag) => attrValue(tag, "src") === "script.js");
  if (cssLinkCount === 1) pass("H12a", "styles.css referenciado una vez");
  else fail("H12a", `styles.css referenciado ${cssLinkCount} veces`);
  if (scriptTags.length === 1 && /\bdefer\b/i.test(scriptTags[0])) pass("H12b", "script.js con defer");
  else fail("H12b", "script.js ausente, duplicado o sin defer");

  // H13 — aria-controls / aria-labelledby
  const ariaRefs = [...html.matchAll(/\baria-(?:controls|labelledby)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)]
    .flatMap((m) => (m[1] ?? m[2]).split(/\s+/).filter(Boolean));
  const brokenAria = [...new Set(ariaRefs.filter((target) => !ids.includes(target)))];
  if (brokenAria.length === 0) pass("H13", `${ariaRefs.length} referencias ARIA resueltas`);
  else fail("H13", `referencias ARIA sin destino: ${brokenAria.join(", ")}`);

  // H14 — sin href vacío
  const emptyHref = [...html.matchAll(/\bhref\s*=\s*(?:""|'')/gi)];
  if (emptyHref.length === 0) pass("H14", "sin href vacío");
  else fail("H14", `${emptyHref.length} href vacíos`);
}

function checkCss(cssPath) {
  if (!existsSync(cssPath)) {
    fail("C01", `No existe ${rel(cssPath)}`);
    return;
  }

  const css = readText(cssPath);
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const open = (clean.match(/\{/g) || []).length;
  const close = (clean.match(/\}/g) || []).length;
  const unclosedComments = (css.match(/\/\*/g) || []).length !== (css.match(/\*\//g) || []).length;
  if (open === close && !unclosedComments) pass("C01", `llaves y comentarios balanceados (${open} bloques)`);
  else fail("C01", `llaves ${open}/${close}${unclosedComments ? " y comentarios sin cerrar" : ""}`);

  const defined = new Set([...clean.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const used = new Set([...clean.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
  const missing = [...used].filter((name) => !defined.has(name));
  if (missing.length === 0) pass("C02", `${defined.size} variables definidas y ${used.size} en uso`);
  else fail("C02", `variables sin definir: ${missing.join(", ")}`);

  const breakpoints = [900, 680, 370].filter((width) =>
    new RegExp(`@media[^{]*max-width:\\s*${width}px`).test(clean)
  );
  if (breakpoints.length === 3) pass("C03", "breakpoints 900 / 680 / 370 presentes");
  else fail("C03", `faltan breakpoints: ${[900, 680, 370].filter((w) => !breakpoints.includes(w)).join(", ")} px`);

  if (/@media[^{]*prefers-reduced-motion:\s*reduce/.test(clean)) pass("C04", "prefers-reduced-motion presente");
  else fail("C04", "falta prefers-reduced-motion: reduce");

  if (!/@import\s+(?:url\()?\s*["']?https?:/i.test(clean)) pass("C05", "sin @import remoto");
  else fail("C05", "hay @import remoto");
}

function checkJs(jsPath) {
  if (!existsSync(jsPath)) {
    fail("J01", `No existe ${rel(jsPath)}`);
    return;
  }

  const js = readText(jsPath);
  try {
    execFileSync(process.execPath, ["--check", jsPath], { stdio: "pipe" });
    pass("J01", "sintaxis válida");
  } catch {
    fail("J01", "sintaxis inválida (detalle oculto)");
  }

  const tokens = [
    [".menu-toggle", "selector del menú"],
    ["#primary-navigation", "navegación principal"],
    ["aria-expanded", "estado accesible del menú"],
    ["[data-whatsapp]", "enlaces de WhatsApp"],
    ["#current-year", "año dinámico"],
    ["IntersectionObserver", "animaciones con fallback"],
    ["Escape", "cierre del menú con Escape"],
  ];
  const missing = tokens.filter(([token]) => !js.includes(token)).map(([, label]) => label);
  if (missing.length === 0) pass("J02", "comportamientos requeridos presentes");
  else fail("J02", `faltan: ${missing.join(", ")}`);

  if (/console\.(?:log|debug)\s*\(/.test(js)) fail("J03", "hay console.log o console.debug");
  else if (/\bdebugger\b/.test(js)) fail("J03", "hay sentencia debugger");
  else pass("J03", "sin console.log ni debugger");

  if (/["']use strict["']/.test(js)) pass("J04", "modo estricto activo");
  else fail("J04", "falta \"use strict\"");
}

function checkSecrets(textFiles) {
  let findings = 0;
  for (const [filePath, content] of textFiles) {
    for (const rule of SECRET_RULES) {
      rule.re.lastIndex = 0;
      let match;
      while ((match = rule.re.exec(content)) !== null) {
        findings += 1;
        fail("S01", `${rule.label} en ${rel(filePath)} línea ${lineOf(content, match.index)} (valor ocultado)`);
        if (match[0].length === 0) rule.re.lastIndex += 1;
      }
    }
  }
  if (findings === 0) pass("S01", "sin patrones de credenciales");

  let tracked = [];
  try {
    const output = execFileSync("git", ["-C", PROJECT_ROOT, "ls-files", "-z"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    tracked = output.split("\0").filter(Boolean);
  } catch {
    fail("S02", "no se pudo listar los archivos rastreados con Git");
    return;
  }

  const sensitive = tracked.filter((entry) => {
    const base = path.basename(entry);
    if (base === ".env") return true;
    if (base.startsWith(".env.") && base !== ".env.example") return true;
    if (/\.(pem|key)$/i.test(base)) return true;
    if (/^id_(rsa|ed25519)/.test(base)) return true;
    return /(^|\/)\.vercel\//.test(entry);
  });
  if (sensitive.length === 0) pass("S02", "sin archivos sensibles rastreados");
  else fail("S02", `archivos sensibles rastreados: ${sensitive.join(", ")}`);
}

function checkConfig(configPath) {
  if (!existsSync(configPath)) {
    fail("S03", "No existe opencode.json");
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(readText(configPath));
  } catch {
    fail("S03", "opencode.json no es JSON válido");
    return;
  }
  const extraTop = Object.keys(parsed).filter((key) => !ALLOWED_CONFIG_KEYS.has(key));
  if (extraTop.length > 0) {
    fail("S03", `claves no permitidas en opencode.json: ${extraTop.join(", ")}`);
    return;
  }
  const servers = parsed.mcp?.servers ?? {};
  const extraServerKeys = [];
  for (const [name, server] of Object.entries(servers)) {
    if (!server || typeof server !== "object") continue;
    for (const key of Object.keys(server)) {
      if (!ALLOWED_MCP_SERVER_KEYS.has(key)) extraServerKeys.push(`${name}.${key}`);
    }
  }
  if (extraServerKeys.length === 0) pass("S03", `opencode.json con ${Object.keys(servers).length} servidor(es) MCP`);
  else fail("S03", `claves no permitidas en servidores MCP: ${extraServerKeys.join(", ")}`);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return 0;
  }

  const siteRoot = path.resolve(PROJECT_ROOT, options.root);
  if (!existsSync(siteRoot) || !statSync(siteRoot).isDirectory()) {
    console.error(`Error: no existe la carpeta del sitio: ${siteRoot}`);
    return 2;
  }

  const htmlPath = path.join(siteRoot, "index.html");
  const cssPath = path.join(siteRoot, "styles.css");
  const jsPath = path.join(siteRoot, "script.js");
  const configPath = path.join(PROJECT_ROOT, "opencode.json");

  checkHtml(htmlPath);
  checkCss(cssPath);
  checkJs(jsPath);

  const textFiles = [];
  for (const filePath of [htmlPath, cssPath, jsPath, configPath]) {
    if (existsSync(filePath)) textFiles.push([filePath, readText(filePath)]);
  }
  checkSecrets(textFiles);
  checkConfig(configPath);

  const failures = results.filter((result) => result.status === "FAIL").length;
  const passes = results.filter((result) => result.status === "PASS").length;
  const ok = failures === 0;

  if (options.json) {
    console.log(JSON.stringify({ ok, root: siteRoot, summary: { pass: passes, fail: failures }, checks: results }, null, 2));
  } else {
    console.log("Agua Bella Light — verificación estática");
    console.log(`Raíz: ${siteRoot}`);
    console.log("");
    for (const result of results) {
      console.log(`  ${result.status.padEnd(4)}  ${result.id.padEnd(5)}  ${result.message}`);
    }
    console.log("");
    console.log(`RESULTADO: ${passes} PASS · ${failures} FAIL`);
  }

  return ok ? 0 : 1;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`Error interno: ${error instanceof Error ? error.message : "desconocido"}`);
  process.exitCode = 2;
}
