/* Plataforma UGLM · botón «Instalar app» (solo versión web / GitHub Pages).
   - Android / Chrome / Edge: usa la instalación nativa del navegador (beforeinstallprompt).
   - iPhone / iPad: muestra los pasos (Compartir › Agregar a inicio), porque Safari no permite instalar desde un botón.
   - Ya instalada (abierta como app): no se muestra nada. */
(function () {
  var diferido = null;
  var ua = navigator.userAgent || '';
  var esIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var esMovil = esIOS || /Android|Mobi/i.test(ua);
  var esSafari = esIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|GSA\//.test(ua);
  function instalada() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

  /* iPhone: al tocar un campo de menos de 16 px Safari agranda la página; se evita sin bloquear el zoom con dos dedos */
  if (esIOS) {
    var vp = document.querySelector('meta[name=viewport]');
    if (vp && !/maximum-scale/.test(vp.content)) vp.content += ', maximum-scale=1';
  }

  var css = '' +
    '#uglmInst{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:4000;display:none;align-items:center;gap:4px;' +
    'background:linear-gradient(110deg,#005E83,#0C6589 55%,#0F1D26);color:#fff;border-radius:999px;box-shadow:0 8px 24px rgba(15,29,38,.35);padding:4px 4px 4px 6px;font-family:inherit;max-width:calc(100vw - 24px)}' +
    '#uglmInst.on{display:flex}' +
    '#uglmInst .a{background:none;border:0;color:#fff;font:700 15px/1 inherit;font-family:inherit;display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:pointer;min-height:44px;white-space:nowrap}' +
    '#uglmInst .a img{width:26px;height:26px;border-radius:7px}' +
    '#uglmInst .x{background:rgba(255,255,255,.14);border:0;color:#fff;width:36px;height:36px;min-height:0!important;border-radius:50%;font-size:18px;cursor:pointer;margin:0!important}' +
    '#tbInstalar{display:none}#tbInstalar.on{display:flex}' +
    '#uglmInstMd{position:fixed;inset:0;z-index:4100;background:rgba(15,29,38,.55);display:none;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom))}' +
    '#uglmInstMd.on{display:flex}' +
    '#uglmInstMd .c{background:#fff;color:#0F1D26;border-radius:16px;max-width:420px;width:100%;padding:18px 18px 14px;font-size:15px;line-height:1.45;box-shadow:0 18px 40px rgba(0,0,0,.3)}' +
    '#uglmInstMd h3{margin:0 0 4px;font-size:18px!important;color:#005E83;display:flex;align-items:center;gap:10px}' +
    '#uglmInstMd h3 img{width:40px;height:40px;border-radius:10px}' +
    '#uglmInstMd ol{margin:10px 0 6px;padding-left:22px}#uglmInstMd li{margin:6px 0}' +
    '#uglmInstMd .ic{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;border-radius:6px;background:#E5F1F7;color:#005E83;font-weight:800;padding:0 6px;vertical-align:middle}' +
    '#uglmInstMd .n{font-size:13px;color:#64748B;margin:6px 0 0}' +
    '#uglmInstMd .ok{display:block;width:100%;margin-top:12px;border:0;border-radius:10px;background:#005E83;color:#fff;font:700 15px inherit;font-family:inherit;min-height:46px;cursor:pointer}';

  function pasos() {
    if (esIOS && !esSafari) return '<p>Para instalarla en el iPhone, abra esta página en <b>Safari</b>:</p><ol>' +
      '<li>Toque <span class="ic">⋯</span> o <span class="ic">⬆</span> y elija <b>Abrir en Safari</b> (o copie la dirección <b>' + location.host + '</b> en Safari).</li>' +
      '<li>En Safari toque <span class="ic">⬆</span> <b>Compartir</b>.</li><li>Elija <b>Agregar a inicio</b> y luego <b>Agregar</b>.</li></ol>';
    if (esIOS) return '<ol><li>Toque <span class="ic">⬆</span> <b>Compartir</b> (abajo en el iPhone, arriba en el iPad).</li>' +
      '<li>Deslice y elija <b>Agregar a inicio</b> <span class="ic">＋</span>.</li><li>Toque <b>Agregar</b>. El ícono <b>UGLM</b> queda en la pantalla de inicio.</li></ol>' +
      '<p class="n">Si no aparece «Agregar a inicio», toque «Editar acciones» al final de la lista y actívelo.</p>';
    if (/Android/i.test(ua)) return '<ol><li>Toque el menú <span class="ic">⋮</span> del navegador (arriba a la derecha).</li>' +
      '<li>Elija <b>Instalar aplicación</b> o <b>Agregar a la pantalla principal</b>.</li><li>Confirme con <b>Instalar</b>.</li></ol>' +
      '<p class="n">Funciona en Chrome, Edge y Samsung Internet. En otro navegador, abra la página en Chrome.</p>';
    return '<ol><li>En Chrome o Edge, haga clic en el ícono <span class="ic">⊕</span> al final de la barra de direcciones,</li>' +
      '<li>o en el menú <span class="ic">⋮</span> elija <b>Instalar UGLM</b> / <b>Aplicaciones › Instalar este sitio como aplicación</b>.</li></ol>';
  }
  function modal() {
    var m = document.getElementById('uglmInstMd');
    m.querySelector('.p').innerHTML = pasos();
    m.classList.add('on');
  }
  function instalar() {
    if (diferido) {
      var d = diferido; diferido = null;
      d.prompt();
      (d.userChoice || Promise.resolve({})).then(function (r) { if (r && r.outcome === 'accepted') ocultar(); else pintar(); });
      return;
    }
    modal();
  }
  function ocultar() {
    ['uglmInst', 'tbInstalar'].forEach(function (id) { var e = document.getElementById(id); if (e) e.classList.remove('on'); });
  }
  function pintar() {
    if (instalada()) return ocultar();
    var puede = !!diferido || esMovil;
    var b = document.getElementById('tbInstalar'); if (b) b.classList.toggle('on', puede);
    var p = document.getElementById('uglmInst'), login = document.getElementById('loginView');
    var enLogin = login && !login.classList.contains('hidden') && login.offsetParent !== null;
    if (p) p.classList.toggle('on', puede && enLogin && leer('uglm_inst_x') !== '1');
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); diferido = e; pintar(); });
  window.addEventListener('appinstalled', function () { diferido = null; ocultar(); });
  window.UGLM_INSTALAR = instalar;

  document.addEventListener('DOMContentLoaded', function () {
    if (instalada()) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var ic = 'icons/icon-192.png';
    var p = document.createElement('div'); p.id = 'uglmInst';
    p.innerHTML = '<button type="button" class="a"><img src="' + ic + '" alt="">📲 Instalar app en este equipo</button><button type="button" class="x" title="Ocultar" aria-label="Ocultar">×</button>';
    p.querySelector('.a').onclick = instalar;
    p.querySelector('.x').onclick = function () { guardar('uglm_inst_x', '1'); p.classList.remove('on'); };
    document.body.appendChild(p);
    var m = document.createElement('div'); m.id = 'uglmInstMd';
    m.innerHTML = '<div class="c" role="dialog" aria-modal="true"><h3><img src="' + ic + '" alt="">Instalar UGLM</h3>' +
      '<div style="font-size:13.5px;color:#475569">Queda como una app más, con su ícono, a pantalla completa. Se usa con el mismo usuario y clave.</div>' +
      '<div class="p"></div><button type="button" class="ok">Entendido</button></div>';
    m.onclick = function (e) { if (e.target === m || e.target.classList.contains('ok')) m.classList.remove('on'); };
    document.body.appendChild(m);
    /* botón en la barra superior (junto a ⟳ Actualizar) */
    var act = document.querySelector('.tb-user');
    if (act && act.parentNode) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'tbInstalar'; b.className = 'tb-ic'; b.title = 'Instalar la app en este equipo'; b.innerHTML = '<span>📲</span>';
      b.onclick = instalar; act.parentNode.insertBefore(b, act);
    }
    pintar();
    var login = document.getElementById('loginView');
    if (login) new MutationObserver(pintar).observe(login, { attributes: true, attributeFilter: ['class', 'style'] });
  });
})();
