/* node --test pruebas/guardado.test.js : la sincronización contra una base simulada */
const { test } = require("node:test"), A = require("node:assert"), fs = require("node:fs"), vm = require("node:vm");
const src = fs.readFileSync(__dirname + "/../app/guardado.js", "utf8");
const espera = ms => new Promise(r => setTimeout(r, ms));
function dispositivo(nube, previo) {
  const ls = { "gym-docs": previo ? JSON.stringify(previo) : null }; let oye;
  const snap = c => ({ docs: Object.keys(nube).map(id => ({ id, data: () => nube[id] })), metadata: { fromCache: c } });
  const col = { doc: id => ({ set: async d => { if (nube.__corte) throw { code: "unavailable" }; nube[id] = d; } }), onSnapshot: f => { oye = f; } };
  Object.defineProperty(nube, "__corte", { enumerable: false, writable: true, value: false });
  const ctx = { setTimeout, clearTimeout, JSON, Date, Math, Object, Promise, Array, Error, localStorage: { getItem: k => ls[k], setItem: (k, v) => ls[k] = v },
    window: { claude: { use: async n => n === "db" ? { collection: () => col } : { id: async () => "u1" } } } };
  vm.createContext(ctx); vm.runInContext(src + ";this.G=Guardado", ctx);
  return { G: ctx.G, avisar: c => oye(snap(!!c)), ls };
}
test("no sube nada hasta que la nube contesta de verdad", async () => {
  const nube = {}, d = dispositivo(nube); d.G.iniciar(() => {}); await espera(10);
  d.G.guardar({ id: "a", tipo: "ses" }); d.avisar(true); await espera(900); A.deepEqual(Object.keys(nube), []);
  d.avisar(false); await espera(50); A.deepEqual(Object.keys(nube), ["a"]); A.equal(d.G.estado(), "nube");
});
test("ante un choque gana lo más nuevo, en los dos sentidos", async () => {
  const nube = { a: { id: "a", tipo: "ses", act: 500, v: "nube" }, b: { id: "b", tipo: "ses", act: 100, v: "nube" } };
  const d = dispositivo(nube, { docs: { a: { id: "a", tipo: "ses", act: 200, v: "local" }, b: { id: "b", tipo: "ses", act: 300, v: "local" } }, sucios: { a: 1, b: 1 } });
  d.G.iniciar(() => {}); await espera(10); d.avisar(); await espera(50);
  A.equal(d.G.ver("a").v, "nube"); A.equal(nube.a.v, "nube"); A.equal(nube.b.v, "local");
});
test("sin señal queda guardado acá y pendiente", async () => {
  const nube = {}, d = dispositivo(nube); d.G.iniciar(() => {}); await espera(10); d.avisar(); nube.__corte = true;
  d.G.guardar({ id: "a", tipo: "ses" }); await espera(900);
  A.equal(d.G.estado(), "espera"); A.ok(JSON.parse(d.ls["gym-docs"]).sucios.a);
  nube.__corte = false; await espera(6200); A.ok(nube.a); A.equal(d.G.estado(), "nube");
});
test("borrar viaja a los otros dispositivos y la copia se recupera", async () => {
  const nube = {}, d = dispositivo(nube); d.G.iniciar(() => {}); await espera(10);
  d.G.guardar({ id: "a", tipo: "ses" }); const copia = d.G.exportar();
  d.G.guardar({ ...d.G.ver("a"), borrado: true }); A.equal(d.G.lista("ses").length, 0);
  A.equal(d.G.importar(copia), 1); A.equal(d.G.lista("ses").length, 1); A.throws(() => d.G.importar('{"x":1}'));
});
