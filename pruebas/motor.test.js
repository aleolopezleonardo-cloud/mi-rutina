/* node --test pruebas/motor.test.js */
const { test } = require("node:test"), A = require("node:assert");
const M = require("../app/motor.js"), D = require("../app/datos.js");
const it = (ex, s, min, max) => ({ ex, s, min, max, inc: M.ej(ex).inc });
const ses = (fecha, ex, p, reps, x) => ({ id: fecha + ex, fecha, creada: 0, ...x, items: [{ ...it(ex, 4, 6, 8), sets: reps.map(r => ({ p, r })) }] });
const con = (S, i, hoy, desc) => M.consejo(i, M.historial(S, i.ex), hoy, desc);
const B = it("press-banca", 4, 6, 8);

test("sube cuando cierra el tope en todas las series", () => {
  const c = con([ses("2026-01-05", "press-banca", 60, [8, 8, 8, 8])], B, "2026-01-12");
  A.equal(c.tipo, "sube"); A.equal(c.peso, 62.5); A.deepEqual(c.sets[0], { p: 62.5, r: 6 }); A.equal(c.sets.length, 4);
});
test("no sube si faltan series", () => A.equal(con([ses("2026-01-05", "press-banca", 60, [8, 8, 8])], B, "2026-01-12").tipo, "igual"));
test("mantiene y dice cuánto falta", () => {
  const c = con([ses("2026-01-05", "press-banca", 60, [8, 7, 6, 6])], B, "2026-01-12");
  A.equal(c.tipo, "igual"); A.equal(c.falta, 5); A.deepEqual(c.sets.map(s => s.r), [8, 8, 6, 6]);
});
test("baja tras dos sesiones flojas, no tras una", () => {
  const S = [ses("2026-01-05", "press-banca", 80, [5, 5, 4, 4]), ses("2026-01-12", "press-banca", 80, [5, 4, 4, 4])];
  A.equal(con(S.slice(0, 1), B, "2026-01-12").tipo, "igual");
  const c = con(S, B, "2026-01-19"); A.equal(c.tag, "Bajá"); A.equal(c.peso, 72.5);
});
test("detecta estancamiento", () => {
  const S = ["05", "12", "19", "26"].map(d => ses("2026-01-" + d, "press-banca", 60, [7, 7, 6, 6]));
  A.equal(con(S, B, "2026-02-02").tag, "Estancado");
  S[3].items[0].sets[3].r = 7; A.equal(con(S, B, "2026-02-02").tag, "Mantené");
});
test("vuelve más liviano tras un parate", () => A.equal(con([ses("2026-01-05", "press-banca", 60, [8, 8, 8, 8])], B, "2026-02-05").peso, 55));
test("estima el peso al cambiar de rango", () => {
  const c = con([ses("2026-01-05", "press-banca", 80, [8, 8, 8, 8])], it("press-banca", 5, 3, 5), "2026-01-12");
  A.equal(c.tag, "Peso estimado"); A.ok(c.peso > 80 && c.peso < 92);
});
test("peso corporal suma lastre; la plancha suma segundos", () => {
  A.match(con([ses("2026-01-05", "dominadas", 0, [8, 8, 8, 8])], it("dominadas", 4, 6, 8), "2026-01-12").txt, /\+2,5 kg/);
  A.equal(con([ses("2026-01-05", "plancha", 0, [45, 45, 45])], it("plancha", 3, 30, 45), "2026-01-12").sets[0].r, 50);
});
test("la descarga no cuenta para el consejo", () =>
  A.equal(con([ses("2026-01-05", "press-banca", 60, [8, 8, 8, 8]), ses("2026-01-12", "press-banca", 60, [6, 6], { descarga: true })], B, "2026-01-19").tipo, "sube"));
