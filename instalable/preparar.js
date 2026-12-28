/* Arma la versión instalable en docs/ a partir de app/ e instalable/. Uso: node instalable/preparar.js */
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const raiz = path.join(__dirname, ".."), sal = path.join(raiz, "docs");
const copiar = ["app/datos.js", "app/motor.js", "app/guardado.js", "app/app.js", "instalable/instalar.js", "instalable/app.webmanifest",
  "instalable/icono-192.png", "instalable/icono-512.png", "instalable/icono-mascara.png", "instalable/icono-apple.png"];
fs.mkdirSync(sal, { recursive: true });
let html = fs.readFileSync(path.join(raiz, "app/index.html"), "utf8");
const cambiar = (a, b) => { if (html.split(a).length !== 2) throw new Error("index.html cambió: no encuentro " + a); html = html.replace(a, () => b); };
html = html.replace(/<meta name="claude:search"[^>]*>\n/, "");
cambiar('<link rel="preconnect" href="https://fonts.googleapis.com">', `<meta name="robots" content="noindex">
<meta name="theme-color" content="#ffc91f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Mi rutina">
<link rel="manifest" href="app.webmanifest">
<link rel="icon" href="icono-192.png">
<link rel="apple-touch-icon" href="icono-apple.png">
<link rel="preconnect" href="https://fonts.googleapis.com">`);
cambiar('<script src="app.js"></script>', '<script src="instalar.js"></script>\n<script src="app.js"></script>');
cambiar('family=Archivo:wdth,wght@62..125,400..800&display=swap">', 'family=Archivo:wdth,wght@62..125,400..800&display=swap" crossorigin>');
const h = crypto.createHash("sha256").update(html);
fs.writeFileSync(path.join(sal, "index.html"), html);
for (const f of copiar) { const b = fs.readFileSync(path.join(raiz, f)); h.update(b); fs.writeFileSync(path.join(sal, path.basename(f)), b); }
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
const version = h.update(sw).digest("hex").slice(0, 10);
fs.writeFileSync(path.join(sal, "sw.js"), sw.replace("__VERSION__", version).replace("__ARCHIVOS__", JSON.stringify(["./", ...copiar.map(f => path.basename(f))])));
fs.writeFileSync(path.join(sal, ".nojekyll"), "");
console.log("docs/ listo, versión", version);
