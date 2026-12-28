/* Pegar en la consola SOLO en localhost: simula 7 semanas siguiendo los consejos de la app. */
(function () {
  var M = Motor, G = Guardado, p = M.propia(), L = M.lunes(M.iso(new Date())), S = [], azar = 7;
  var r = function () { azar = (azar * 16807) % 2147483647; return azar / 2147483647; };
  G.lista("ses").forEach(function (s) { G.guardar(Object.assign({}, s, { borrado: true })); });
  G.guardar({ id: "plan-demo", tipo: "plan", n: p.n, objetivo: "hipertrofia", origen: "propia", dias: p.dias });
  G.guardar({ id: "ajustes", tipo: "ajustes", plan: "plan-demo" });
  for (var w = 7; w >= 0; w--) [0, 1, 3, 4].forEach(function (off, d) {
    var f = M.sumar(L, -7 * w + off); if (f > M.iso(new Date()) || (w === 3 && d === 2)) return;
    var s = { id: "demo-" + f, tipo: "ses", fecha: f, creada: +M.fecha(f), nombre: p.dias[d].n, plan: "plan-demo", dia: d, fin: true, nota: "", items: p.dias[d].items.map(function (it) {
      var e = M.ej(it.ex), c = M.consejo(it, M.historial(S, it.ex), f), base = e.u ? 0 : e.barra ? 60 : e.eq === "man" ? 16 : 40;
      return Object.assign({}, it, { sets: c.sets.map(function (x) { return { p: x.p == null ? base : x.p, r: Math.max(1, x.r + (r() < 0.25 ? -1 : r() < 0.6 ? 1 : 0)) }; }) });
    }) };
    S.push(s); G.guardar(s);
  });
  for (var i = 8; i >= 0; i--) G.guardar({ id: "peso-" + M.sumar(L, -7 * i), tipo: "peso", fecha: M.sumar(L, -7 * i), kg: Math.round((90 - (8 - i) * 0.4 + r()) * 10) / 10 });
  return S.length;
})();
