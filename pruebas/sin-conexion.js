/* Prueba la app alojada en un Chrome real con perfil temporal: la abre con red y después sin red.
   Uso: node pruebas/sin-conexion.js [url] */
const { spawn } = require("node:child_process"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const URL_ = process.argv[2] || "https://aleolopezleonardo-cloud.github.io/mi-rutina/";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "rutina-")), espera = ms => new Promise(r => setTimeout(r, ms));
async function sesion(extra, fn) {
  fs.rmSync(path.join(perfil, "DevToolsActivePort"), { force: true });
  const p = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + perfil, "--no-first-run", "--window-size=390,844", ...extra, "about:blank"], { stdio: "ignore" });
  const fin = new Promise(r => p.on("exit", r));
  try {
    let puerto; for (let i = 0; i < 60 && !puerto; i++) { await espera(150); try { puerto = fs.readFileSync(path.join(perfil, "DevToolsActivePort"), "utf8").split("\n")[0]; } catch {} }
    const t = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find(x => x.type === "page");
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let n = 0; const pend = {}; ws.onmessage = m => { m = JSON.parse(m.data); if (pend[m.id]) pend[m.id](m); };
    const cdp = (method, params = {}) => new Promise(r => { pend[++n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
    const js = async e => { const r = (await cdp("Runtime.evaluate", { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception.description); return r.result.value; };
    await cdp("Page.enable"); const nav = await cdp("Page.navigate", { url: URL_ }); await espera(2500);
    const v = await fn(js, cdp, nav.result); await cdp("Browser.close"); await fin; return v;
  } finally { if (p.exitCode === null) p.kill(); }
}
(async () => {
  console.log("con red:", JSON.stringify(await sesion([], async (js, cdp) => [
    await js(`const g=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),12000))]);await new Promise(r=>setTimeout(r,2500));const o={};for(const k of await caches.keys())o[k]=(await(await caches.open(k)).keys()).length;
      document.querySelector('[data-a=propia]').click();document.querySelector('[data-a=empezar]').click();const n=document.querySelector('#p-0-0');n.value='60';n.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('.chk').click();await new Promise(r=>setTimeout(r,500));
      return {activo:!!(g&&g.active),caches:o,sesion:document.querySelector('#cab').textContent}`),
    (await cdp("Page.getInstallabilityErrors")).result])));
  console.log("sin red:", JSON.stringify(await sesion(["--host-resolver-rules=MAP * ~NOTFOUND"], async (js, cdp, nav) => [nav.errorText || "abrió",
    await js(`await document.fonts.ready;let red='hay red';try{await fetch('https://aleolopezleonardo-cloud.github.io/?x')}catch{red='sin red'}
      return {red,titulo:document.title,sesion:document.querySelector('#cab')?.textContent,letra:[...document.fonts].some(f=>f.status==='loaded')}`)])));
  fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
})().catch(e => { console.error(e); process.exit(1); });
