/* Solo en la versión instalable: botón de instalar, modo sin conexión y copias en archivo. */
var Instalar = (function () {
"use strict";
var aviso = null, listo = false, ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function puesta() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; }
function pintar() { var n = document.getElementById("instalar"); if (n) n.innerHTML = adentro(); }

function adentro() {
  if (puesta()) return "";
  return '<section><h2>Instalala en el celular</h2><p class="sub">' + (listo ? "Ya está guardada para usarse sin internet. " : "") + 'Queda con su ícono, como cualquier app.</p>' +
    (aviso ? '<div style="margin-top:14px"><button class="b gr" data-a="instalar">Instalar</button></div>'
      : ios ? '<p style="margin-top:12px">En Safari, tocá <b>Compartir</b> y después <b>Agregar a inicio</b>. Abrila siempre desde ese ícono: es donde quedan tus datos.</p>'
      : '<p style="margin-top:12px">En Chrome, abrí el menú de los tres puntos y tocá <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</p>') + '</section>';
}
addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); aviso = e; pintar(); });
addEventListener("appinstalled", function () { aviso = null; pintar(); });
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(function () {});
  navigator.serviceWorker.ready.then(function () {
    listo = true; pintar();
    /* la primera visita bajó la letra antes de que existiera el caché: se pide otra vez para guardarla */
    var css = document.querySelector('link[rel=stylesheet][href*="fonts.googleapis"]');
    var pedir = function () { fetch(css.href).then(function (r) { return r.text(); }).then(function (t) {
      var i = t.lastIndexOf("/* latin */"), u = t.slice(i < 0 ? 0 : i).match(/url\((https:[^)]+)\)/); if (u) fetch(u[1]);
    }).catch(function () {}); };
    if (navigator.serviceWorker.controller) pedir(); else navigator.serviceWorker.addEventListener("controllerchange", pedir, { once:true });
  });
}
/* le pide al celular que no borre los datos si le falta espacio */
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});

return {
  html:function () { return '<div id="instalar">' + adentro() + '</div>'; },
  pedir:function () { if (aviso) { aviso.prompt(); aviso.userChoice.then(function () { aviso = null; pintar(); }); } },
  /* comparte el archivo (Drive, WhatsApp, mail) o lo descarga */
  archivo:function (txt, nombre) {
    var f = new File([txt], nombre, { type:"text/plain" });
    if (navigator.canShare && navigator.canShare({ files:[f] }) && navigator.maxTouchPoints) return navigator.share({ files:[f], title:nombre });
    var a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nombre; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    return Promise.resolve();
  }
};
})();