test("subir de peso con menos reps es progreso", () => {
  const S = [ses("2026-01-05", "press-banca", 60, [8, 8, 8, 8]), ses("2026-01-12", "press-banca", 62.5, [6, 6, 6, 6])];
  const r = M.compararSemana(M.semanas(S), "2026-01-12")[0]; A.equal(r.d, 1); A.equal(r.txt, "+2,5 kg");
  A.equal(M.records(S[1], S).length, 1);
});
test("semana arranca el lunes y cruza el año", () => { A.equal(M.lunes("2026-12-27"), "2026-12-21"); A.equal(M.lunes("2027-01-01"), "2026-12-28"); });
test("discos", () => { A.deepEqual(M.discos(102.5).lado, [25, 15, 1.25]); A.deepEqual(M.discos(20).lado, []); });
test("todas las combinaciones dan rutinas válidas", () => {
  let n = 0, min = 99, max = 0;
  for (const objetivo in D.OBJETIVOS) for (const equipo in D.EQUIPOS) for (const nivel of [1, 2, 3]) for (const tiempo of [45, 60, 75, 90]) for (const dias of [2, 3, 4, 5, 6]) {
    const P = M.propuestas({ objetivo, equipo, nivel, tiempo, dias, fam: "todas" }); A.ok(P.length >= 1);
    for (const p of P) for (const d of p.dias) {
      n++; A.ok(d.items.length >= 4, p.id + d.n + equipo + nivel);
      A.equal(new Set(d.items.map(i => i.ex)).size, d.items.length);
      for (const i of d.items) { const e = M.ej(i.ex); A.ok(M.sirve(e, equipo) && e.niv <= nivel && i.min < i.max); }
      const m = M.minutos(d.items); min = Math.min(min, m); max = Math.max(max, m);
    }
  }
  console.log(n, "días,", min, "a", max, "min");
});

const esf = (S, e) => { S.items[0].sets.forEach(s => s.e = e); return S; };
test("esfuerzo: fácil sube antes, al límite repite una sola vez, sin dato no cambia", () => {
  const f = (p, r, e, d = "05") => esf(ses("2026-01-" + d, "press-banca", p, r), e);
  A.equal(con([f(60, [7, 7, 7, 7], 4)], B, "2026-01-12").peso, 62.5);
  A.equal(con([f(60, [8, 8, 8, 8], 4)], B, "2026-01-12").peso, 65);
  A.equal(con([f(40, [8, 8, 8, 8], 4)], B, "2026-01-12").peso, 42.5);
  A.equal(con([f(60, [8, 8, 8, 8], 2)], B, "2026-01-12").peso, 62.5);
  A.equal(con([f(60, [8, 8, 8, 8], 0)], B, "2026-01-12").tag, "Repetí");
  A.equal(con([f(60, [8, 8, 8, 8], 0), f(60, [8, 8, 8, 8], 0, "12")], B, "2026-01-19").peso, 62.5);
  A.equal(con([f(60, [5, 5, 5, 5], 4)], B, "2026-01-12").tipo, "igual");
  A.equal(M.comparar(f(60, [8, 8], 3).items[0].sets, f(60, [8, 8], 1).items[0].sets, M.ej("press-banca")).txt, "más fácil");
});
test("calentamiento", () => {
  const c = (id, w, prev = []) => { const r = M.calentamiento(M.ej(id), w, prev.map(ex => ({ ex }))); return r && r.map(x => x.p + "x" + x.r).join(" "); };
  A.equal(c("press-banca", 80), "20x10 40x5 55x3 70x1");
  A.equal(c("press-banca", 20), ""); A.equal(c("press-banca", null), "");
  A.equal(c("remo-barra", 60, ["jalon-pecho"]), "30x5 47.5x2");
  A.equal(c("prensa", 100, ["sentadilla"]), null); A.equal(c("curl-z", 30), null); A.equal(c("dominadas", 0), null);
});
test("molestias: el reemplazo nunca carga la zona, repite ejercicio ni pide otro equipo", () => {
  let sin = [];
  for (const equipo in D.EQUIPOS) for (const z in D.ZONAS) { A.ok(D.ZONAS[z].ej.every(id => D.EJERCICIOS.some(e => e.id === id)), z);
    for (const id of D.ZONAS[z].ej) { if (!M.sirve(M.ej(id), equipo)) continue; const mol = { [z]: { desde: "2026-01-01" } }, r = M.reemplazo(id, [{ ex: id }], mol, equipo);
      if (!r) { sin.push(equipo + ":" + z + ":" + id); continue; } A.notEqual(r, id); A.deepEqual(M.carga(r, mol), []); A.ok(M.sirve(M.ej(r), equipo)); } }
  console.log("sin reemplazo:", sin.join(" "));
  A.deepEqual(M.carga("remo-polea", { hombro: { ej: ["remo-polea"] } }), ["hombro"]);
  const S = [ses("2026-01-05", "press-banca", 80, [8, 8, 8, 8])];
  A.equal(M.consejo(B, M.historial(S, "press-banca"), "2026-01-15", false, true).peso, 65);
});
