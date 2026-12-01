/* Plataforma UGLM · capa móvil: marca las tablas anchas que no tienen un contenedor con desplazamiento propio,
   para que se deslicen dentro de sí mismas y la página no tenga desplazamiento horizontal. Solo en celulares. */
(function () {
  if (!window.matchMedia) return;
  const mq = window.matchMedia('(max-width: 760px)');
  function tieneScroll(el) {
    for (let p = el.parentElement, n = 0; p && n < 8; p = p.parentElement, n++) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'auto' || o === 'scroll') return true;
      if (p.classList && p.classList.contains('vista')) break;
    }
    return false;
  }
  function revisar(raiz) {
    if (!mq.matches) return;
    (raiz.querySelectorAll ? raiz.querySelectorAll('table:not(.m-scroll):not(.m-ok)') : []).forEach(function (t) {
      if (t.closest('.swal2-container')) return;
      if (tieneScroll(t)) t.classList.add('m-ok'); else t.classList.add('m-scroll');
    });
  }
  /* cuadrículas de varias columnas que no caben: pasan a una columna (formularios en una sola columna) */
  function columnas(raiz) {
    if (!mq.matches) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT, { acceptNode: function (n) { return n.tagName === 'TABLE' || n.tagName === 'SVG' || n.tagName === 'CANVAS' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    let n;
    while ((n = w.nextNode())) {
      if (n.classList.contains('m-1col') || !n.offsetParent) continue;
      const cs = getComputedStyle(n);
      if (cs.display.indexOf('grid') < 0) continue;
      const pistas = cs.gridTemplateColumns.split(' ').filter(Boolean).map(parseFloat);
      // no cabe, o alguna columna quedó demasiado angosta para su contenido
      if (pistas.length > 1 && (n.scrollWidth > n.clientWidth + 2 || pistas.some(function (x) { return x < 64; }) && pistas.some(function (x) { return x > 200; }))) n.classList.add('m-1col');
    }
  }
  let tm = null;
  function programar() { clearTimeout(tm); tm = setTimeout(function () { revisar(document.body); const v = document.querySelector('.content-area'); if (v) columnas(v); }, 250); }
  document.addEventListener('DOMContentLoaded', function () {
    revisar(document.body);
    new MutationObserver(programar).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  mq.addEventListener && mq.addEventListener('change', programar);
})();
