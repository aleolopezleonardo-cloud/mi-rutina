/* Lógica sin pantalla: armar rutinas, decidir la carga de hoy y comparar semanas. */
(function (raiz) {
"use strict";
var D = typeof module !== "undefined" ? require("./datos.js") : raiz.Datos;
var POR_ID = {};
D.EJERCICIOS.forEach(function (e) { POR_ID[e.id] = e; });
var propios = {};

function ej(id) {
  return POR_ID[id] || propios[id] || { id:id, n:"Ejercicio borrado", g:"abdomen", pat:"", eq:"gym", inc:2.5, sec:[], co:"", er:"", niv:1 };
}
function fijarPropios(lista) { propios = {}; lista.forEach(function (e) { propios[e.id] = e; }); }
function todos() { return D.EJERCICIOS.concat(Object.keys(propios).map(function (k) { return propios[k]; })); }

/* ---------- fechas (siempre locales) ---------- */
function pad(n) { return n < 10 ? "0" + n : "" + n; }
function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function fecha(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function sumar(s, dias) { var d = fecha(s); d.setDate(d.getDate() + dias); return iso(d); }
function lunes(s) { return sumar(s, -((fecha(s).getDay() + 6) % 7)); }
function entre(a, b) { return Math.round((fecha(b) - fecha(a)) / 86400000); }

/* ---------- armar rutinas ---------- */
var ALTERNATIVA = { apertura:"press-h", lateral:"press-v", posterior:"tir-h", extension:"uni", fondo:"press-h",
  "press-inc":"press-h", rodilla2:"uni", abductor:"gluteo", uni:"rodilla", femoral:"bisagra", "press-v":"lateral" };

function sirve(e, equipo) { return equipo === "gym" || e.eq === "cor" || (equipo === "man" && e.eq === "man"); }

function elegir(pat, rol, op, usados, hoy) {
  var mejor = null, puntos = Infinity;
  D.EJERCICIOS.filter(function (e) { return e.pat === pat; }).forEach(function (e, i) {
    if (!sirve(e, op.equipo) || e.niv > op.nivel || hoy[e.id]) return;
    var p = i + (usados[e.id] || 0) * 6;
    if (op.equipo !== "cor" && e.eq === "cor" && !e.inc && pat !== "core") p += 5;
    if (rol === "P" && e.id === "pullover") p += 6;
    if (p < puntos) { puntos = p; mejor = e; }
  });
  return mejor;
}

function receta(e, rol, op) {
  var b = D.OBJETIVOS[op.objetivo][rol].slice();
  if (rol === "P") b[0] += op.nivel === 1 ? -1 : op.nivel === 3 ? 1 : 0;
  if (rol === "I" && op.nivel === 1) b[0] = Math.max(2, b[0] - 1);
  if (e.u === "seg") { b[1] = 30; b[2] = 45; b[3] = ""; b[4] = 45; }
  else if (!e.inc) { b[1] = rol === "I" ? 12 : 8; b[2] = rol === "I" ? 20 : 15; }
  return { ex:e.id, s:b[0], min:b[1], max:b[2], rir:b[3], desc:b[4], inc:e.inc };
}

/* 40 s por serie más el descanso, y 90 s para cambiar de ejercicio */
function minutos(items) {
  return Math.round(items.reduce(function (t, x) { return t + x.s * (40 + x.desc) + 90; }, 0) / 60);
}

function armarDia(clave, op, usados) {
  var d = D.DIAS[clave], hoy = {}, items = [];
  d.slots.forEach(function (sl) {
    var e = elegir(sl.pat, sl.rol, op, usados, hoy);
    if (!e && ALTERNATIVA[sl.pat]) e = elegir(ALTERNATIVA[sl.pat], sl.rol, op, usados, hoy);
    if (!e) return;
    hoy[e.id] = 1;
    items.push(receta(e, sl.rol, op));
  });
  while (items.length > 4 && minutos(items) > op.tiempo + 3) items.pop();
  items.forEach(function (x) { usados[x.ex] = (usados[x.ex] || 0) + 1; });
  return { n:d.n, items:items };
}

function armar(div, op) {
  var usados = {};
  var dias = div.dias.map(function (k) { return armarDia(k, op, usados); });
  return { id:div.id, n:div.n, fam:div.fam, por:div.por, rec:!!div.rec, objetivo:op.objetivo, op:op, dias:dias };
}

function propuestas(op) {
  return D.DIVISIONES.filter(function (d) { return d.dias.length === op.dias && (op.fam === "todas" || d.fam === op.fam); })
    .sort(function (a, b) { return (b.rec || 0) - (a.rec || 0); })
    .map(function (d) { return armar(d, op); })
    /* sin equipo no alcanzan los ejercicios para algunos sectores: esas no se ofrecen */
    .filter(function (p) { return p.dias.every(function (d) { return d.items.length >= 4; }); });
}

function propia() {
  return { id:"propia", n:D.PROPIA.n, fam:D.PROPIA.fam, por:D.PROPIA.por, objetivo:"hipertrofia", dias:D.PROPIA.dias.map(function (d) {
    return { n:d[0], items:d[1].map(function (x) { return { ex:x[0], s:x[1], min:x[2], max:x[3], rir:x[4], desc:x[5], inc:ej(x[0]).inc }; }) };
  }) };
}

/* El músculo principal suma 1 por serie y los secundarios media. */
function seriesPorGrupo(items) {
  var r = {};
  items.forEach(function (x) {
    var e = ej(x.ex), n = x.s;
    r[e.g] = (r[e.g] || 0) + n;
    (e.sec || []).forEach(function (g) { r[g] = (r[g] || 0) + n / 2; });
  });
  return r;
}

/* ---------- historial ---------- */
/* Una serie cuenta si tiene repeticiones y, en los ejercicios con carga, también el peso. */
function hechas(sets, e) { return (sets || []).filter(function (s) { return s && s.r > 0 && (!e || e.u || s.p > 0); }); }
function peso(s) { return s.p || 0; }

/* Devuelve lo hecho de un ejercicio, de lo más nuevo a lo más viejo. */
function historial(sesiones, exId, op) {
  op = op || {};
  var out = [];
  sesiones.forEach(function (s) {
    if (s.id === op.sin || (op.antes && s.fecha > op.antes) || (s.descarga && !op.conDescarga)) return;
    s.items.forEach(function (it) {
      if (it.ex !== exId) return;
      var h = hechas(it.sets, ej(exId));
      if (h.length) out.push({ fecha:s.fecha, creada:s.creada || 0, ses:s.id, min:it.min, max:it.max, sets:h });
    });
  });
  return out.sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.creada - a.creada; });
}

/* El peso con el que se hicieron más series; si empatan, el más alto. */
function pesoTrabajo(sets) {
  var c = {}, m = 0, n = 0;
  sets.forEach(function (s) { var p = peso(s); c[p] = (c[p] || 0) + 1; });
  Object.keys(c).forEach(function (k) { if (c[k] > n || (c[k] === n && +k > m)) { n = c[k]; m = +k; } });
  return m;
}
function pesoMax(sets) { return Math.max.apply(null, sets.map(peso)); }
function sumaReps(sets) { return sets.reduce(function (t, s) { return t + s.r; }, 0); }
function rm(s) { return peso(s) * (1 + Math.min(s.r, 15) / 30); }
function mejorRM(sets) { return Math.max.apply(null, sets.map(rm)); }
function kilos(sets) { return sets.reduce(function (t, s) { return t + peso(s) * s.r; }, 0); }

function redondear(p, paso) { return Math.round(Math.round(p / paso) * paso * 100) / 100; }
function num(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
function kg(p, e) { return e.u === "lastre" ? (p ? "+" + num(p) + " kg" : "peso corporal") : num(p) + " kg"; }

/* ---------- cuánto hacer hoy ---------- */
function repetir(n, f) { var a = []; for (var i = 0; i < n; i++) a.push(f(i)); return a; }

/* `e` en una serie: cuántas repeticiones más podía hacer (4 = cuatro o más). Solo vale si se anotó en al menos la mitad. */
function esfuerzo(sets) {
  var c = sets.filter(function (s) { return s.e != null; });
  return c.length && c.length >= sets.length / 2 ? c.reduce(function (t, s) { return t + s.e; }, 0) / c.length : null;
}

/* `vuelta`: el ejercicio se evitó por una molestia que ya pasó. */
function consejo(it, hist, hoy, descarga, vuelta) {
  var e = ej(it.ex), seg = e.u === "seg", un = seg ? "segundos" : "repeticiones";
  if (!hist.length) {
    return { tipo:"nuevo", tag:"Primera vez", peso:null, sets:repetir(it.s, function () { return { p:null, r:it.min }; }),
      txt: seg ? "Aguantá " + it.min + " segundos con buena técnica." :
        !it.inc ? "Hacé " + it.min + " o más por serie y dejá 2 en reserva." :
        "Buscá un peso con el que llegues a " + it.min + " y te sobren 2 o 3. Ese es tu punto de partida." };
  }
  var u = hist[0], sets = u.sets, W = pesoTrabajo(sets), paso = e.barra ? 2.5 : (it.inc || 2.5), dias = entre(u.fecha, hoy);
  var previa = function (i) { return sets[Math.min(i, sets.length - 1)]; };
  var con = function (tipo, tag, p, r, txt) {
    return { tipo:tipo, tag:tag, peso:p, txt:txt, sets:repetir(it.s, function () { return { p:p, r:r }; }) };
  };
  var bajar = function (f) { return Math.max(e.barra ? 20 : 0, Math.min(redondear(W * f, paso), Math.max(0, W - paso))); };

  if (descarga) return con("baja", "Descarga", W, it.min, "Semana liviana: mismo peso, la mitad de las series y lejos del fallo.");

  if (vuelta && W > 0) {
    var vu = bajar(0.8);
    return con("baja", "Volvé de a poco", vu, it.min, "Lo habías dejado por una molestia. Probá con " + kg(vu, e) + " en vez de " + kg(W, e) + " y, si no duele, seguí subiendo.");
  }
  if (dias >= 21 && W > 0) {
    var v = bajar(0.9);
    return con("baja", "Volvé de a poco", v, it.min, "Hace " + Math.floor(dias / 7) + " semanas que no lo hacés. Arrancá con " + kg(v, e) + " en vez de " + kg(W, e) + ".");
  }

  var prom = sumaReps(sets) / sets.length;
  if (W > 0 && !e.u && (u.max < it.min || u.min > it.max || prom > it.max + 3)) {
    var n = Math.max(e.barra ? 20 : paso, redondear(mejorRM(sets) / (1 + (it.max + 2) / 30), paso));
    return con("nuevo", "Peso estimado", n, it.min, "Venías haciendo " + Math.round(prom) + " por serie con " + kg(W, e) + ". Para " + it.min + " a " + it.max + ", probá con " + kg(n, e) + ".");
  }

  var esTope = function (x) { return x.length >= it.s && x.every(function (s) { return s.r >= it.max; }); };
  var tope = esTope(sets), esf = seg ? null : esfuerzo(sets), rir = String(it.rir || "2").match(/\d+/g) || [2], facil = esf != null && esf >= +rir[rir.length - 1] + 2;
  var sobraban = esf == null ? "" : esf >= 4 ? "4 o más" : num(Math.round(esf * 2) / 2);
  if (tope && it.inc && esf != null && esf < 0.5 && +rir[0] >= 1 && !(hist[1] && pesoTrabajo(hist[1].sets) === W && esTope(hist[1].sets))) {
    return { tipo:"igual", tag:"Repetí", peso:W, falta:0, sets:repetir(it.s, function (i) { return { p:peso(previa(i)), r:it.max }; }),
      txt:"Llegaste al tope, pero al límite. Repetí " + kg(W, e) + " una vez más y después pasás a " + kg(W + it.inc, e) + "." };
  }
  if (it.inc && !e.u && W > 0 && facil && sets.length >= it.s && sets.every(function (s) { return s.r >= it.min; })) {
    var salto = tope && it.inc * 2 <= W * 0.1 ? it.inc * 2 : it.inc;
    return { tipo:"sube", tag:"Subí", peso:W + salto, sets:repetir(it.s, function (i) { return { p:peso(previa(i)) + salto, r:it.min }; }),
      txt:"Te sobraban " + sobraban + " repeticiones por serie con " + kg(W, e) + ". Hoy van " + kg(W + salto, e) + " y arrancás en " + it.min + "." };
  }
  if (tope) {
    if (seg || !it.inc) {
      var mas = seg ? 5 : 1;
      return { tipo:"sube", tag:"Subí", peso:W, sets:repetir(it.s, function (i) { return { p:peso(previa(i)), r:previa(i).r + mas }; }),
        txt:"Llegaste al tope en todas las series. Sumá " + (seg ? "5 segundos" : "1 repetición") + " por serie o hacelo más difícil." };
    }
    return { tipo:"sube", tag:"Subí", peso:W + it.inc, sets:repetir(it.s, function (i) { return { p:peso(previa(i)) + it.inc, r:it.min }; }),
      txt:"Cerraste " + it.s + " × " + it.max + (W ? " con " + kg(W, e) : " a peso corporal") + ". Hoy van " + kg(W + it.inc, e) + " y volvés a " + it.min + " repeticiones." };
  }

  var flojo = function (h) { return pesoTrabajo(h.sets) === W && h.sets.filter(function (s) { return s.r < it.min; }).length > h.sets.length / 2; };
  if (W > 0 && hist.length > 1 && flojo(hist[0]) && flojo(hist[1])) {
    var b = bajar(0.9);
    return con("baja", "Bajá", b, it.max, "Dos veces seguidas sin llegar a " + it.min + " con " + kg(W, e) + ". Bajá a " + kg(b, e) + " y hacelas completas.");
  }

  var mismas = [];
  for (var i = 0; i < hist.length && pesoTrabajo(hist[i].sets) === W; i++) mismas.push(sumaReps(hist[i].sets));
  if (W > 0 && mismas.length >= 4 && Math.max(mismas[0], mismas[1], mismas[2]) <= mismas[3]) {
    var c = bajar(0.9);
    return con("baja", "Estancado", c, it.max, "Tres veces sin sumar repeticiones con " + kg(W, e) + ". Bajá a " + kg(c, e) + ", llegá al tope y volvé a subir.");
  }

  var falta = 0, sume = false;
  var obj = repetir(it.s, function (i) {
    var s = i < sets.length ? sets[i] : null, r = s ? s.r : it.min;
    falta += Math.max(0, it.max - (s ? s.r : 0));
    if (r < it.min) r = it.min;
    else if (s && !sume && r < it.max) { r = Math.min(it.max, r + (seg ? 5 : 1)); sume = true; }
    return { p:peso(previa(i)), r:r };
  });
  var meta = seg ? "" : it.inc ? " para pasar a " + kg(W + it.inc, e) : " para llegar al tope";
  return { tipo:"igual", tag:"Mantené", peso:W, falta:falta, sets:obj,
    txt:(seg ? "Sumá al menos 5 segundos." : (W ? "Seguí con " + kg(W, e) : "Seguí a peso corporal") + " y sumá al menos 1 repetición.") +
      " Te " + (falta === 1 ? "falta 1 " + (seg ? "segundo" : "repetición") : "faltan " + falta + " " + un) + " en total" + meta + "." };
}

/* ---------- comparar ---------- */
/* a: ahora, b: antes. Primero manda el peso; con el mismo peso, mandan las repeticiones. */
function comparar(a, b, e) {
  var pa = pesoTrabajo(a), pb = pesoTrabajo(b), u = e.u === "seg" ? " s" : " rep";
  if (pa !== pb) {
    var sube = pa > pb || mejorRM(a) > mejorRM(b) * 1.01;
    return { d:sube ? 1 : -1, txt:(pa > pb ? "+" : "−") + num(Math.abs(pa - pb)) + " kg" };
  }
  var n = Math.min(a.length, b.length), dif = sumaReps(a.slice(0, n)) - sumaReps(b.slice(0, n));
  if (!dif && a.length !== b.length) {
    var x = a.length - b.length;
    return { d:x > 0 ? 1 : -1, txt:(x > 0 ? "+" : "−") + Math.abs(x) + (Math.abs(x) === 1 ? " serie" : " series") };
  }
  var ea = esfuerzo(a), eb = esfuerzo(b);
  if (!dif && ea != null && eb != null && ea - eb >= 1) return { d:1, txt:"más fácil" };
  return { d:Math.sign(dif), txt:dif ? (dif > 0 ? "+" : "−") + Math.abs(dif) + u : "igual" };
}

/* Resumen por semana: { "lunes": {ses, series, kilos, grupos, ej:{id:[sets de la mejor sesión]}} } */
function semanas(sesiones) {
  var r = {};
  sesiones.forEach(function (s) {
    var k = lunes(s.fecha), algo = false;
    var w = r[k] || { ses:0, series:0, kilos:0, grupos:{}, ej:{} };
    s.items.forEach(function (it) {
      var h = hechas(it.sets, ej(it.ex));
      if (!h.length) return;
      algo = true;
      var g = seriesPorGrupo([{ ex:it.ex, s:h.length }]);
      Object.keys(g).forEach(function (x) { w.grupos[x] = (w.grupos[x] || 0) + g[x]; });
      w.series += h.length;
      if (ej(it.ex).u !== "seg") w.kilos += kilos(h);
      if (!s.descarga && (!w.ej[it.ex] || comparar(h, w.ej[it.ex], ej(it.ex)).d > 0)) w.ej[it.ex] = h;
    });
    if (!algo) return;
    if (s.descarga) w.descarga = true;
    w.ses++;
    r[k] = w;
  });
  return r;
}

/* Cada ejercicio de la semana contra la última semana anterior en que se hizo. */
function compararSemana(sem, k) {
  var ant = Object.keys(sem).filter(function (x) { return x < k; }).sort().reverse();
  var w = sem[k];
  if (!w) return [];
  return Object.keys(w.ej).map(function (id) {
    var a = w.ej[id], q = ant.filter(function (x) { return sem[x].ej[id]; })[0];
    var c = q ? comparar(a, sem[q].ej[id], ej(id)) : { d:null, txt:"nuevo" };
    return { ex:id, ahora:a, antes:q ? sem[q].ej[id] : null, semAntes:q || null, d:c.d, txt:c.txt };
  });
}

/* Semanas de entrenamiento seguidas sin descarga ni semana vacía, contando hasta la actual. */
function semanasSeguidas(sem, hoy) {
  var k = lunes(hoy), n = 0;
  if (!sem[k]) k = sumar(k, -7);
  while (sem[k] && !sem[k].descarga) { n++; k = sumar(k, -7); }
  return n;
}

/* Récords de peso de una sesión contra todo lo anterior. */
function records(ses, sesiones) {
  return ses.items.filter(function (it) {
    var e = ej(it.ex), h = hechas(it.sets, e);
    if (!h.length || e.u === "seg") return false;
    var ant = historial(sesiones, it.ex, { sin:ses.id, antes:ses.fecha, conDescarga:true });
    if (!ant.length) return false;
    return pesoMax(h) > Math.max.apply(null, ant.map(function (x) { return pesoMax(x.sets); }));
  }).map(function (it) { return { ex:it.ex, p:pesoMax(hechas(it.sets, ej(it.ex))) }; });
}

/* ---------- calentamiento ---------- */
var GRANDES = /^(press|tir|rodilla|bisagra|gluteo$|uni$)/;
/* Series livianas antes de las de trabajo. `previos`: lo que ya se hizo en la sesión, que deja músculos en calor. */
function calentamiento(e, W, previos) {
  if (e.u || !(e.barra || GRANDES.test(e.pat))) return null;
  var tibio = previos.some(function (it) { var x = ej(it.ex); return x.g === e.g || x.sec.indexOf(e.g) >= 0; });
  if (tibio && !e.barra) return null;
  if (!(W > 0)) return [];
  var pasos = tibio ? [[0.5, 5], [0.8, 2]] : e.barra ? [[0, 10], [0.5, 5], [0.7, 3], [0.875, 1]] : [[0.5, 8], [0.75, 4]];
  var paso = e.barra ? 2.5 : e.inc || 2.5, ult = 0, r = [];
  pasos.forEach(function (x) {
    var p = Math.max(e.barra ? 20 : paso, redondear(W * x[0], paso));
    if (p <= ult || p >= W) return;
    ult = p; r.push({ p:p, r:x[1] });
  });
  return r;
}

/* ---------- molestias ---------- */
/* mol: { zona: {desde, ej:[ejercicios que la persona marcó]} }. Devuelve las zonas que ese ejercicio carga. */
function carga(id, mol) {
  return Object.keys(mol || {}).filter(function (z) { return D.ZONAS[z] && (D.ZONAS[z].ej.indexOf(id) >= 0 || (mol[z].ej || []).indexOf(id) >= 0); });
}
var RELEVO = { "press-v":["posterior", "lateral"], rodilla:["rodilla2", "gluteo", "femoral"], rodilla2:["gluteo", "femoral"], uni:["rodilla2", "gluteo"],
  extension:["rodilla2", "gluteo"], bisagra:["gluteo", "femoral"], "press-inc":["press-h", "apertura"], "press-h":["apertura"], fondo:["press-h", "apertura"],
  apertura:["press-h"], "tir-v":["tir-h"], "tir-h":["tir-v"], posterior:["lateral"], lateral:["posterior"], abductor:["gluteo"], gluteo:["femoral"], femoral:["gluteo"] };
function reemplazo(id, items, mol, equipo) {
  var e = ej(id), pats = [e.pat].concat(RELEVO[e.pat] || []), usados = {};
  items.forEach(function (it) { usados[it.ex] = 1; });
  for (var i = 0; i < pats.length; i++) {
    var c = D.EJERCICIOS.filter(function (x) { return x.pat === pats[i] && !usados[x.id] && x.niv <= 2 && sirve(x, equipo) && !carga(x.id, mol).length; });
    if (equipo !== "cor") c.sort(function (a, b) { return (a.inc ? 0 : 1) - (b.inc ? 0 : 1); });
    if (c.length) return c[0].id;
  }
  return null;
}
function equipoDe(dias) {
  var r = "cor";
  dias.forEach(function (d) { d.items.forEach(function (it) { var q = ej(it.ex).eq; if (q === "gym" || (q === "man" && r === "cor")) r = q; }); });
  return r;
}

/* Discos por lado con barra de 20 kg. */
function discos(total) {
  var r = [], q = (total - 20) / 2;
  [25, 20, 15, 10, 5, 2.5, 1.25].forEach(function (d) { while (q >= d - 1e-6) { r.push(d); q -= d; } });
  return { lado:r, resto:Math.max(0, Math.round(q * 200) / 100) };
}

var M = { ej:ej, todos:todos, fijarPropios:fijarPropios, iso:iso, fecha:fecha, sumar:sumar, lunes:lunes, entre:entre, sirve:sirve,
  armar:armar, propuestas:propuestas, propia:propia, receta:receta, minutos:minutos, seriesPorGrupo:seriesPorGrupo, hechas:hechas,
  historial:historial, pesoTrabajo:pesoTrabajo, pesoMax:pesoMax, sumaReps:sumaReps, mejorRM:mejorRM, kilos:kilos, num:num, kg:kg,
  consejo:consejo, comparar:comparar, semanas:semanas, compararSemana:compararSemana, semanasSeguidas:semanasSeguidas,
  esfuerzo:esfuerzo, calentamiento:calentamiento, carga:carga, reemplazo:reemplazo, equipoDe:equipoDe,
  records:records, discos:discos, armarDia:armarDia };
if (typeof module !== "undefined") module.exports = M; else raiz.Motor = M;
})(this);
