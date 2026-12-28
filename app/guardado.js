/* Guardado: todo queda primero en este dispositivo y después se sincroniza con la cuenta.
   Cada documento lleva `act` (cuándo se tocó); ante un choque gana el más reciente.
   Borrar deja una marca (`borrado`) para que se borre también en los otros dispositivos. */
var Guardado = (function () {
"use strict";
var CLAVE = "gym-docs", docs = {}, sucios = {}, enVuelo = {}, col = null, listo = false, reloj, alCambiar = function () {}, arreglar = function () {};
var estado = "local";

function local() { try { localStorage.setItem(CLAVE, JSON.stringify({ docs:docs, sucios:sucios })); } catch (e) { estado = "error"; } }

function poner(e) { if (estado !== e) { estado = e; alCambiar(true); } }

function subir() {
  clearTimeout(reloj);
  if (!col || !listo) return;
  Object.keys(sucios).forEach(function (id) {
    if (enVuelo[id]) return;
    var d = JSON.parse(JSON.stringify(docs[id]));
    enVuelo[id] = 1;
    poner("subiendo");
    col.doc(id).set(d).then(function () {
      delete enVuelo[id];
      if (docs[id].act === d.act) delete sucios[id];
      local();
      if (!Object.keys(sucios).length) poner("nube"); else programar(300);
    }, function (e) {
      delete enVuelo[id];
      if (e && /invalid|revoked|granted|disabled|removed|quota/.test(e.code)) { poner("error"); return; }
      poner("espera");
      programar(6000);
    });
  });
}
function programar(ms) { clearTimeout(reloj); reloj = setTimeout(subir, ms); }

function recibir(snap) {
  var cambio = false;
  snap.docs.forEach(function (s) {
    var d = s.data(), mio = docs[s.id];
    if (!d || !d.tipo) return;
    if (mio && (mio.act || 0) >= (d.act || 0)) return;
    docs[s.id] = JSON.parse(JSON.stringify(d)); arreglar(docs[s.id]);
    delete sucios[s.id];
    cambio = true;
  });
  if (!snap.metadata.fromCache && !listo) {
    listo = true;
    poner(Object.keys(sucios).length ? "subiendo" : "nube");
    subir();
  }
  if (cambio) { local(); alCambiar(false); }
}

/* arreglo: ajusta cada documento al leerlo, sin marcarlo como cambiado */
function iniciar(fn, arreglo) {
  alCambiar = fn; if (arreglo) arreglar = arreglo;
  try { var g = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (g && g.docs) { docs = g.docs; sucios = g.sucios || {}; Object.keys(docs).forEach(function (k) { arreglar(docs[k]); }); } } catch (e) {}
  var c = window.claude;
  if (!c || !c.use) return;
  estado = "conectando";
  Promise.all([c.use("db"), c.use("user")]).then(function (r) {
    if (!r[0] || !r[1]) { poner("local"); return; }
    return r[1].id().then(function (id) {
      if (!id) { poner("local"); return; }
      col = r[0].collection("data/users/" + id);
      col.onSnapshot(recibir, function () { col = null; poner("error"); });
      setTimeout(function () { if (!listo && estado === "conectando") poner("espera"); }, 10000);
    });
  }).catch(function () { poner("local"); });
}

return {
  iniciar:iniciar,
  estado:function () { return estado; },
  ver:function (id) { var d = docs[id]; return d && !d.borrado ? d : null; },
  lista:function (tipo) { return Object.keys(docs).map(function (k) { return docs[k]; }).filter(function (d) { return d.tipo === tipo && !d.borrado; }); },
  guardar:function (d) {
    d.act = Math.max(Date.now(), (d.act || 0) + 1);
    docs[d.id] = d; sucios[d.id] = 1; local(); programar(800);
    return d;
  },
  exportar:function () { return JSON.stringify({ app:"mi-rutina", docs:Object.keys(docs).map(function (k) { return docs[k]; }) }); },
  importar:function (txt) {
    var g = JSON.parse(txt), n = 0, self = this;
    if (g.app !== "mi-rutina" || !Array.isArray(g.docs)) throw new Error("formato");
    g.docs.forEach(function (d) {
      if (!d || !/^[\w-]{1,80}$/.test(d.id) || !d.tipo || (docs[d.id] && docs[d.id].act >= d.act && !docs[d.id].borrado)) return;
      arreglar(d); self.guardar(d); n++;
    });
    return n;
  }
};
})();
