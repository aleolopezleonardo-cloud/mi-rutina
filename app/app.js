/* Pantallas. Cada vista devuelve HTML; los clics van por data-a y los campos por data-i. */
(function () {
"use strict";
var M = Motor, D = Datos, G = Guardado, $ = function (s, r) { return (r || document).querySelector(s); };
var app = $("#app"), dlg = $("#dlg");
var DS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"], MS = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var FAM = { todas:"Todos", full:"Full body", bloques:"Combinada", sector:"Por sectores" };
var SECTORES = ["pecho","espalda","hombros","brazos","piernas","gluteos","abdomen"];

var ui = { v:"hoy", dia:null, sem:null, ses:null, ej:null, plan:null, pd:0, met:"peso", grupo:"", txt:"",
  op:{ objetivo:"hipertrofia", dias:4, fam:"todas", equipo:"gym", nivel:2, tiempo:60 } };
try { var g0 = JSON.parse(localStorage.getItem("gym-ui") || "{}"); for (var k0 in g0) ui[k0] = g0[k0]; } catch (e) {}
function guardarUi() { try { localStorage.setItem("gym-ui", JSON.stringify(ui)); } catch (e) {} }

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
function hoy() { return M.iso(new Date()); }
function corta(f) { var d = M.fecha(f); return d.getDate() + " " + MS[d.getMonth()]; }
function larga(f) { return DS[M.fecha(f).getDay()] + " " + corta(f); }
function miles(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, "."); }
function pl(n, a, b) { return n + " " + (n === 1 ? a : b); }
function nid(p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function leer(v) { v = parseFloat(String(v).replace(",", ".")); return isFinite(v) && v >= 0 ? v : null; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function may(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ---------- datos ---------- */
function sesiones() { return G.lista("ses").filter(function (s) { return s.fin; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (b.creada || 0) - (a.creada || 0); }); }
function enCurso() { return G.lista("ses").filter(function (s) { return !s.fin; }).sort(function (a, b) { return b.creada - a.creada; })[0]; }
function ajustes() { return G.ver("ajustes") || { id:"ajustes", tipo:"ajustes" }; }
function plan() { var a = ajustes(); return a.plan ? G.ver(a.plan) : null; }
function diaQueToca(p) {
  if (ui.dia != null && ui.dia < p.dias.length) return ui.dia;
  var u = sesiones().filter(function (s) { return s.plan === p.id; })[0];
  return u ? (u.dia + 1) % p.dias.length : 0;
}
function guiaDe(it, ses) {
  return M.consejo(it, M.historial(sesiones(), it.ex, { sin:ses && ses.id, antes:ses && ses.fecha }), ses ? ses.fecha : hoy(), ses && ses.descarga, vuelve(it.ex));
}
/* Evitado por una molestia que ya pasó, y sin hacer desde que empezó. */
function vuelve(id) {
  var v = (ajustes().vueltas || {})[id]; if (!v) return false;
  var h = M.historial(sesiones(), id)[0];
  return !!h && h.fecha <= v.desde;
}
function molestias() { return ajustes().molestias || {}; }
function zonas(ids) { return ids.map(function (z) { return D.ZONAS[z].n.toLowerCase(); }).join(" y "); }
function conArticulo(z) { return (/^(cadera|rodilla|muneca|lumbar)$/.test(z) ? "la " : "el ") + D.ZONAS[z].n.toLowerCase(); }
/* Ejercicios de un día con los cambios por molestias. La rutina guardada no se toca. */
function adaptar(items, equipo) {
  var mol = molestias(), out = [], cambios = [];
  items.forEach(function (it, i) {
    var z = M.carga(it.ex, mol);
    if (!z.length) { out.push(it); return; }
    var r = M.reemplazo(it.ex, out.concat(items.slice(i)), mol, equipo);
    cambios.push({ de:it.ex, a:r, z:z });
    if (r) out.push(itemNuevo(r, it));
  });
  return { items:out, cambios:cambios };
}
function rango(it) { return pl(it.s, "serie", "series") + (it.min === it.max ? " de " + it.min : " de " + it.min + " a " + it.max) + (M.ej(it.ex).u === "seg" ? " s" : ""); }
function lista(sets, e) {
  var mismo = sets.every(function (s) { return (s.p || 0) === (sets[0].p || 0); }), seg = e.u === "seg";
  if (seg) return sets.map(function (s) { return s.r; }).join(" / ") + " s";
  if (mismo) return M.kg(sets[0].p || 0, e) + " × " + sets.map(function (s) { return s.r; }).join(" / ");
  return sets.map(function (s) { return M.num(s.p || 0) + "×" + s.r; }).join(" / ") + " kg";
}
var FLE = { sube:"▲", igual:"=", baja:"▼", nuevo:"•" };

/* ---------- dibujo de la barra ---------- */
var DISCO = { 25:["#d3202f","#a31522",120,17,"#fff"], 20:["#1f5fbf","#164791",120,15,"#fff"], 15:["#ffe27a","#d9a900",120,13,"#161616"], 10:["#168a4a","#0e6635",120,11,"#fff"],
  5:["#fff","#cfcfcf",88,9], 2.5:["#2b2b2b","#000",70,7], 1.25:["#b9bdc2","#84898f",54,6] };
function barraSVG(p) {
  var d = p >= 20 ? M.discos(p).lado : [], o = "", x = 72;
  function lado(espejo) {
    var s = "", y = 76, x = 116;
    d.forEach(function (k) {
      var c = DISCO[k]; x -= c[3] + 1.5;
      s += '<rect x="' + x + '" y="' + (y - c[2] / 2) + '" width="' + c[3] + '" height="' + c[2] + '" rx="3" fill="' + c[0] + '"/><rect x="' + x + '" y="' + (y + c[2] / 2 - 14) + '" width="' + c[3] + '" height="14" rx="3" fill="' + c[1] + '"/><rect x="' + (x + 1.5) + '" y="' + (y - c[2] / 2 + 5) + '" width="2" height="' + (c[2] - 24) + '" rx="1" fill="#fff" opacity=".45"/>';
    });
    return '<g' + (espejo ? ' transform="translate(400 0) scale(-1 1)"' : "") + '><rect x="14" y="71" width="104" height="10" rx="2" fill="#8d9298"/><rect x="14" y="71" width="104" height="3" fill="#d9dcdf"/>' + s + '<rect x="117" y="64" width="7" height="24" rx="2" fill="#5d6267"/></g>';
  }
  return '<svg class="barra" viewBox="0 0 400 146" role="img" aria-label="Barra con ' + (d.length ? d.map(M.num).join(", ") + " kilos por lado" : "sin discos") + '"><ellipse cx="200" cy="140" rx="180" ry="4" opacity=".14"/><rect x="122" y="73" width="156" height="6" fill="#7b8086"/><rect x="122" y="73" width="156" height="2" fill="#dfe1e4"/>' + lado() + lado(1) + '</svg>';
}
function mancuernaSVG() {
  var c = function (x, h, w) { return '<rect x="' + x + '" y="' + (76 - h / 2) + '" width="' + w + '" height="' + h + '" rx="6" fill="#2b2b2b"/><rect x="' + x + '" y="' + (76 + h / 2 - 16) + '" width="' + w + '" height="16" rx="6" fill="#0b0b0b"/><rect x="' + (x + 5) + '" y="' + (84 - h / 2) + '" width="3" height="' + (h - 34) + '" rx="1.5" fill="#fff" opacity=".28"/>'; };
  return '<svg class="barra" viewBox="0 0 400 146" aria-hidden="true"><ellipse cx="200" cy="137" rx="120" ry="5" opacity=".14"/><rect x="140" y="67" width="120" height="18" rx="6" fill="#8d9298"/><rect x="140" y="67" width="120" height="5" rx="2" fill="#d9dcdf"/>' + c(84, 84, 26) + c(112, 112, 34) + c(254, 112, 34) + c(290, 84, 26) + '</svg>';
}
function porLado(p) {
  if (!(p >= 20)) return "";
  var d = M.discos(p);
  return d.lado.length ? "Por lado: " + d.lado.map(M.num).join(" + ") + (d.resto ? " (faltan " + M.num(d.resto) + " kg)" : "") : "Barra sola";
}

/* ---------- piezas ---------- */
var TXT = { local:"Guardado en este dispositivo", conectando:"Conectando…", subiendo:"Guardando…", nube:"Guardado", espera:"Sin conexión: se guarda acá", error:"No se pudo sincronizar" };
function top_(izq) { return '<div class="top"><span>' + esc(izq) + '</span><span id="est">' + TXT[G.estado()] + '</span></div>'; }
function campo(izq, t, resto) { return '<div class="campo"><div class="in">' + top_(izq) + '<h1>' + esc(t) + '</h1>' + (resto || "") + '</div></div>'; }
function boton(a, t, cl, x) { return '<button class="' + (cl || "b") + '" data-a="' + a + '"' + (x || "") + '>' + t + '</button>'; }
function opciones(clave, val, pares) {
  return '<div class="op">' + pares.map(function (p) { return '<button data-a="op" data-k="' + clave + '" data-x="' + esc(p[0]) + '" aria-pressed="' + (String(p[0]) === String(val)) + '">' + esc(p[1]) + '</button>'; }).join("") + '</div>';
}
function filasDia(items) {
  return '<ul>' + items.map(function (it) { return '<li><span>' + esc(M.ej(it.ex).n) + '</span><span>' + rango(it) + '</span></li>'; }).join("") + '</ul>';
}
function diasHTML(p) {
  return '<div>' + p.dias.map(function (d) {
    return '<details class="dia"><summary>' + esc(d.n) + '<span>' + pl(d.items.length, "ejercicio", "ejercicios") + ', ' + M.minutos(d.items) + ' min</span></summary>' + filasDia(d.items) + '</details>';
  }).join("") + '</div>';
}
function musculos(r) {
  var max = 30;
  return Object.keys(D.GRUPOS).map(function (g) {
    var n = r[g] || 0;
    return '<div class="mus"><span>' + D.GRUPOS[g] + '</span><div class="p"><div class="z"></div><i style="width:' + Math.min(100, n / max * 100) + '%"></i></div><b>' + M.num(n) + '</b></div>';
  }).join("");
}

/* ---------- HOY ---------- */
function vHoy() {
  var S = sesiones(), p = plan(), cur = enCurso(), w = M.semanas(S), L = M.lunes(hoy());
  var saludo = may(larga(hoy()));
  if (!p) {
    return campo(saludo, "Armá tu rutina",
      '<p>Elegí qué buscás y la app te propone rutinas. Después te dice cuánto levantar en cada serie.</p>' + barraSVG(100) +
      '<div class="op">' + Object.keys(D.OBJETIVOS).map(function (o) { return '<button data-a="objetivo" data-x="' + o + '">' + D.OBJETIVOS[o].n + '</button>'; }).join("") + '</div>') +
      '<div class="in">' + (cur ? '<section><h2>Entrenamiento abierto</h2>' + boton("seguir", "Seguir con " + esc(cur.nombre), "b gr") + '</section>' : "") +
      '<section><h2>Tu rutina de 4 días</h2><p class="sub">La que ya tenías armada, con los mismos ejercicios y repeticiones.</p>' + diasHTML(M.propia()) + boton("propia", "Usar esta rutina", "b gr") + '</section>' + (INS ? INS.html() + respaldo() : "") + '</div>';
  }
  var i = diaQueToca(p), base = p.dias[i], ad = adaptar(base.items, M.equipoDe(p.dias)), aj0 = ajustes();
  var d = { n:base.n, items:aj0.adaptar ? ad.items : base.items }, guias = d.items.map(function (it) { return guiaDe(it); });
  var pi = d.items.findIndex(function (it) { return M.ej(it.ex).barra; }), esBarra = pi >= 0;
  if (!esBarra) pi = 0;
  var it = d.items[pi], c = it && guias[pi], e = it && M.ej(it.ex);
  var seg = M.semanasSeguidas(w, hoy()), aj = ajustes(), desc = aj.descarga === L;
  var hechasSem = w[L] ? w[L].ses : 0;
  var fechas = {}; S.forEach(function (s) { fechas[s.fecha] = 1; });
  var html = campo(saludo, d.n,
    '<p>' + pl(d.items.length, "ejercicio", "ejercicios") + ', unos ' + M.minutos(desc ? d.items.map(mitad) : d.items) + ' minutos. ' + esc(p.n) + '.</p>' +
    (it ? (esBarra ? barraSVG(c.peso || 20) : mancuernaSVG()) + '<div class="carga"><span>' + esc(e.n) + '<br>' + (esBarra ? porLado(c.peso || 20) : rango(it)) + '</span><b>' + (c.peso != null ? M.kg(c.peso, e) : "Buscá tu peso") + '</b></div>' : "") +
    (cur ? boton("seguir", "Seguir con " + esc(cur.nombre), "b gr") : boton("empezar", desc ? "Empezar liviano" : "Empezar", "b gr")) +
    '<div class="op" style="margin-top:12px">' + p.dias.map(function (x, j) { return '<button data-a="dia" data-x="' + j + '" aria-pressed="' + (i === j) + '">' + esc(x.n) + '</button>'; }).join("") + '</div>');
  html += '<div class="in"><section><h2>' + hechasSem + ' de ' + pl(p.dias.length, "sesión", "sesiones") + ' esta semana</h2><ul class="sem">' +
    ["L","M","M","J","V","S","D"].map(function (n, j) { var f = M.sumar(L, j); return '<li class="' + (fechas[f] ? "ok " : "") + (f === hoy() ? "hoy" : "") + '">' + n + '<i>' + M.fecha(f).getDate() + '</i></li>'; }).join("") + '</ul>';
  if (desc) html += '<div class="vac"><h3>Semana liviana</h3><p class="sub">Mismo peso, la mitad de las series. No cuenta para subir ni bajar.</p>' + boton("descarga", "Volver a la semana normal", "l") + '</div>';
  else if (seg >= 6) html += '<div class="vac"><h3>Llevás ' + seg + ' semanas seguidas</h3><p class="sub">Para recuperarte, conviene una semana liviana: mismo peso, la mitad de las series.</p>' + boton("descarga", "Hacer esta semana liviana", "l") + '</div>';
  html += '</section>' + seccionMolestias(ad, aj0.adaptar) + '<section><h2>Cuánto te toca</h2><ul class="lista">' + d.items.map(function (it, j) {
    var g = guias[j], e = M.ej(it.ex), v = e.u === "seg" ? g.sets[0].r + " s" : g.peso != null ? M.kg(g.peso, e) : "Buscá tu peso";
    return '<li><button class="r" data-a="verEj" data-x="' + esc(it.ex) + '"><b>' + esc(e.n) + '</b><span class="v">' + v + '</span><small>' + rango(it) + '</small><small class="v ' + g.tipo + '">' + FLE[g.tipo] + ' ' + g.tag + '</small></button></li>';
  }).join("") + '</ul></section><section><h2>Entrenar un sector suelto</h2><p class="sub">Para un día extra. No mueve el orden de tu rutina.</p><div class="op" style="margin-top:12px">' +
    SECTORES.map(function (s) { return '<button data-a="sector" data-x="' + s + '">' + D.DIAS[s].n + '</button>'; }).join("") + '</div></section>' + (INS ? INS.html() : "") + '</div>';
  return html;
}
function seccionMolestias(ad, activo) {
  var mol = molestias(), act = Object.keys(mol), h = '<section><h2>Molestias</h2>';
  h += '<p class="sub">' + (act.length ? "Tocá una zona marcada cuando ya no te moleste." : "Si te molesta algo, marcalo y te propongo otros ejercicios.") + '</p>' + chipsZonas(mol);
  if (act.length) {
    var viejo = act.filter(function (z) { return M.entre(mol[z].desde, hoy()) >= 14; });
    if (ad.cambios.length) h += '<div class="vac"><h3>' + pl(ad.cambios.length, "ejercicio de este día carga", "ejercicios de este día cargan") + ' esa zona</h3><ul class="lista">' + ad.cambios.map(function (c) {
      return '<li style="padding:8px 0">' + esc(M.ej(c.de).n) + '<br><b>' + (c.a ? "→ " + esc(M.ej(c.a).n) : "→ Saltearlo por ahora") + '</b></li>'; }).join("") + '</ul><div style="margin-top:10px">' +
      (activo ? '<p class="sub">Cambios activos hasta que avises que pasó.</p>' + boton("adaptar", "Volver a la rutina original", "l") : boton("adaptar", "Usar estos cambios")) + '</div></div>';
    else h += '<p class="vac">Los ejercicios de este día no cargan esa zona.</p>';
    h += '<p class="sub" style="margin-top:12px">' + (viejo.length ? "Llevás más de dos semanas con molestia en " + viejo.map(conArticulo).join(" y ") + ": conviene que lo vea un médico o kinesiólogo." : "Si el dolor es fuerte, hay hinchazón o perdés fuerza, no entrenes esa zona y consultá a un médico o kinesiólogo.") + '</p>';
  }
  return h + '</section>';
}
function chipsZonas(mol, ex) {
  return '<div class="op" style="margin-top:12px">' + Object.keys(D.ZONAS).map(function (z) { return '<button data-a="zona" data-x="' + z + '"' + (ex ? ' data-ej="' + esc(ex) + '"' : "") + ' aria-pressed="' + !!mol[z] + '">' + D.ZONAS[z].n + '</button>'; }).join("") + '</div>';
}
function mitad(it) { var c = copia(it); c.s = Math.ceil(it.s / 2); return c; }

/* ---------- SESIÓN ---------- */
function crearSesion(nombre, items, extra) {
  var s = { id:nid("ses"), tipo:"ses", fecha:hoy(), creada:Date.now(), nombre:nombre, fin:false, nota:"", items:copia(items) };
  var mz = Object.keys(molestias()); if (mz.length) s.mol = mz;
  for (var k in extra) s[k] = extra[k];
  s.items.forEach(function (it) { it.sets = []; for (var i = 0; i < it.s; i++) it.sets.push({ p:null, r:null }); });
  G.guardar(s); ui.ses = s.id; ir("sesion");
}
function pesoPara(it, j, g) {
  if (it.sets[j].p != null) return it.sets[j].p;
  var ob = function (i) { return (g.sets[Math.min(i, g.sets.length - 1)] || {}).p; };
  for (var i = j - 1; i >= 0; i--) if (it.sets[i].p != null && ob(i) === ob(j)) return it.sets[i].p;
  return ob(j) == null ? null : ob(j);
}
function lleva(it) { return M.ej(it.ex).u !== "seg"; }
function valida(it, s) { return M.hechas([s], M.ej(it.ex)).length > 0; }

/* Calentamiento: los tildes se guardan en it.cal como "peso" y no suman series. */
function calHTML(ses, i, g) {
  var it = ses.items[i], c = M.calentamiento(M.ej(it.ex), pesoPara(it, 0, g), ses.items.slice(0, i));
  if (!c) return "";
  if (!c.length) return pesoPara(it, 0, g) ? '<p class="sub">Con este peso no hace falta calentamiento aparte.</p>' : '<p class="sub">Poné el peso de la serie 1 y te calculo el calentamiento.</p>';
  return '<p class="sub">Calentamiento, no cuenta como serie</p><div class="cal">' + c.map(function (x) {
    var on = (it.cal || []).indexOf(x.p) >= 0;
    return '<button data-a="cal" data-e="' + i + '" data-x="' + x.p + '" aria-pressed="' + on + '">' + M.num(x.p) + ' × ' + x.r + '</button>'; }).join("") + '</div>';
}
/* Esfuerzo: por defecto pregunta por la última serie hecha; tocar el número de una serie la elige. */
var esfSel = null;
function esfHTML(ses, i) {
  var it = ses.items[i], j = -1;
  it.sets.forEach(function (s, q) { if (valida(it, s)) j = q; });
  if (esfSel && esfSel.i === i && it.sets[esfSel.j] && valida(it, it.sets[esfSel.j])) j = esfSel.j;
  var s = it.sets[j];
  return '<p class="sub">' + (s ? "Serie " + (j + 1) + ": ¿cuántas más podías hacer?" : "Al terminar cada serie, anotá cuántas más podías.") + '</p><div class="esf">' + [0,1,2,3,4].map(function (n) {
    return '<button data-a="esf" data-e="' + i + '" data-j="' + j + '" data-x="' + n + '"' + (s ? "" : " disabled") + ' aria-pressed="' + !!(s && s.e === n) + '">' + (n === 4 ? "4 o +" : n) + '</button>'; }).join("") + '</div>';
}
function sobraron(sets) { var m = M.esfuerzo(sets); return m == null ? "" : ", te sobraban " + (m >= 4 ? "4 o más" : M.num(Math.round(m * 2) / 2)); }

function tarjeta(ses, i) {
  var it = ses.items[i], e = M.ej(it.ex), g = guiaDe(it, ses), h = M.historial(sesiones(), it.ex, { sin:ses.id, antes:ses.fecha })[0], conP = lleva(it);
  var pesoAhora = conP ? pesoPara(it, 0, g) : null;
  return '<article class="ej" id="ej-' + i + '"><div class="fila entre"><h3>' + esc(e.n) + '</h3><span class="sub">' + rango(it) + (it.rir ? ', que te sobren ' + esc(String(it.rir).replace("–", " o ")) : "") + '</span></div>' +
    '<div class="cons"><b class="' + g.tipo + '">' + FLE[g.tipo] + ' ' + g.tag + '</b>' + esc(g.txt) + '</div>' +
    '<p class="sub">' + (h ? 'La vez pasada (' + corta(h.fecha) + '): ' + lista(h.sets, e) + sobraron(h.sets) : 'Todavía no lo hiciste.') + '</p>' + avisoMolestia(ses, i) +
    (e.barra ? '<p class="sub" data-lado="' + i + '">' + porLado(pesoAhora) + '</p>' : "") +
    (M.calentamiento(e, 0, ses.items.slice(0, i)) ? '<div class="calc" id="cal-' + i + '">' + calHTML(ses, i, g) + '</div>' : "") +
    '<div class="set cab"><span></span><span>' + (conP ? (e.u ? "Peso extra (kg)" : "Peso (kg)") : "") + '</span><span>' + (conP ? "Repeticiones" : "Segundos") + '</span><span>Hecha</span></div>' +
    it.sets.map(function (s, j) {
      var ob = g.sets[Math.min(j, g.sets.length - 1)] || { r:it.min }, pp = pesoPara(it, j, g), n = 'Serie ' + (j + 1) + ', ';
      return '<div class="set' + (valida(it, s) ? " ok" : "") + '">' + (conP ? '<button class="num" data-a="numSerie" data-e="' + i + '" data-j="' + j + '" aria-label="' + n + 'anotar cuántas más podías">' + (j + 1) + '<small id="e-' + i + '-' + j + '">' + (s.e == null ? "" : "+" + esc(s.e)) + '</small></button>' : '<span class="num">' + (j + 1) + '</span>') +
        (conP ? '<input id="p-' + i + '-' + j + '" data-i="p" data-e="' + i + '" data-j="' + j + '" inputmode="decimal" autocomplete="off" aria-label="' + n + 'peso" value="' + (s.p == null ? "" : esc(M.num(+s.p))) + '" placeholder="' + (pp == null ? "kg" : esc(M.num(+pp))) + '">' : '<span></span>') +
        '<input id="r-' + i + '-' + j + '" data-i="r" data-e="' + i + '" data-j="' + j + '" inputmode="numeric" autocomplete="off" aria-label="' + n + (conP ? "repeticiones" : "segundos") + '" value="' + (s.r == null ? "" : esc(+s.r)) + '" placeholder="' + esc(ob.r) + '">' +
        '<button class="chk" data-a="hecha" data-e="' + i + '" data-j="' + j + '" aria-pressed="' + valida(it, s) + '" aria-label="' + n + 'hecha"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.6 4.6L19 7.5"/></svg></button></div>';
    }).join("") + (conP ? '<div id="esf-' + i + '" style="margin-top:12px">' + esfHTML(ses, i) + '</div>' : "") +
    '<div class="fila" style="gap:4px 18px;margin-top:6px">' + [["masSerie","Agregar serie"],["menosSerie","Quitar serie"],["como","Cómo se hace"],["cambiar","Cambiar"],["duele","Me molesta"],["quitarEj","Quitar"]].map(function (b) { return boton(b[0], b[1], "l", ' data-e="' + i + '"'); }).join("") + '</div></article>';
}
function avisoMolestia(ses, i) {
  var id = ses.items[i].ex, z = ses.fin || ses.items[i].rel ? [] : M.carga(id, molestias()); if (!z.length) return "";
  var r = M.reemplazo(id, ses.items, molestias(), M.equipoDe([ses]));
  return '<div class="cons mol"><b>Carga ' + z.map(conArticulo).join(" y ") + '</b>' + (r ? boton("relevo", "Cambiar por " + esc(M.ej(r).n), "l", ' data-e="' + i + '" data-x="' + r + '"') : "No tengo un reemplazo que no cargue esa zona: salteálo por ahora.") + '</div>';
}
function avance(ses) {
  var t = 0, h = 0;
  ses.items.forEach(function (it) { t += it.sets.length; it.sets.forEach(function (s) { if (valida(it, s)) h++; }); });
  return { t:t, h:h };
}
function cabSesion(ses) {
  var a = avance(ses);
  return '<div class="fila entre"><h1>' + esc(ses.nombre) + '</h1><span>' + a.h + ' de ' + a.t + ' series</span></div><div class="av"><i style="width:' + (a.t ? a.h / a.t * 100 : 0) + '%"></i></div>';
}
function vSesion() {
  var ses = G.ver(ui.ses);
  if (!ses) { ui.v = "hoy"; return vHoy(); }
  return '<div class="fijo"><div class="in" id="cab">' + cabSesion(ses) + '</div></div><div class="in"><section>' +
    '<div class="fila entre"><label class="fila" for="s-fecha">Fecha <input id="s-fecha" data-i="fecha" type="date" max="' + hoy() + '" value="' + esc(ses.fecha) + '" style="width:auto"></label>' + (ses.fin ? "" : boton("salir", "Volver al inicio", "l")) + '</div>' +
    (ses.descarga ? '<div class="vac">Sesión liviana: mismo peso y la mitad de las series.</div>' : "") +
    '</section><div id="ejs">' + ses.items.map(function (_, i) { return tarjeta(ses, i); }).join("") + '</div>' +
    '<section>' + boton("sumarEj", "Agregar ejercicio", "b s gr") + '<label for="s-nota" style="display:block;margin:18px 0 6px;font-weight:700">Notas</label><textarea id="s-nota" data-i="nota" rows="2" placeholder="Cómo te sentiste, molestias, lo que quieras recordar">' + esc(ses.nota) + '</textarea>' +
    '<div style="margin-top:18px">' + boton("terminar", ses.fin ? "Listo" : "Terminar entrenamiento", "b gr") + '</div>' + boton("borrarSes", ses.fin ? "Borrar esta sesión" : "Descartar", "l rojo") + '</section></div>';
}
function pintarTarjeta(i) { var ses = G.ver(ui.ses), n = $("#ej-" + i); if (n) n.outerHTML = tarjeta(ses, i); $("#cab").innerHTML = cabSesion(ses); }

/* ---------- RESUMEN ---------- */
function vResumen() {
  var ses = G.ver(ui.ses); if (!ses) { ui.v = "hoy"; return vHoy(); }
  var S = sesiones(), rec = M.records(ses, S), k = 0, n = 0;
  ses.items.forEach(function (it) { var h = M.hechas(it.sets, M.ej(it.ex)); n += h.length; if (lleva(it)) k += M.kilos(h); });
  var hechos = ses.items.filter(function (it) { return M.hechas(it.sets, M.ej(it.ex)).length; });
  return campo(may(larga(ses.fecha)), rec.length ? pl(rec.length, "récord", "récords") + " en " + ses.nombre : "Terminaste " + ses.nombre,
    '<dl class="nums"><div><dt>Series</dt><dd>' + n + '</dd></div><div><dt>Ejercicios</dt><dd>' + hechos.length + '</dd></div><div><dt>Kilos en total</dt><dd>' + miles(k) + '</dd></div></dl>') +
    '<div class="in">' + (rec.length ? '<section><h2>Récords de peso</h2><ul class="lista">' + rec.map(function (r) { return '<li><div class="r"><b>' + esc(M.ej(r.ex).n) + '</b><span class="v sube">▲ ' + M.kg(r.p, M.ej(r.ex)) + '</span></div></li>'; }).join("") + '</ul></section>' : "") +
    '<section><h2>La próxima vez</h2><ul class="lista">' + hechos.map(function (it) {
      var plano = copia(it), e = M.ej(it.ex); if (ses.descarga) plano.s = it.s * 2;
      var g = M.consejo(plano, M.historial(S, it.ex), hoy());
      return '<li><div class="r"><b>' + esc(e.n) + '</b><span class="v">' + (e.u === "seg" ? g.sets[0].r + " s" : g.peso != null ? M.kg(g.peso, e) : "Buscá tu peso") + '</span><small>' + lista(M.hechas(it.sets, e), e) + '</small><small class="v ' + g.tipo + '">' + FLE[g.tipo] + ' ' + g.tag + '</small></div></li>';
    }).join("") + '</ul></section><section>' + boton("ir", "Ver mi progreso", "b gr", ' data-x="progreso"') + '</section></div>';
}

/* ---------- RUTINAS ---------- */
function vRutinas() {
  var p = plan(), otros = G.lista("plan").filter(function (x) { return !p || x.id !== p.id; }), op = ui.op, o = D.OBJETIVOS[op.objetivo];
  var P = M.propuestas(op);
  var h = campo("Rutinas", p ? p.n : "Elegí tu rutina", p ? '<p>' + (D.OBJETIVOS[p.objetivo] || {}).n + ', ' + pl(p.dias.length, "día", "días") + ' por semana.</p>' : '<p>Contale a la app qué buscás y cuántos días tenés.</p>') + '<div class="in">';
  if (p) h += '<section><h2>Tu rutina actual</h2>' + diasHTML(p) + '<div style="margin-top:14px">' + boton("editar", "Editar ejercicios y series", "b s", ' data-x="' + esc(p.id) + '"') + '</div></section>';
  h += '<section id="armar"><h2>Armar una rutina</h2><p class="sub" style="margin-bottom:18px">Cambiá las opciones y las propuestas se actualizan abajo.</p>' +
    '<fieldset><legend>Qué buscás</legend>' + opciones("objetivo", op.objetivo, Object.keys(D.OBJETIVOS).map(function (k) { return [k, D.OBJETIVOS[k].n]; })) + '<p class="sub" style="margin-top:10px">' + o.d + '. ' + o.que + ' ' + o.comer + '</p></fieldset>' +
    '<fieldset><legend>Días por semana</legend>' + opciones("dias", op.dias, [2,3,4,5,6].map(function (n) { return [n, n]; })) + '</fieldset>' +
    '<fieldset><legend>Formato</legend>' + opciones("fam", op.fam, Object.keys(FAM).map(function (k) { return [k, FAM[k]]; })) + '</fieldset>' +
    '<fieldset><legend>Con qué entrenás</legend>' + opciones("equipo", op.equipo, Object.keys(D.EQUIPOS).map(function (k) { return [k, D.EQUIPOS[k]]; })) + '</fieldset>' +
    '<fieldset><legend>Experiencia</legend>' + opciones("nivel", op.nivel, [1,2,3].map(function (k) { return [k, D.NIVELES[k]]; })) + '</fieldset>' +
    '<fieldset><legend>Tiempo por sesión</legend>' + opciones("tiempo", op.tiempo, [45,60,75,90].map(function (k) { return [k, k + " min"]; })) + '</fieldset></section>' +
    '<section><h2>' + (P.length ? pl(P.length, "propuesta", "propuestas") : "Ninguna rutina con esas opciones") + '</h2>' + (P.length ? "" : '<p class="sub">Probá con otro formato, más días o más equipo.</p>') +
    P.map(function (x) {
      var items = [].concat.apply([], x.dias.map(function (d) { return d.items; }));
      return '<article class="rut"><h3>' + esc(x.n) + (x.rec ? ' <span class="sub">Recomendada</span>' : "") + '</h3><p class="sub">' + esc(x.por) + '</p>' + diasHTML(x) +
        '<details class="dia"><summary>Series por músculo a la semana</summary>' + musculos(M.seriesPorGrupo(items)) + '<p class="sub">La franja marca de 10 a 20 series, lo que suele rendir para ganar músculo.</p></details>' + boton("elegir", "Elegir esta rutina", "b", ' data-x="' + x.id + '"') + '</article>';
    }).join("") + '</section>';
  h += '<section><h2>Otras rutinas guardadas</h2>' + (otros.length ? "" : '<p class="sub">Cuando cambies de rutina, la anterior queda acá.</p>') + otros.map(function (x) {
    return '<article class="rut"><h3>' + esc(x.n) + '</h3><p class="sub">' + (D.OBJETIVOS[x.objetivo] || {}).n + ', ' + pl(x.dias.length, "día", "días") + '</p>' + diasHTML(x) + '<div class="fila">' + boton("activar", "Usar", "b s", ' data-x="' + esc(x.id) + '"') + boton("borrarPlan", "Borrar", "l rojo", ' data-x="' + esc(x.id) + '"') + '</div></article>';
  }).join("") + (G.lista("plan").some(function (x) { return x.origen === "propia"; }) ? "" : '<article class="rut"><h3>Tu rutina de 4 días</h3><p class="sub">La que ya tenías armada.</p>' + diasHTML(M.propia()) + boton("propia", "Usar esta rutina", "b s") + '</article>') + '</section></div>';
  return h;
}

/* ---------- EDITAR RUTINA ---------- */
function vEditar() {
  var p = G.ver(ui.plan); if (!p) { ui.v = "rutinas"; return vRutinas(); }
  if (ui.pd >= p.dias.length) ui.pd = 0;
  var d = p.dias[ui.pd];
  return campo("Editar rutina", p.n, '<div class="op" style="margin-top:14px">' + p.dias.map(function (x, j) { return '<button data-a="pd" data-x="' + j + '" aria-pressed="' + (j === ui.pd) + '">' + esc(x.n) + '</button>'; }).join("") + '</div>') +
    '<div class="in"><section><div class="cam"><label for="e-n">Nombre de la rutina<input id="e-n" data-i="planN" value="' + esc(p.n) + '"></label><label for="e-d">Nombre del día<input id="e-d" data-i="diaN" value="' + esc(d.n) + '"></label></div><p class="sub">Unos ' + M.minutos(d.items) + ' minutos.</p></section>' +
    d.items.map(function (it, i) {
      return '<article class="ej"><h3>' + esc(M.ej(it.ex).n) + '</h3><div class="edit">' + [["s","Series"],["min","Mínimo"],["max","Máximo"],["desc","Descanso (s)"]].map(function (c) {
        return '<label for="i-' + c[0] + i + '">' + c[1] + '<input id="i-' + c[0] + i + '" data-i="it" data-k="' + c[0] + '" data-e="' + i + '" inputmode="numeric" value="' + esc(it[c[0]]) + '"></label>'; }).join("") + '</div>' +
        '<div class="fila" style="gap:4px 18px">' + (i ? boton("mover", "Subir", "l", ' data-e="' + i + '"') : "") + boton("cambiar", "Cambiar", "l", ' data-e="' + i + '"') + boton("quitarEj", "Quitar", "l rojo", ' data-e="' + i + '"') + '</div></article>';
    }).join("") + '<section>' + boton("sumarEj", "Agregar ejercicio", "b s gr") + '<div style="margin-top:12px">' + boton("ir", "Listo", "b gr", ' data-x="rutinas"') + '</div></section></div>';
}

/* ---------- PROGRESO ---------- */
function delta(a, b, f, abierta) {
  if (b == null) return "";
  if (abierta) return '<dd>la pasada: ' + (f || String)(b) + '</dd>';
  var d = a - b; f = f || String;
  return '<dd class="' + (d > 0 ? "sube" : d < 0 ? "baja" : "") + '">' + (d > 0 ? "▲ +" : d < 0 ? "▼ −" : "= ") + (d ? f(Math.abs(d)) : "igual") + '</dd>';
}
function vProgreso() {
  var S = sesiones(), sem = M.semanas(S), ks = Object.keys(sem).sort(), L = M.lunes(hoy());
  var pesos = G.lista("peso").sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
  if (!ks.length) return campo("Progreso", "Todavía no hay sesiones", '<p>Terminá tu primer entrenamiento y acá vas a ver, semana a semana, si subís o no.</p>') + '<div class="in">' + pesoCorporal(pesos) + respaldo() + '</div>';
  var k = ui.sem && ui.sem <= L ? ui.sem : (sem[L] ? L : ks[ks.length - 1]), w = sem[k], prev = M.sumar(k, -7), a = sem[prev], C = M.compararSemana(sem, k);
  var n = { 1:0, 0:0, "-1":0 }, comp = C.filter(function (c) { return c.d != null; });
  comp.forEach(function (c) { n[c.d]++; });
  var titulo = !w ? "Semana sin entrenar" : w.descarga && !C.length ? "Semana liviana" : !comp.length ? "Tu punto de partida" : n[1] ? "Subiste en " + n[1] + " de " + pl(comp.length, "ejercicio", "ejercicios") : n["-1"] ? "Bajaste en " + n["-1"] + " de " + pl(comp.length, "ejercicio", "ejercicios") : "Mantuviste todo";
  var barra = comp.length ? '<div class="prop" aria-hidden="true">' + [[1,"#0a7537"],[0,"#00000040"],[-1,"#c01f2d"]].map(function (x) { return n[x[0]] ? '<i style="flex:' + n[x[0]] + ';background:' + x[1] + '"></i>' : ""; }).join("") + '</div><p class="ley"><span><i style="background:#0a7537"></i>▲ Subieron ' + n[1] + '</span><span><i style="background:#00000040"></i>= Igual ' + n[0] + '</span><span><i style="background:#c01f2d"></i>▼ Bajaron ' + n["-1"] + '</span></p>' : "";
  var h = '<div class="campo"><div class="in">' + top_("Progreso") + '<div class="fila entre" style="margin-bottom:8px">' + boton("sem", "‹ Anterior", "l", ' data-x="' + prev + '"' + (prev < ks[0] ? " disabled hidden" : "")) + '<b>' + (k === L ? "Esta semana" : corta(k) + " al " + corta(M.sumar(k, 6))) + '</b>' + boton("sem", "Siguiente ›", "l", ' data-x="' + M.sumar(k, 7) + '"' + (k >= L ? " disabled hidden" : "")) + '</div><h1>' + titulo + '</h1>' + barra + '</div></div><div class="in">';
  if (w) {
    h += '<section><h2>' + (k === L ? "Lo que va de la semana" : "La semana") + '</h2>' + (a && k !== L ? '<p class="sub">Comparada con la del ' + corta(prev) + ' al ' + corta(M.sumar(prev, 6)) + '.</p>' : "") + '<dl class="nums"><div><dt>Sesiones</dt><dd>' + w.ses + '</dd>' + delta(w.ses, a && a.ses, 0, k === L) + '</div><div><dt>Series</dt><dd>' + w.series + '</dd>' + delta(w.series, a && a.series, 0, k === L) + '</div><div><dt>Kilos en total</dt><dd>' + miles(w.kilos) + '</dd>' + delta(w.kilos, a && a.kilos, miles, k === L) + '</div></dl></section>';
    C.sort(function (x, y) { return (y.d == null ? -2 : y.d) - (x.d == null ? -2 : x.d); });
    h += '<section><h2>Ejercicio por ejercicio</h2><p class="sub">Contra la última semana en que hiciste cada uno. Tocá uno para ver su curva.</p><ul class="lista">' + C.map(function (c) {
      var e = M.ej(c.ex), cl = c.d > 0 ? "sube" : c.d < 0 ? "baja" : "", f = c.d == null ? "" : c.d > 0 ? "▲ " : c.d < 0 ? "▼ " : "= ";
      return '<li><button class="r" data-a="verEj" data-x="' + esc(c.ex) + '"><b>' + esc(e.n) + '</b><span class="v ' + cl + '">' + f + c.txt + '</span><small>Ahora ' + lista(c.ahora, e) + (c.antes ? '<br>Antes ' + lista(c.antes, e) + (c.semAntes !== prev ? " (sem. del " + corta(c.semAntes) + ")" : "") : "") + '</small></button></li>';
    }).join("") + '</ul></section>';
    h += '<section><h2>Series por músculo</h2><p class="sub" style="margin-bottom:10px">La franja marca de 10 a 20 series por semana, lo que suele rendir para ganar músculo. Los músculos que ayudan suman media serie.</p>' + musculos(w.grupos) + '</section>';
  }
  h += '<section><h2>Kilos levantados por semana</h2><p class="sub">La suma de peso por repeticiones de todas las series.</p><div class="graf" id="g-kilos"></div></section>' + pesoCorporal(pesos);
  h += '<section><h2>Sesiones anteriores</h2><ul class="lista">' + S.slice(0, ui.todas ? 999 : 12).map(function (s) {
    return '<li><button class="r" data-a="abrirSes" data-x="' + esc(s.id) + '"><b>' + esc(s.nombre) + '</b><span class="v">' + pl(avance(s).h, "serie", "series") + '</span><small>' + may(larga(s.fecha)) + (s.descarga ? ", semana liviana" : "") + (s.mol && s.mol.length ? ", molestia: " + esc(zonas(s.mol.filter(function (z) { return D.ZONAS[z]; }))) : "") + (s.nota ? "<br>" + esc(s.nota) : "") + '</small></button></li>';
  }).join("") + '</ul>' + (S.length > 12 && !ui.todas ? boton("todas", "Ver las " + S.length, "l") : "") + '</section>' + respaldo() + '</div>';
  return h;
}
function pesoCorporal(p) {
  var u = p[p.length - 1];
  return '<section><h2>Peso corporal</h2><p class="sub">' + (u ? "Último: " + M.num(u.kg) + " kg, " + larga(u.fecha) + "." : "Anotalo una o dos veces por semana, en ayunas.") + '</p><div class="fila" style="margin-top:12px;flex-wrap:nowrap"><input id="pc" inputmode="decimal" placeholder="kg de hoy" aria-label="Peso corporal de hoy en kilos">' + boton("pesoHoy", "Anotar") + '</div>' + (p.length > 1 ? '<div class="graf" id="g-peso"></div>' : "") + '</section>';
}
/* La versión instalable guarda todo en el celular: ahí la copia va en un archivo y se recuerda. */
var INS = typeof Instalar === "undefined" ? null : Instalar;
function respaldo() {
  if (INS) {
    var u = ajustes().copia, hay = G.lista("ses").length, d = u && M.entre(u, hoy());
    return '<section><h2>Copia de seguridad</h2><p class="sub">Tus datos están solo en este celular. ' + (u ? "Última copia: " + larga(u) + "." : hay ? "Todavía no hiciste ninguna copia." : "Si ya usabas la app en Claude, tocá ahí Copiar mis datos y pegalos acá.") + '</p>' +
      (hay && (!u || d >= 30) ? '<p class="vac">Guardá una copia por mes, así no perdés nada si cambiás de celular.</p>' : "") +
      '<div class="fila" style="margin:12px 0">' + boton("archivo", "Guardar copia") + boton("copiar", "Copiar mis datos", "b s") + '</div>' +
      '<label for="imp-f" style="display:block;font-weight:700;margin-bottom:6px">Recuperar una copia</label><input id="imp-f" data-i="impF" type="file" accept=".txt,.json,text/plain,application/json"><textarea id="imp" rows="2" style="margin-top:8px" aria-label="Copia para recuperar" placeholder="O pegá acá los datos copiados"></textarea>' + boton("importar", "Recuperar", "l") + '</section>';
  }
  return '<section><h2>Copia de seguridad</h2><p class="sub">Copiá tus datos y pegalos en una nota, o pegá acá una copia anterior.</p><div class="fila" style="margin:12px 0">' + boton("copiar", "Copiar mis datos", "b s") + '</div><textarea id="imp" rows="2" aria-label="Copia para recuperar" placeholder="Pegá una copia para recuperarla"></textarea>' + boton("importar", "Recuperar", "l") + '</section>';
}

/* ---------- UN EJERCICIO ---------- */
function tecnica(e) {
  return '<dl class="tec">' + (e.tec ? '<dt>También se llama</dt><dd>' + esc(e.tec) + '</dd>' : "") + '<dt>Trabaja</dt><dd>' + D.GRUPOS[e.g] + (e.sec && e.sec.length ? ', con ayuda de ' + e.sec.map(function (g) { return D.GRUPOS[g].toLowerCase(); }).join(" y ") : "") + '</dd>' + (e.co ? '<dt>Cómo se hace</dt><dd>' + esc(e.co) + '</dd>' : "") + (e.er ? '<dt>Error común</dt><dd>' + esc(e.er) + '</dd>' : "") + '</dl><a class="l" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent((e.tec || e.n) + " técnica correcta") + '">Ver videos de técnica</a>';
}
function itemDePlan(id) {
  var p = plan(), r = null;
  if (p) p.dias.forEach(function (d) { d.items.forEach(function (it) { if (it.ex === id && !r) r = it; }); });
  return r;
}
function metricas(e) {
  if (e.u === "seg") return [["reps","Segundos"]];
  if (!e.inc) return [["reps","Repeticiones"]];
  return e.u ? [["peso","Peso extra"],["reps","Repeticiones"]] : [["peso","Peso"],["rm","Máximo estimado"],["kilos","Kilos en total"]];
}
function vEjercicio() {
  var e = M.ej(ui.ej), H = M.historial(sesiones(), e.id, { conDescarga:true }), it = itemDePlan(e.id) || (H[0] ? { ex:e.id, s:H[0].sets.length, min:H[0].min, max:H[0].max, inc:e.inc } : null);
  var g = it && guiaDe(it), ms = metricas(e), met = ms.some(function (m) { return m[0] === ui.met; }) ? ui.met : ms[0][0];
  var mejor = H.length ? (e.u === "seg" || !e.inc ? Math.max.apply(null, H.map(function (h) { return Math.max.apply(null, h.sets.map(function (s) { return s.r; })); })) + (e.u === "seg" ? " s" : " rep") : M.kg(Math.max.apply(null, H.map(function (h) { return M.pesoMax(h.sets); })), e)) : "";
  return '<div class="campo"><div class="in">' + top_(D.GRUPOS[e.g]) + boton("atras", "‹ Volver", "l") + '<h1>' + esc(e.n) + '</h1>' + (H.length ? '<p>Mejor marca: ' + mejor + '. ' + pl(H.length, "sesión", "sesiones") + '.</p>' : "") + '</div></div><div class="in">' +
    (g ? '<section><h2>La próxima vez</h2><div class="cons" style="font-size:16px"><b class="' + g.tipo + '">' + FLE[g.tipo] + ' ' + g.tag + '</b> ' + esc(g.txt) + '</div></section>' : "") +
    (H.length ? '<section><h2>Semana a semana</h2>' + (ms.length > 1 ? '<div style="margin-top:10px">' + opciones("met", met, ms) + '</div>' : "") + '<div class="graf" id="g-ej" data-m="' + met + '"></div></section>' : "") +
    '<section><h2>Técnica</h2>' + tecnica(e) + '</section>' +
    (H.length ? '<section><h2>Todo lo anotado</h2><ul class="lista">' + H.map(function (h) { return '<li><button class="r" data-a="abrirSes" data-x="' + esc(h.ses) + '"><b>' + may(larga(h.fecha)) + '</b><span></span><small>' + lista(h.sets, e) + sobraron(h.sets) + '</small></button></li>'; }).join("") + '</ul></section>' : "") +
    (e.mio ? '<section>' + boton("borrarEj", "Borrar ejercicio", "l rojo", ' data-x="' + esc(e.id) + '"') + '</section>' : "") + '</div>';
}

/* ---------- EJERCICIOS ---------- */
function plano(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function filasEj(accion) {
  var q = plano(ui.txt || "");
  var r = M.todos().filter(function (e) { return (!ui.grupo || e.g === ui.grupo) && (!q || plano(e.n + " " + (e.tec || "") + " " + D.GRUPOS[e.g]).indexOf(q) >= 0); });
  return r.length ? '<ul class="lista">' + r.map(function (e) { return '<li><button class="r" data-a="' + accion + '" data-x="' + esc(e.id) + '"><b>' + esc(e.n) + '</b><span></span><small>' + D.GRUPOS[e.g] + ', ' + D.EQUIPOS[e.eq].toLowerCase() + '</small></button></li>'; }).join("") + '</ul>' : '<p class="vac">No hay ninguno con ese nombre. Podés crearlo.</p>';
}
function buscador() {
  return '<input id="q" data-i="q" type="search" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" value="' + esc(ui.txt) + '"><label for="f-g" class="sub" hidden>Músculo</label><select id="f-g" data-i="grupo" aria-label="Músculo" style="margin-top:8px"><option value="">Todos los músculos</option>' + Object.keys(D.GRUPOS).map(function (g) { return '<option value="' + g + '"' + (ui.grupo === g ? " selected" : "") + '>' + D.GRUPOS[g] + '</option>'; }).join("") + '</select>';
}
function vEjercicios() {
  return campo("Ejercicios", pl(M.todos().length, "ejercicio", "ejercicios")) + '<div class="in"><section>' + buscador() + '<div style="margin-top:8px">' + boton("crearEj", "Crear un ejercicio propio", "l") + '</div><div id="res" data-acc="verEj">' + filasEj("verEj") + '</div></section></div>';
}

/* ---------- gráficos ---------- */
function redondo(n) { var b = Math.pow(10, Math.floor(Math.log10(n))), r = n / b; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * b; }
function grafico(nodo, pts, fmt, barras) {
  if (!nodo || !pts.length) return;
  var W = nodo.clientWidth, H = 210, vs = pts.map(function (p) { return p.v; }), max = Math.max.apply(null, vs), min = barras ? 0 : Math.min.apply(null, vs);
  if (max === min) { max += max * 0.1 || 1; if (!barras) min -= min * 0.1; }
  var paso = redondo((max - min) / 3), y0 = Math.floor(min / paso) * paso, y1 = Math.ceil(max / paso) * paso, iz = 12 + 8 * Math.max(fmt(y1, 1).length, fmt(y0 + paso, 1).length), de = barras ? 6 : 14, ab = 26, ar = 34;
  var X = function (i) { var a = W - iz - de; return barras ? iz + a * (i + 0.5) / pts.length : pts.length === 1 ? iz + a / 2 : iz + a * i / (pts.length - 1); };
  var Y = function (v) { return ar + (H - ar - ab) * (1 - (v - y0) / (y1 - y0)); };
  var s = "";
  for (var t = y0; t <= y1 + paso / 1e3; t += paso) s += '<line x1="' + iz + '" x2="' + W + '" y1="' + Y(t) + '" y2="' + Y(t) + '" stroke="var(--line)"/><text x="' + (iz - 8) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + fmt(t, 1) + '</text>';
  var cada = Math.ceil(pts.length / Math.max(2, Math.floor((W - iz) / 62)));
  pts.forEach(function (p, i) { if ((pts.length - 1 - i) % cada === 0) s += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="' + (!barras && i === pts.length - 1 && i ? "end" : "middle") + '">' + corta(p.f) + '</text>'; });
  var u = pts.length - 1, an = Math.min(24, (W - iz) / pts.length * 0.62);
  if (barras) pts.forEach(function (p, i) { var h = Y(y0) - Y(p.v), r = Math.min(4, h); if (h > 0) s += '<path d="M' + (X(i) - an / 2) + ' ' + Y(y0) + 'v' + -(h - r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (an - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r) + 'z" fill="var(--serie)"/>'; });
  else s += '<path d="M' + pts.map(function (p, i) { return X(i) + " " + Y(p.v); }).join("L") + '" fill="none" stroke="var(--serie)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + X(u) + '" cy="' + Y(pts[u].v) + '" r="5" fill="var(--serie)" stroke="var(--bg)" stroke-width="2"/>';
  var q = barras ? vs.indexOf(Math.max.apply(null, vs)) : u; /* en barras se rotula la más alta, que siempre tiene lugar arriba */
  s += '<text class="fin" x="' + (barras ? Math.min(X(q), W - 30) : X(q)) + '" y="' + (Y(pts[q].v) - 11) + '" text-anchor="' + (barras || pts.length === 1 ? "middle" : "end") + '">' + fmt(pts[q].v) + '</text>';
  nodo.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="De ' + fmt(pts[0].v) + ' a ' + fmt(pts[u].v) + '">' + s + '<line class="cur" y1="' + ar + '" y2="' + (H - ab) + '" stroke="var(--sub)" visibility="hidden"/></svg><div class="tip" hidden></div>';
  var tip = $(".tip", nodo), cur = $(".cur", nodo);
  var ver = function (ev) {
    var x = ev.clientX - nodo.getBoundingClientRect().left, m = 0;
    pts.forEach(function (_, i) { if (Math.abs(X(i) - x) < Math.abs(X(m) - x)) m = i; });
    tip.hidden = false; tip.textContent = corta(pts[m].f) + ": " + fmt(pts[m].v);
    tip.style.left = Math.max(56, Math.min(W - 56, X(m))) + "px";
    if (!barras) { cur.setAttribute("x1", X(m)); cur.setAttribute("x2", X(m)); cur.setAttribute("visibility", "visible"); }
  };
  nodo.onpointermove = nodo.onpointerdown = ver;
  nodo.onpointerleave = function () { tip.hidden = true; cur.setAttribute("visibility", "hidden"); };
}
function dibujar() {
  var S = sesiones();
  if ($("#g-kilos")) {
    var sem = M.semanas(S), ks = Object.keys(sem).sort(), pts = [], k = ks[0], L = M.lunes(hoy());
    for (; k <= L; k = M.sumar(k, 7)) pts.push({ f:k, v:sem[k] ? sem[k].kilos : 0 });
    grafico($("#g-kilos"), pts.slice(-12), function (v) { return miles(v); }, true);
  }
  if ($("#g-peso")) grafico($("#g-peso"), G.lista("peso").sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; }).slice(-40).map(function (p) { return { f:p.fecha, v:p.kg }; }), function (v, eje) { return M.num(v) + (eje ? "" : " kg"); });
  var n = $("#g-ej");
  if (n) {
    var m = n.dataset.m, e = M.ej(ui.ej), por = {};
    M.historial(S, e.id).forEach(function (h) {
      var v = m === "peso" ? M.pesoMax(h.sets) : m === "rm" ? M.mejorRM(h.sets) : m === "kilos" ? M.kilos(h.sets) : Math.max.apply(null, h.sets.map(function (s) { return s.r; })), k = M.lunes(h.fecha);
      if (!(por[k] >= v)) por[k] = v;
    });
    var u = m === "reps" ? (e.u === "seg" ? " s" : " rep") : " kg";
    grafico(n, Object.keys(por).sort().slice(-26).map(function (k) { return { f:k, v:Math.round(por[k] * 10) / 10 }; }), function (v, eje) { return (v >= 1000 ? miles(v) : M.num(v)) + (eje ? "" : u); });
  }
}

/* ---------- pintar ---------- */
var VISTAS = { hoy:vHoy, rutinas:vRutinas, progreso:vProgreso, ejercicios:vEjercicios, sesion:vSesion, resumen:vResumen, ejercicio:vEjercicio, editar:vEditar };
var ICO = { hoy:'<path d="M2 12h20M6 6v12M9 8.5v7M18 6v12M15 8.5v7"/>', rutinas:'<path d="M5 6h14M5 12h14M5 18h9"/>', progreso:'<path d="M4 18l5.5-6 4 3.5L20 7M15 7h5v5"/>', ejercicios:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>' };
var pendiente = false;
function render(arriba) {
  pendiente = false;
  M.fijarPropios(G.lista("ej"));
  if (!VISTAS[ui.v]) ui.v = "hoy";
  var html = VISTAS[ui.v]();
  app.innerHTML = html;
  $("#nav").innerHTML = ["hoy","rutinas","progreso","ejercicios"].map(function (v) {
    var act = v === ui.v || (v === "rutinas" && ui.v === "editar") || (v === "progreso" && (ui.v === "ejercicio" || ui.v === "resumen"));
    return '<button data-a="ir" data-x="' + v + '"' + (act ? ' aria-current="page"' : "") + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + ICO[v] + '</svg>' + may(v) + '</button>';
  }).join("");
  guardarUi(); dibujar();
  if (arriba) scrollTo(0, 0);
}
function ir(v) { ui.v = v; $("#aviso").hidden = true; render(true); }
function escribiendo() { var a = document.activeElement; return dlg.open || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
function alCambiar(soloEstado) {
  if (soloEstado) { var n = $("#est"); if (n) n.textContent = TXT[G.estado()]; return; }
  if (escribiendo()) pendiente = true; else render();
}
document.addEventListener("focusout", function () { setTimeout(function () { if (pendiente && !escribiendo()) render(); }, 200); });

/* ---------- aviso con deshacer ---------- */
var tAviso;
function aviso(txt, deshacer) {
  var n = $("#aviso"); clearTimeout(tAviso);
  n.innerHTML = '<span></span>' + (deshacer ? '<button class="l">Deshacer</button>' : "");
  n.firstChild.textContent = txt; n.hidden = false;
  if (deshacer) n.lastChild.onclick = function () { n.hidden = true; deshacer(); };
  tAviso = setTimeout(function () { n.hidden = true; }, 7000);
}
function borrar(d, txt, luego) {
  d = copia(d); d.borrado = true; G.guardar(d);
  aviso(txt, function () { d = copia(d); delete d.borrado; G.guardar(d); render(); });
  if (luego) luego();
}

/* ---------- descanso ---------- */
var fin = 0, audio, latido;
function descansar(s) {
  if (!s) return;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
  fin = Date.now() + s * 1000; clearInterval(latido); latido = setInterval(tic, 250); tic();
}
function parar() { fin = 0; clearInterval(latido); $("#reloj").hidden = true; }
function tic() {
  var q = Math.ceil((fin - Date.now()) / 1000);
  if (q <= 0) {
    var tarde = q < -3; parar(); if (tarde) return;
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {}
    try { [0, 0.25].forEach(function (t) { var o = audio.createOscillator(), v = audio.createGain(); o.frequency.value = 880; v.gain.value = 0.25; o.connect(v); v.connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + 0.15); }); } catch (e) {}
    aviso("Descanso terminado. Dale a la próxima serie."); return;
  }
  $("#reloj").hidden = false; $("#reloj-n").textContent = Math.floor(q / 60) + ":" + String(q % 60).padStart(2, "0");
}

/* ---------- ventana ---------- */
function abrir(t, cue, cab) {
  dlg.innerHTML = '<div class="cab"><div class="fila entre"><h2>' + esc(t) + '</h2>' + boton("cerrar", "Cerrar", "l") + '</div>' + (cab || "") + '</div><div class="cue">' + cue + '</div>';
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
dlg.addEventListener("close", function () { if (pendiente) render(); });
var elegirEj = null;
function selector(t, grupo, fn) {
  ui.txt = ""; ui.grupo = grupo || ""; elegirEj = fn;
  abrir(t, '<div id="res" data-acc="tomar">' + filasEj("tomar") + '</div>' + boton("crearEj", "Crear un ejercicio propio", "l"), buscador());
}

/* ---------- acciones ---------- */
function donde() { /* la lista de ejercicios que se está editando: sesión o día de una rutina */
  var ses = ui.v === "sesion", d = G.ver(ses ? ui.ses : ui.plan);
  return { d:d, ses:ses, items:ses ? d.items : d.dias[ui.pd].items };
}
function itemNuevo(id, base) {
  var it, e = M.ej(id);
  if (base) { it = copia(base); it.ex = id; it.inc = e.inc; if ((e.u === "seg") !== (M.ej(base.ex).u === "seg")) { it = null; } }
  if (!it) it = M.receta(e, "A", { objetivo:(plan() || {}).objetivo || "hipertrofia", nivel:2 });
  delete it.sets; delete it.cal; delete it.rel;
  return it;
}
function vaciar(it) { it.sets = []; for (var i = 0; i < it.s; i++) it.sets.push({ p:null, r:null }); return it; }
function usarPlan(p, origen) {
  var d = { id:nid("plan"), tipo:"plan", n:p.n, objetivo:p.objetivo, origen:origen, dias:copia(p.dias) };
  G.guardar(d); activar(d.id); aviso("Listo: tu rutina ahora es " + d.n + ".");
}
function activar(id) { var a = copia(ajustes()); a.plan = id; G.guardar(a); ui.dia = null; ir("hoy"); }

var A = {
  ir:function (b) { ui.sem = null; ui.txt = ""; ui.grupo = ""; ir(b.dataset.x); },
  op:function (b) { var k = b.dataset.k, v = b.dataset.x, y = scrollY; if (k === "met") ui.met = v; else ui.op[k] = isNaN(v) ? v : +v; render(); scrollTo(0, y); var n = $('[data-k="' + k + '"][data-x="' + v + '"]'); if (n) n.focus({ preventScroll:true }); },
  objetivo:function (b) { ui.op.objetivo = b.dataset.x; ir("rutinas"); $("#armar").scrollIntoView(); },
  propia:function () { usarPlan(M.propia(), "propia"); },
  elegir:function (b) { var d = D.DIVISIONES.filter(function (x) { return x.id === b.dataset.x; })[0]; usarPlan(M.armar(d, ui.op), d.id); },
  activar:function (b) { activar(b.dataset.x); },
  borrarPlan:function (b) { borrar(G.ver(b.dataset.x), "Rutina borrada.", render); },
  editar:function (b) { ui.plan = b.dataset.x; ui.pd = 0; ir("editar"); },
  pd:function (b) { ui.pd = +b.dataset.x; render(); },
  dia:function (b) { ui.dia = +b.dataset.x; render(); },
  descarga:function () { var a = copia(ajustes()), L = M.lunes(hoy()); a.descarga = a.descarga === L ? null : L; G.guardar(a); render(); },
  empezar:function () {
    var p = plan(), i = diaQueToca(p), desc = ajustes().descarga === M.lunes(hoy()), x = { plan:p.id, dia:i };
    var items = ajustes().adaptar ? adaptar(p.dias[i].items, M.equipoDe(p.dias)).items : p.dias[i].items;
    if (!items.length) { aviso("Todos los ejercicios de este día cargan esa zona. Elegí otro día."); return; }
    if (desc) x.descarga = true;
    ui.dia = null; crearSesion(p.dias[i].n, desc ? items.map(mitad) : items, x);
  },
  sector:function (b) {
    if (enCurso()) { aviso("Terminá o descartá primero el entrenamiento abierto."); return; }
    var op = copia(ui.op), p = plan(); if (p) op.objetivo = p.objetivo;
    var d = M.armarDia(b.dataset.x, op, {}); crearSesion(d.n, ajustes().adaptar ? adaptar(d.items, op.equipo).items : d.items, {});
  },
  seguir:function () { ui.ses = enCurso().id; ir("sesion"); },
  salir:function () { ir("hoy"); },
  abrirSes:function (b) { ui.ses = b.dataset.x; ir("sesion"); },
  verEj:function (b) { ui.atras = ui.v; ui.ej = b.dataset.x; ir("ejercicio"); },
  atras:function () { ir(ui.atras && ui.atras !== "ejercicio" ? ui.atras : "ejercicios"); },
  todas:function () { ui.todas = true; render(); ui.todas = false; },
  sem:function (b) { ui.sem = b.dataset.x; render(true); },
  hecha:function (b) {
    var i = +b.dataset.e, j = +b.dataset.j, ses = G.ver(ui.ses), it = ses.items[i], s = it.sets[j], g = guiaDe(it, ses);
    if (valida(it, s)) { s.r = null; delete s.e; G.guardar(ses); pintarTarjeta(i); return; }
    if (lleva(it) && s.p == null) s.p = pesoPara(it, j, g);
    if (lleva(it) && !M.ej(it.ex).u && !(s.p > 0)) { faltaPeso(i, j); return; }
    if (!(s.r > 0)) s.r = (g.sets[Math.min(j, g.sets.length - 1)] || { r:it.min }).r;
    esfSel = { i:i, j:j };
    G.guardar(ses); pintarTarjeta(i); if (!ses.fin) descansar(it.desc);
    var n = $("#ej-" + i + ' .chk[data-j="' + j + '"]'); if (n) n.focus({ preventScroll:true });
  },
  cal:function (b) {
    var i = +b.dataset.e, p = +b.dataset.x, s = G.ver(ui.ses), it = s.items[i], c = it.cal || [], q = c.indexOf(p);
    if (q >= 0) c.splice(q, 1); else c.push(p);
    it.cal = c; G.guardar(s); b.setAttribute("aria-pressed", q < 0);
  },
  esf:function (b) {
    var i = +b.dataset.e, j = +b.dataset.j, v = +b.dataset.x, s = G.ver(ui.ses), x = s.items[i].sets[j];
    if (x.e === v) delete x.e; else x.e = v;
    G.guardar(s); $("#e-" + i + "-" + j).textContent = x.e == null ? "" : "+" + x.e;
    b.parentNode.querySelectorAll("button").forEach(function (n) { n.setAttribute("aria-pressed", +n.dataset.x === x.e); });
  },
  numSerie:function (b) { var i = +b.dataset.e, s = G.ver(ui.ses), j = +b.dataset.j; if (!valida(s.items[i], s.items[i].sets[j])) return; esfSel = { i:i, j:j }; $("#esf-" + i).innerHTML = esfHTML(s, i); },
  duele:function (b) {
    var e = M.ej(G.ver(ui.ses).items[+b.dataset.e].ex);
    abrir("¿Dónde te molesta?", '<p class="sub" style="margin-top:14px">Con ' + esc(e.n) + '. Queda marcado hasta que avises que pasó.</p><div id="zz">' + chipsZonas(molestias(), e.id) + '</div><p class="sub" style="margin-top:14px">Si es un dolor fuerte o repentino, cortá el ejercicio y consultá a un médico o kinesiólogo.</p>');
  },
  zona:function (b) {
    var a = copia(ajustes()), z = b.dataset.x, ex = b.dataset.ej, m = a.molestias || {}, y = scrollY, paso = false;
    var nuevo = ex && m[z] && (m[z].ej || []).indexOf(ex) < 0 && D.ZONAS[z].ej.indexOf(ex) < 0; /* zona ya marcada, ejercicio nuevo */
    if (!m[z] || nuevo) { m[z] = m[z] || { desde:hoy(), ej:[] }; if (ex && m[z].ej.indexOf(ex) < 0) m[z].ej.push(ex); }
    else {
      a.vueltas = a.vueltas || {};
      var corrige = m[z].desde === hoy(); /* marcada y sacada el mismo día: fue un error */
      if (!corrige) D.ZONAS[z].ej.concat(m[z].ej || []).forEach(function (id) { a.vueltas[id] = { desde:m[z].desde }; });
      delete m[z]; paso = corrige ? 1 : 2; if (!Object.keys(m).length) a.adaptar = false;
    }
    a.molestias = m; G.guardar(a);
    if (ui.v === "sesion") { var s = G.ver(ui.ses), k = Object.keys(m); if (!s.fin && k.length) { s.mol = k; G.guardar(s); } }
    if (dlg.open) { dlg.close(); }
    render(); scrollTo(0, y);
    aviso(paso ? (paso === 2 ? "Listo. Lo que evitaste vuelve con menos peso." : "Listo, zona desmarcada.") : "Marcado: " + D.ZONAS[z].n.toLowerCase() + ".");
  },
  adaptar:function () { var a = copia(ajustes()), y = scrollY; a.adaptar = !a.adaptar; G.guardar(a); render(); scrollTo(0, y); },
  relevo:function (b) {
    var i = +b.dataset.e, s = G.ver(ui.ses), viejo = s.items[i], id = b.dataset.x;
    var poner = function () { var n = copia(viejo); n = vaciar(itemNuevo(id, n)); n.s = viejo.s; return n; };
    if (M.hechas(viejo.sets, M.ej(viejo.ex)).length) { s.items.splice(i + 1, 0, poner()); viejo.rel = 1; } else s.items[i] = poner();
    var y = scrollY; G.guardar(s); render(); scrollTo(0, y);
  },
  masSerie:function (b) { var i = +b.dataset.e, s = G.ver(ui.ses); s.items[i].sets.push({ p:null, r:null }); G.guardar(s); pintarTarjeta(i); },
  menosSerie:function (b) { var i = +b.dataset.e, s = G.ver(ui.ses); if (s.items[i].sets.length > 1) { s.items[i].sets.pop(); G.guardar(s); pintarTarjeta(i); } },
  como:function (b) { var e = M.ej(G.ver(ui.ses).items[+b.dataset.e].ex); abrir(e.n, tecnica(e)); },
  cambiar:function (b) {
    var i = +b.dataset.e, w = donde();
    selector("Cambiar " + M.ej(w.items[i].ex).n, M.ej(w.items[i].ex).g, function (id) {
      var w = donde(), it = itemNuevo(id, w.items[i]); w.items[i] = w.ses ? vaciar(it) : it; G.guardar(w.d); render();
    });
  },
  sumarEj:function () { selector("Agregar ejercicio", "", function (id) { var w = donde(), it = itemNuevo(id); w.items.push(w.ses ? vaciar(it) : it); G.guardar(w.d); render(); }); },
  quitarEj:function (b) {
    var i = +b.dataset.e, w = donde(), it = w.items.splice(i, 1)[0], pd = ui.pd; G.guardar(w.d); render();
    aviso("Ejercicio quitado.", function () { var d = G.ver(w.d.id), l = w.ses ? d.items : d.dias[pd].items; l.splice(i, 0, it); G.guardar(d); render(); });
  },
  mover:function (b) { var i = +b.dataset.e, w = donde(), t = w.items[i]; w.items[i] = w.items[i - 1]; w.items[i - 1] = t; G.guardar(w.d); render(); },
  tomar:function (b) { dlg.close(); if (elegirEj) elegirEj(b.dataset.x); elegirEj = null; },
  terminar:function () {
    var s = G.ver(ui.ses);
    if (!avance(s).h) { aviso("Marcá al menos una serie antes de terminar."); return; }
    s.fin = true; G.guardar(s); parar(); ir("resumen");
  },
  borrarSes:function () { parar(); borrar(G.ver(ui.ses), "Sesión borrada.", function () { ir("hoy"); }); },
  pesoHoy:function () {
    var v = leer($("#pc").value); if (!(v > 20 && v < 400)) { aviso("Escribí tu peso en kilos, por ejemplo 80,5."); return; }
    G.guardar({ id:"peso-" + hoy(), tipo:"peso", fecha:hoy(), kg:v }); var y = scrollY; render(); scrollTo(0, y);
  },
  copiar:function () { navigator.clipboard.writeText(G.exportar()).then(function () { aviso("Datos copiados. Pegalos en una nota."); }, function () { $("#imp").value = G.exportar(); $("#imp").select(); aviso("Copiá el texto que quedó seleccionado."); }); },
  instalar:function () { INS.pedir(); },
  archivo:function () {
    INS.archivo(G.exportar(), "mi-rutina-" + hoy() + ".txt").then(function () {
      var a = copia(ajustes()), y = scrollY; a.copia = hoy(); G.guardar(a); render(); scrollTo(0, y); aviso("Copia guardada.");
    }, function (e) { if (!e || e.name !== "AbortError") aviso("No se pudo guardar la copia. Probá con Copiar mis datos."); });
  },
  importar:function () { try { var n = G.importar($("#imp").value); render(); aviso(n ? pl(n, "dato recuperado.", "datos recuperados.") : "No había nada nuevo en esa copia."); } catch (e) { aviso("Ese texto no es una copia de esta app."); } },
  crearEj:function () {
    abrir("Ejercicio propio", '<div class="cam"><label for="n-n">Nombre<input id="n-n"></label><label for="n-g">Músculo principal<select id="n-g">' + Object.keys(D.GRUPOS).map(function (g) { return '<option value="' + g + '"' + (g === ui.grupo ? " selected" : "") + '>' + D.GRUPOS[g] + '</option>'; }).join("") + '</select></label><label for="n-t">Cómo se mide<select id="n-t"><option value="">Peso y repeticiones</option><option value="lastre">Peso corporal, con peso extra opcional</option><option value="seg">Segundos</option></select></label><label for="n-i">Cuánto subís cada vez (kg)<input id="n-i" inputmode="decimal" value="2,5"></label></div>' + boton("guardarEj", "Guardar ejercicio", "b gr"));
  },
  guardarEj:function () {
    var n = $("#n-n").value.trim(), t = $("#n-t").value; if (!n) { $("#n-n").focus(); return; }
    var e = { id:nid("ej"), tipo:"ej", mio:1, n:n.slice(0, 80), g:$("#n-g").value, pat:"", eq:"gym", inc:t === "seg" ? 0 : leer($("#n-i").value) || 2.5, sec:[], co:"", er:"", niv:1 };
    if (t) e.u = t;
    G.guardar(e); M.fijarPropios(G.lista("ej")); dlg.close();
    if (elegirEj) { elegirEj(e.id); elegirEj = null; } else render();
    aviso("Ejercicio creado.");
  },
  borrarEj:function (b) { borrar(G.ver(b.dataset.x), "Ejercicio borrado.", function () { ir("ejercicios"); }); },
  cerrar:function () { elegirEj = null; dlg.close(); },
  mas30:function () { fin += 30000; tic(); }, saltar:parar
};
function faltaPeso(i, j) { var n = $("#p-" + i + "-" + j); n.classList.add("falta"); n.focus(); aviso("Anotá primero el peso."); }

document.addEventListener("click", function (ev) { var b = ev.target.closest("[data-a]"); if (b && A[b.dataset.a]) A[b.dataset.a](b); });

document.addEventListener("input", function (ev) {
  var n = ev.target, k = n.dataset.i, d; if (!k) return;
  if (k === "q" || k === "grupo") { ui[k === "q" ? "txt" : "grupo"] = n.value; var r = $("#res"); r.innerHTML = filasEj(r.dataset.acc); return; }
  if (k === "p" || k === "r") {
    var i = +n.dataset.e, j = +n.dataset.j; d = G.ver(ui.ses); var it = d.items[i], s = it.sets[j];
    s[k] = k === "r" ? (leer(n.value) == null ? null : Math.round(leer(n.value))) : leer(n.value);
    G.guardar(d); n.classList.remove("falta");
    var g = guiaDe(it, d);
    it.sets.forEach(function (x, q) {
      var c = $("#p-" + i + "-" + q), f = $("#r-" + i + "-" + q).closest(".set"), pp = pesoPara(it, q, g), ok = valida(it, x);
      if (c && c !== n) c.placeholder = pp == null ? "kg" : M.num(pp);
      f.classList.toggle("ok", ok); $(".chk", f).setAttribute("aria-pressed", ok);
    });
    var l = $('[data-lado="' + i + '"]'); if (l) l.textContent = porLado(pesoPara(it, j, g));
    var cl = $("#cal-" + i); if (cl && k === "p") cl.innerHTML = calHTML(d, i, g);
    if (!valida(it, s) && s.e != null) { delete s.e; $("#e-" + i + "-" + j).textContent = ""; }
    if (lleva(it)) { if (valida(it, s)) esfSel = { i:i, j:j }; $("#esf-" + i).innerHTML = esfHTML(d, i); }
    $("#cab").innerHTML = cabSesion(d);
  }
  if (k === "nota") { d = G.ver(ui.ses); d.nota = n.value; G.guardar(d); }
  if (k === "planN" && n.value.trim()) { d = G.ver(ui.plan); d.n = n.value.trim(); G.guardar(d); }
  if (k === "diaN" && n.value.trim()) { d = G.ver(ui.plan); d.dias[ui.pd].n = n.value.trim(); G.guardar(d); }
});

document.addEventListener("change", function (ev) {
  var n = ev.target, k = n.dataset.i, d;
  if (k === "r" && n.value) { /* escribió las repeticiones: completa el peso y arranca el descanso */
    var i = +n.dataset.e, j = +n.dataset.j; d = G.ver(ui.ses); var it = d.items[i], s = it.sets[j];
    if (lleva(it) && s.p == null) {
      s.p = pesoPara(it, j, guiaDe(it, d));
      if (s.p != null) { $("#p-" + i + "-" + j).value = M.num(s.p); G.guardar(d); n.dispatchEvent(new Event("input", { bubbles:true })); }
    }
    if (!valida(it, s)) { if (s.r > 0) { $("#p-" + i + "-" + j).classList.add("falta"); aviso("Falta el peso de esa serie."); } }
    else if (!d.fin) descansar(it.desc);
  }
  if (k === "p") { /* si había series con repeticiones esperando el peso, lo toman de acá */
    d = G.ver(ui.ses); var y = d.items[+n.dataset.e], gy = guiaDe(y, d), toca = false;
    y.sets.forEach(function (x, q) { if (x.r > 0 && x.p == null) { x.p = pesoPara(y, q, gy); toca = toca || x.p != null; if (x.p != null) $("#p-" + n.dataset.e + "-" + q).value = M.num(x.p); } });
    if (toca) { G.guardar(d); n.dispatchEvent(new Event("input", { bubbles:true })); }
  }
  if (k === "impF" && n.files[0]) n.files[0].text().then(function (t) { $("#imp").value = t; A.importar(); });
  if (k === "fecha") { d = G.ver(ui.ses); if (n.value && n.value <= hoy()) { d.fecha = n.value; G.guardar(d); render(); } }
  if (k === "it") {
    d = G.ver(ui.plan); var x = d.dias[ui.pd].items[+n.dataset.e], q = n.dataset.k, v = Math.round(leer(n.value) || 0);
    var tope = { s:12, min:300, max:300, desc:600 }[q];
    if (v < (q === "desc" ? 0 : 1) || v > tope) { n.value = x[q]; return; }
    x[q] = v; if (q === "min" && x.max < v) x.max = v; if (q === "max" && x.min > v) x.min = v;
    G.guardar(d); render();
  }
});
var ancho = innerWidth;
addEventListener("resize", function () { if (innerWidth !== ancho) { ancho = innerWidth; dibujar(); } });

/* Pasa lo guardado a los nombres nuevos, solo si la persona no lo había renombrado. */
G.iniciar(alCambiar, function (d) {
  var n = function (o, k) { if (o && Object.prototype.hasOwnProperty.call(D.ANTES, o[k])) o[k] = D.ANTES[o[k]]; };
  if (d.tipo === "ses") n(d, "nombre");
  if (d.tipo === "plan") { n(d, "n"); (d.dias || []).forEach(function (x) { n(x, "n"); }); }
});
var ab = enCurso();
if (ui.v === "sesion" && !G.ver(ui.ses)) ui.v = "hoy";
if (ab && ui.v === "sesion") ui.ses = ab.id;
render();
})();
