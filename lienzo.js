'use strict';
// Lienzo: pizarra en blanco para escribir y dibujar.
// Los trazos se guardan como vectores en "unidades virtuales" (el ancho del lienzo = 1000),
// así se conservan al cambiar de sección, redimensionar la ventana o abrir/cerrar el menú.
// Mover, cambiar de tamaño y borrar objetos se guardan como "operaciones" para poder deshacerlas.
const Lienzo = (() => {
  const V = 1000;
  const FUENTE = 'Aptos, "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif';
  const PLUMAS = ['#111827', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];
  const MARCAS = ['#facc15', '#fb923c', '#f472b6', '#4ade80', '#22d3ee', '#60a5fa', '#c084fc', '#ef4444', '#ffffff', '#111827'];
  const FONDOS = [['#ffffff', 'Blanco'], ['#fff8e1', 'Crema'], ['#e5e7eb', 'Gris'], ['#1f3d36', 'Pizarra verde'], ['#0f172a', 'Azul noche'], ['#000000', 'Negro']];
  const TRAMAS = ['liso', 'cuadricula', 'rayas'];
  const TRAMAS_NOMBRE = { liso: 'Fondo liso', cuadricula: 'Cuadrícula', rayas: 'Rayas' };
  const PASO = 40; // separación de la cuadrícula / rayas (unidades virtuales)
  const TR = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const ICONOS = {
    selec: '<path d="M7 2v16l4.2-4 2.8 6.5 2.3-1-2.8-6.4H19z"/>',
    lapiz: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>',
    marcador: '<path d="M6 14l3 3v5h6v-5l3-3V9H6v5zm5-12h2v3h-2V2zM3.5 5.88l1.41-1.41 2.12 2.12L5.62 8 3.5 5.88zm13.46.71 2.12-2.12 1.41 1.41L18.38 8l-1.42-1.41z"/>',
    goma: '<path d="M16.24 3.56l4.95 4.94c.78.79.78 2.05 0 2.84L12 20.53a4.008 4.008 0 0 1-5.66 0L2.81 17c-.78-.79-.78-2.05 0-2.84l10.6-10.6c.79-.78 2.05-.78 2.83 0zM4.22 15.58l3.54 3.53c.78.79 2.04.79 2.83 0l3.53-3.53-4.95-4.95-4.95 4.95z"/>',
    texto: '<path d="M5 4v3h5.5v12h3V7H19V4z"/>',
    linea: '<path ' + TR + ' d="M5 19L19 5"/>',
    flecha: '<path ' + TR + ' d="M5 19L19 5M10 5h9v9"/>',
    rect: '<rect ' + TR + ' x="4" y="6" width="16" height="12" rx="1.5"/>',
    elipse: '<ellipse ' + TR + ' cx="12" cy="12" rx="9" ry="6.5"/>',
    deshacer: '<path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/>',
    rehacer: '<path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z"/>',
    borrar: '<path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>',
    guardar: '<path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>',
    ampliar: '<path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>',
    reducir: '<path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>',
    trama: '<path d="M3 3v18h18V3H3zm8 16H5v-6h6v6zm0-8H5V5h6v6zm8 8h-6v-6h6v6zm0-8h-6V5h6v6z"/>'
  };
  const HERRAMIENTAS = [['selec', 'Seleccionar (mover, cambiar de tamaño o borrar)'], ['lapiz', 'Lápiz'], ['marcador', 'Subrayador'], ['goma', 'Goma'], ['texto', 'Texto'], ['linea', 'Línea'], ['flecha', 'Flecha'], ['rect', 'Rectángulo'], ['elipse', 'Elipse']];
  const EXTRAS = new Set(['selec', 'texto', 'linea', 'flecha', 'rect', 'elipse']); // se ocultan en el modo ampliado
  const OPS = new Set(['c', 'm', 'z', 'b']); // borrar todo, mover, escalar, borrar objeto

  // Estado que se conserva mientras la app está abierta
  const E = { trazos: [], rehacer: [], herr: 'lapiz', vivo: null, id: null, edit: null, amplio: false, pop: null, sel: null, arr: null };
  let ui = null;
  let guardarT, guardarDT = 0, avisoGrande = false, cargado = false;

  const ic = (cuerpo) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + cuerpo + '</svg>'; return t.content.firstChild; };
  const lum = (hex) => (parseInt(hex.slice(1, 3), 16) * 0.299 + parseInt(hex.slice(3, 5), 16) * 0.587 + parseInt(hex.slice(5, 7), 16) * 0.114) / 255;
  const ajustes = () => datos.lienzo;
  const guardarAjustes = () => { clearTimeout(guardarT); guardarT = setTimeout(() => guardar(), 400); };
  const colorDe = (k) => (k === 'marcador' ? ajustes().colorMarcador : ajustes().color);
  // El lápiz y el subrayador comparten grosor; la goma y el texto tienen el suyo
  const claveGrosor = () => (E.herr === 'goma' ? 'grosorGoma' : E.herr === 'texto' ? 'tamTexto' : 'grosor');
  const gDe = (herr) => ajustes()[herr === 'goma' ? 'grosorGoma' : 'grosor'];
  const anchoDe = (herr, g) => (herr === 'marcador' ? g * 3 + 4 : herr === 'goma' ? g * 3 + 6 : g);
  const tamTexto = (v) => 8 + v * 4;

  /* ---------- Guardado automático del dibujo ---------- */
  // Se guarda dentro de los datos de la app (hasta ~2 MB) para recuperarlo al volver a abrirla
  function guardarDibujoYa() {
    clearTimeout(guardarDT); guardarDT = 0;
    const lista = E.trazos.slice(inicioVisible()), idx = new Map(lista.map((o, i) => [o, i]));
    const copia = lista.map((o) => (OPS.has(o.t) ? Object.assign({}, o, { ref: idx.has(o.ref) ? idx.get(o.ref) : -1 }) : o));
    const s = lista.length ? JSON.stringify(copia, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)) : null;
    if (s && s.length > 2e6) {
      if (!avisoGrande) { avisoGrande = true; toast('El dibujo es muy grande para guardarse al cerrar la app. Guárdalo como imagen.'); }
      return;
    }
    datos.lienzoDibujo = s; guardar();
  }
  const guardarDibujo = () => { clearTimeout(guardarDT); guardarDT = setTimeout(guardarDibujoYa, 1500); };
  function cargarDibujo() {
    const s = datos.lienzoDibujo;
    if (typeof s !== 'string' || !s) return;
    try {
      const arr = JSON.parse(s);
      if (!Array.isArray(arr)) return;
      for (const o of arr) {
        if (!o || !['p', 'f', 'x', 'm', 'z', 'b'].includes(o.t)) throw new Error('formato');
        if (OPS.has(o.t)) { o.ref = arr[o.ref]; if (!o.ref || OPS.has(o.ref.t)) throw new Error('ref'); }
      }
      E.trazos = arr; E.rehacer = [];
    } catch (err) { E.trazos = []; }
  }
  window.addEventListener('beforeunload', () => { if (guardarDT) guardarDibujoYa(); });

  /* ---------- Dibujo ---------- */
  function dibujar(ctx, o) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (o.t === 'p') {
      ctx.globalCompositeOperation = o.m === 'goma' ? 'destination-out' : 'source-over';
      ctx.globalAlpha = o.m === 'marcador' ? 0.38 : 1;
      ctx.strokeStyle = ctx.fillStyle = o.c; ctx.lineWidth = o.w;
      const p = o.pts;
      ctx.beginPath();
      if (p.length <= 2) { ctx.arc(p[0], p[1], o.w / 2, 0, Math.PI * 2); ctx.fill(); }
      else {
        ctx.moveTo(p[0], p[1]);
        for (let i = 2; i < p.length - 2; i += 2) ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
        ctx.lineTo(p[p.length - 2], p[p.length - 1]);
        ctx.stroke();
      }
    } else if (o.t === 'f') {
      ctx.strokeStyle = o.c; ctx.lineWidth = o.w;
      const { x1, y1, x2, y2 } = o;
      ctx.beginPath();
      if (o.k === 'linea' || o.k === 'flecha') {
        ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        if (o.k === 'flecha') {
          const a = Math.atan2(y2 - y1, x2 - x1), L = Math.max(14, o.w * 4);
          ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45));
          ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45));
        }
      } else if (o.k === 'rect') ctx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
      else ctx.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (o.t === 'x') {
      ctx.fillStyle = o.c; ctx.font = o.s + 'px ' + FUENTE; ctx.textBaseline = 'top';
      o.txt.split('\n').forEach((l, i) => ctx.fillText(l, o.x, o.y + i * o.s * 1.25));
    }
    ctx.restore();
  }

  /* Las operaciones (mover, escalar, borrar) se aplican en orden sobre los objetos originales */
  const inicioVisible = () => { for (let i = E.trazos.length - 1; i >= 0; i--) if (E.trazos[i].t === 'c') return i + 1; return 0; };
  function matrices() {
    const M = new Map(), borr = new Set();
    for (let i = inicioVisible(); i < E.trazos.length; i++) {
      const o = E.trazos[i];
      if (o.t === 'm') { const m = M.get(o.ref) || [1, 0, 0]; M.set(o.ref, [m[0], m[1] + o.dx, m[2] + o.dy]); }
      else if (o.t === 'z') { const m = M.get(o.ref) || [1, 0, 0]; M.set(o.ref, [m[0] * o.k, o.k * (m[1] - o.px) + o.px, o.k * (m[2] - o.py) + o.py]); }
      else if (o.t === 'b') borr.add(o.ref);
    }
    return { M, borr };
  }
  const matrizDe = (o) => matrices().M.get(o) || [1, 0, 0];
  function pintarLista(ctx, excluir) {
    const { M, borr } = matrices();
    for (let i = inicioVisible(); i < E.trazos.length; i++) {
      const o = E.trazos[i];
      if (OPS.has(o.t) || o === excluir || borr.has(o)) continue;
      const m = M.get(o);
      if (m) { ctx.save(); ctx.transform(m[0], 0, 0, m[0], m[1], m[2]); dibujar(ctx, o); ctx.restore(); } else dibujar(ctx, o);
    }
  }
  function visibles() {
    const { M, borr } = matrices(), r = [];
    for (let i = inicioVisible(); i < E.trazos.length; i++) {
      const o = E.trazos[i];
      if (OPS.has(o.t) || borr.has(o) || (o.t === 'p' && o.m === 'goma')) continue;
      r.push({ o, m: M.get(o) || [1, 0, 0] });
    }
    return r;
  }

  /* ---------- Selección ---------- */
  function cajaDe(o) { // en coordenadas del propio objeto
    if (o.t === 'p') {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < o.pts.length; i += 2) { x0 = Math.min(x0, o.pts[i]); x1 = Math.max(x1, o.pts[i]); y0 = Math.min(y0, o.pts[i + 1]); y1 = Math.max(y1, o.pts[i + 1]); }
      const r = o.w / 2; return [x0 - r, y0 - r, x1 + r, y1 + r];
    }
    if (o.t === 'f') {
      const r = o.w / 2 + (o.k === 'flecha' ? Math.max(14, o.w * 4) * 0.6 : 0);
      return [Math.min(o.x1, o.x2) - r, Math.min(o.y1, o.y2) - r, Math.max(o.x1, o.x2) + r, Math.max(o.y1, o.y2) + r];
    }
    const c = ui.cache.getContext('2d'), ls = o.txt.split('\n');
    c.save(); c.font = o.s + 'px ' + FUENTE;
    const w = Math.max(...ls.map((l) => c.measureText(l).width));
    c.restore();
    return [o.x, o.y, o.x + w, o.y + ls.length * o.s * 1.25];
  }
  const cajaVista = (o, m) => { const b = cajaDe(o); return [m[0] * b[0] + m[1], m[0] * b[1] + m[2], m[0] * b[2] + m[1], m[0] * b[3] + m[2]]; };
  function cajaSel() { // caja de la selección (con margen) y su esquina sin margen
    const o = E.sel, m = E.arr && E.arr.o === o ? E.arr.live : matrizDe(o), b = cajaVista(o, m), p = 5 / ui.k;
    return [b[0] - p, b[1] - p, b[2] + p, b[3] + p, b];
  }
  const distSeg = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };
  function tocaA(o, px, py, tol) {
    if (o.t === 'p') {
      const p = o.pts;
      if (p.length <= 2) return Math.hypot(px - p[0], py - p[1]) <= o.w / 2 + tol;
      for (let i = 0; i < p.length - 2; i += 2) if (distSeg(px, py, p[i], p[i + 1], p[i + 2], p[i + 3]) <= o.w / 2 + tol) return true;
      return false;
    }
    if (o.t === 'f') {
      const lim = o.w / 2 + tol;
      if (o.k === 'linea' || o.k === 'flecha') return distSeg(px, py, o.x1, o.y1, o.x2, o.y2) <= lim;
      if (o.k === 'rect') {
        const x0 = Math.min(o.x1, o.x2), x1 = Math.max(o.x1, o.x2), y0 = Math.min(o.y1, o.y2), y1 = Math.max(o.y1, o.y2);
        const dx = Math.max(x0 - px, 0, px - x1), dy = Math.max(y0 - py, 0, py - y1);
        const d = dx || dy ? Math.hypot(dx, dy) : Math.min(px - x0, x1 - px, py - y0, y1 - py);
        return d <= lim;
      }
      const cx = (o.x1 + o.x2) / 2, cy = (o.y1 + o.y2) / 2, a = Math.abs(o.x2 - o.x1) / 2, b = Math.abs(o.y2 - o.y1) / 2;
      if (a < 1 || b < 1) return Math.hypot(px - cx, py - cy) <= Math.max(a, b) + lim;
      return Math.abs(Math.hypot((px - cx) / a, (py - cy) / b) - 1) * Math.min(a, b) <= lim;
    }
    const b = cajaDe(o);
    return px >= b[0] - tol && px <= b[2] + tol && py >= b[1] - tol && py <= b[3] + tol;
  }
  function tocar(x, y) {
    const v = visibles(), tolPx = 10 / ui.k;
    for (let i = v.length - 1; i >= 0; i--) {
      const { o, m } = v[i];
      if (tocaA(o, (x - m[1]) / m[0], (y - m[2]) / m[0], tolPx / m[0])) return v[i];
    }
    return null;
  }
  function dibujarSel(c) {
    const [x0, y0, x1, y1] = cajaSel(), k = ui.k;
    c.save();
    c.lineWidth = 2 / k; c.strokeStyle = '#3b82f6'; c.setLineDash([7 / k, 5 / k]);
    c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.setLineDash([]);
    const hs = 8 / k;
    c.fillStyle = '#ffffff'; c.fillRect(x1 - hs, y1 - hs, 2 * hs, 2 * hs); c.strokeRect(x1 - hs, y1 - hs, 2 * hs, 2 * hs);
    const r = 11 / k, q = r * 0.42;
    c.beginPath(); c.arc(x1, y0, r, 0, Math.PI * 2); c.fillStyle = '#ef4444'; c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2 / k; c.beginPath();
    c.moveTo(x1 - q, y0 - q); c.lineTo(x1 + q, y0 + q); c.moveTo(x1 + q, y0 - q); c.lineTo(x1 - q, y0 + q); c.stroke();
    c.restore();
  }

  /* ---------- Lienzos de trabajo ---------- */
  function ctxCache() {
    const c = ui.cache.getContext('2d');
    c.setTransform(ui.dpr * ui.k, 0, 0, ui.dpr * ui.k, 0, 0);
    return c;
  }
  function reconstruirEn(cv, excluir) {
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(ui.dpr * ui.k, 0, 0, ui.dpr * ui.k, 0, 0);
    pintarLista(c, excluir);
  }
  const reconstruir = () => reconstruirEn(ui.cache, null);
  function pintar() {
    if (!ui) return;
    if (E.sel && !E.arr && !visibles().some((v) => v.o === E.sel)) E.sel = null;
    const c = ui.canvas.getContext('2d'), A = E.arr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ui.canvas.width, ui.canvas.height);
    c.drawImage(A ? ui.cache2 : ui.cache, 0, 0);
    c.setTransform(ui.dpr * ui.k, 0, 0, ui.dpr * ui.k, 0, 0);
    if (A) { c.save(); c.transform(A.live[0], 0, 0, A.live[0], A.live[1], A.live[2]); dibujar(c, A.o); c.restore(); }
    if (E.vivo) dibujar(c, E.vivo);
    if (E.sel && E.herr === 'selec') dibujarSel(c);
  }
  let raf = 0;
  const programar = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; pintar(); }); };

  function confirmar(o) {
    E.trazos.push(o); E.rehacer.length = 0;
    if (OPS.has(o.t)) reconstruir(); else dibujar(ctxCache(), o);
    pintar(); refrescar(); guardarDibujo();
  }
  function deshacer() {
    cerrarTexto();
    if (!E.trazos.length) return;
    E.rehacer.push(E.trazos.pop()); reconstruir(); pintar(); refrescar(); Sonido.tic(); guardarDibujo();
  }
  function rehacer() {
    cerrarTexto();
    if (!E.rehacer.length) return;
    E.trazos.push(E.rehacer.pop()); reconstruir(); pintar(); refrescar(); Sonido.tic(); guardarDibujo();
  }
  function borrarTodo() {
    cerrarTexto(); E.sel = null;
    if (E.trazos.length === inicioVisible()) { toast('El lienzo ya está vacío'); return; }
    confirmar({ t: 'c' }); Sonido.ok(); toast('Lienzo borrado · Ctrl+Z para recuperarlo');
  }

  /* ---------- Fondo, tamaño y texto ---------- */
  function aplicarFondo() {
    if (!ui) return;
    const L = ajustes(), t = ui.tab.style;
    t.backgroundColor = L.fondo;
    const lc = lum(L.fondo) > 0.5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.14)';
    const p = PASO * ui.k;
    if (L.trama === 'cuadricula') {
      t.backgroundImage = 'linear-gradient(' + lc + ' 1px, transparent 1px), linear-gradient(90deg, ' + lc + ' 1px, transparent 1px)';
      t.backgroundSize = p + 'px ' + p + 'px';
    } else if (L.trama === 'rayas') {
      t.backgroundImage = 'linear-gradient(' + lc + ' 1px, transparent 1px)';
      t.backgroundSize = '100% ' + p + 'px';
    } else { t.backgroundImage = 'none'; }
  }
  function ajustar() {
    if (!ui || !ui.tab.isConnected) return;
    const r = ui.tab.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ui.dpr = dpr; ui.cw = r.width; ui.ch = r.height; ui.k = r.width / V;
    for (const c of [ui.canvas, ui.cache, ui.cache2]) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    aplicarFondo(); reconstruir(); pintar();
  }

  function abrirTexto(x, y, previo) {
    const L = ajustes(), s = previo ? previo.s : tamTexto(L.tamTexto), col = previo ? previo.c : L.color;
    const ta = h('textarea', { class: 'lienzo-texto', wrap: 'off', rows: '1', spellcheck: 'false', 'aria-label': 'Escribe el texto' });
    ta.style.left = x * ui.k + 'px'; ta.style.top = y * ui.k + 'px';
    ta.style.fontSize = s * ui.k + 'px'; ta.style.color = col;
    if (previo) ta.value = previo.txt;
    const medir = () => {
      const ls = ta.value.split('\n');
      ta.style.width = Math.max(8, Math.max(...ls.map((l) => l.length)) + 2) + 'ch';
      ta.style.height = ls.length * 1.25 + 'em';
    };
    ta.addEventListener('input', medir);
    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); cerrarTexto(); }
    });
    ta.addEventListener('blur', () => { if (E.edit && E.edit.ta === ta) cerrarTexto(); });
    E.edit = { ta, x, y, s, c: col, medir };
    ui.tab.append(ta); medir();
    setTimeout(() => { ta.focus(); if (previo) ta.select(); }, 20);
  }
  let ultToque = { o: null, t: 0 };
  function cerrarTexto() {
    const t = E.edit;
    if (!t) return;
    E.edit = null;
    const txt = t.ta.value.replace(/\s+$/, '');
    t.ta.remove();
    if (txt.trim()) confirmar({ t: 'x', c: t.c, s: t.s, x: t.x, y: t.y, txt });
  }

  /* ---------- Guardar como imagen ---------- */
  function guardarPNG() {
    cerrarTexto();
    const L = ajustes();
    const W = Math.max(1920, ui.canvas.width), s = W / V, H = Math.round((ui.ch / ui.cw) * W);
    const crear = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const out = crear(), o = out.getContext('2d');
    o.fillStyle = L.fondo; o.fillRect(0, 0, W, H);
    if (L.trama !== 'liso') {
      o.strokeStyle = lum(L.fondo) > 0.5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.14)'; o.lineWidth = Math.max(1, s);
      o.beginPath();
      for (let y = 0; y <= H; y += PASO * s) { o.moveTo(0, y + 0.5); o.lineTo(W, y + 0.5); }
      if (L.trama === 'cuadricula') for (let x = 0; x <= W; x += PASO * s) { o.moveTo(x + 0.5, 0); o.lineTo(x + 0.5, H); }
      o.stroke();
    }
    const capa = crear(), c = capa.getContext('2d');
    c.setTransform(s, 0, 0, s, 0, 0);
    pintarLista(c, null);
    o.drawImage(capa, 0, 0);
    out.toBlob((b) => {
      if (!b) { toast('No se pudo crear la imagen'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'lienzo-' + iso(new Date()) + '.png';
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      Sonido.ok(); toast('Imagen del lienzo guardada');
    }, 'image/png');
  }

  /* ---------- Puntero ---------- */
  const pos = (e) => { const r = ui.canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * V, ((e.clientY - r.top) / r.width) * V]; };
  // Anillo que sigue al puntero: marca el tamaño real del trazo y se ve sobre cualquier fondo
  function moverGoma(e) {
    const g = ui.goma;
    if (e.pointerType === 'touch' || E.herr === 'texto' || E.herr === 'selec') { g.style.display = 'none'; return; }
    const L = ajustes();
    let d = 14, fondo = 'transparent';
    if (E.herr === 'goma') d = anchoDe('goma', gDe('goma')) * ui.k;
    else if (E.herr === 'lapiz') { d = L.grosor * ui.k; fondo = L.color; }
    else if (E.herr === 'marcador') { d = anchoDe('marcador', L.grosor) * ui.k; fondo = 'color-mix(in srgb, ' + L.colorMarcador + ' 45%, transparent)'; }
    d = Math.max(d, 9);
    const r = ui.tab.getBoundingClientRect();
    g.style.display = 'block'; g.style.width = g.style.height = d + 'px'; g.style.background = fondo;
    g.style.transform = 'translate(' + (e.clientX - r.left - d / 2) + 'px,' + (e.clientY - r.top - d / 2) + 'px)';
  }
  function alBajar(e) {
    if (E.id != null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    cerrarTexto();
    const [x, y] = pos(e), L = ajustes();
    if (E.herr === 'texto') { abrirTexto(x, y); return; }
    const capturar = () => { E.id = e.pointerId; try { ui.canvas.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } };
    if (E.herr === 'selec') {
      const empezar = (modo) => {
        capturar();
        const o = E.sel, base = matrizDe(o), b = cajaVista(o, base);
        E.arr = { modo, o, base, live: base.slice(), x0: x, y0: y, ax: b[0], ay: b[1], k: 1 };
        reconstruirEn(ui.cache2, o); pintar();
      };
      if (E.sel) {
        const c = cajaSel();
        if (Math.hypot(x - c[2], y - c[1]) < 16 / ui.k) { const o = E.sel; E.sel = null; Sonido.tic(); confirmar({ t: 'b', ref: o }); return; }
        if (Math.hypot(x - c[2], y - c[3]) < 16 / ui.k) { empezar('escala'); return; }
      }
      const t = tocar(x, y);
      if (!t) { E.sel = null; pintar(); return; }
      const ahora = Date.now();
      if (t.o.t === 'x' && ultToque.o === t.o && ahora - ultToque.t < 450) { // doble clic en un texto: editarlo
        ultToque = { o: null, t: 0 };
        const o = t.o, m = t.m;
        E.sel = null; confirmar({ t: 'b', ref: o });
        abrirTexto(m[0] * o.x + m[1], m[0] * o.y + m[2], { txt: o.txt, s: o.s * m[0], c: o.c });
        return;
      }
      ultToque = { o: t.o, t: ahora };
      E.sel = t.o; empezar('mover');
      return;
    }
    capturar();
    if (['lapiz', 'marcador', 'goma'].includes(E.herr)) E.vivo = { t: 'p', m: E.herr, c: E.herr === 'goma' ? '#000000' : colorDe(E.herr), w: anchoDe(E.herr, gDe(E.herr)), pts: [x, y] };
    else E.vivo = { t: 'f', k: E.herr, c: L.color, w: L.grosor, x1: x, y1: y, x2: x, y2: y };
    pintar();
  }
  function alMover(e) {
    moverGoma(e);
    const A = E.arr;
    if (A && e.pointerId === E.id) {
      const [x, y] = pos(e);
      if (A.modo === 'mover') A.live = [A.base[0], A.base[1] + x - A.x0, A.base[2] + y - A.y0];
      else {
        A.k = Math.min(10, Math.max(0.1, Math.hypot(x - A.ax, y - A.ay) / Math.max(1, Math.hypot(A.x0 - A.ax, A.y0 - A.ay))));
        A.live = [A.base[0] * A.k, A.k * (A.base[1] - A.ax) + A.ax, A.k * (A.base[2] - A.ay) + A.ay];
      }
      programar();
      return;
    }
    if (e.pointerId !== E.id || !E.vivo) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of evs.length ? evs : [e]) {
      const [x, y] = pos(ev), v = E.vivo;
      if (v.t === 'p') {
        const p = v.pts, n = p.length;
        if (Math.hypot(x - p[n - 2], y - p[n - 1]) > 0.5) p.push(x, y);
      } else {
        let X = x, Y = y;
        const dx = x - v.x1, dy = y - v.y1;
        if (e.shiftKey) {
          if (v.k === 'linea' || v.k === 'flecha') {
            const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), len = Math.hypot(dx, dy);
            X = v.x1 + len * Math.cos(a); Y = v.y1 + len * Math.sin(a);
          } else {
            const m = Math.max(Math.abs(dx), Math.abs(dy));
            X = v.x1 + (dx < 0 ? -m : m); Y = v.y1 + (dy < 0 ? -m : m);
          }
        }
        v.x2 = X; v.y2 = Y;
      }
    }
    programar();
  }
  function alSoltar(e) {
    if (e.pointerId !== E.id) return;
    const A = E.arr;
    if (A) {
      E.arr = null; E.id = null;
      if (A.modo === 'mover') {
        const dx = A.live[1] - A.base[1], dy = A.live[2] - A.base[2];
        if (Math.hypot(dx, dy) > 1) confirmar({ t: 'm', ref: A.o, dx, dy }); else pintar();
      } else if (Math.abs(A.k - 1) > 0.01) confirmar({ t: 'z', ref: A.o, k: A.k, px: A.ax, py: A.ay });
      else pintar();
      return;
    }
    const v = E.vivo;
    E.vivo = null; E.id = null;
    if (v && (v.t === 'p' || Math.hypot(v.x2 - v.x1, v.y2 - v.y1) > 1)) confirmar(v); else pintar();
  }

  /* ---------- Barra de herramientas ---------- */
  function refrescar() {
    if (!ui) return;
    const L = ajustes(), k = claveGrosor(), g = L[k];
    ui.herr.forEach((b, nombre) => {
      b.setAttribute('aria-pressed', String(nombre === E.herr));
      if (nombre === 'lapiz') b.style.setProperty('--tc', L.color);
      if (nombre === 'marcador') b.style.setProperty('--tc', L.colorMarcador);
    });
    ui.fondos.forEach((b, c) => b.setAttribute('aria-pressed', String(c === L.fondo.toLowerCase())));
    ui.fondoIn.value = L.fondo; ui.rango.value = String(g);
    const etq = E.herr === 'texto' ? 'Tamaño' : 'Grosor';
    ui.etqG.textContent = etq; ui.rango.title = ui.rango.ariaLabel = etq;
    const gp = E.herr === 'texto' ? g * 0.9 : E.herr === 'marcador' ? g * 1.5 : g;
    ui.punto.style.setProperty('--d', 'calc(.35rem + ' + gp * 0.045 + 'rem)');
    ui.punto.style.setProperty('--col', E.herr === 'goma' ? 'transparent' : colorDe(E.herr === 'marcador' ? 'marcador' : 'lapiz'));
    ui.btnDes.disabled = E.trazos.length === 0;
    ui.btnReh.disabled = E.rehacer.length === 0;
    ui.btnTrama.title = TRAMAS_NOMBRE[L.trama] + ' · pulsa para cambiar';
    ui.btnTrama.setAttribute('aria-pressed', String(L.trama !== 'liso'));
    ui.canvas.style.cursor = E.herr === 'texto' ? 'text' : E.herr === 'selec' ? 'default' : 'none';
    if (E.herr === 'texto' || E.herr === 'selec') ui.goma.style.display = 'none';
  }

  /* Selector de color: sale al volver a pulsar el lápiz o el subrayador ya equipado */
  function cerrarPop() {
    E.pop = null;
    if (ui) ui.pop.hidden = true;
  }
  function abrirPop(k) {
    E.pop = k;
    const lista = k === 'marcador' ? MARCAS : PLUMAS, actual = colorDe(k).toLowerCase();
    const otro = h('input', { class: 'lb-color', type: 'color', value: actual, title: 'Otro color', 'aria-label': 'Otro color', oninput: (e) => elegirColor(e.target.value, k) });
    ui.pop.replaceChildren(
      h('span', { class: 'lb-etq' }, k === 'marcador' ? 'Color del subrayador' : 'Color del lápiz'),
      h('div', { class: 'lb-pop-sw' },
        lista.map((c) => h('button', { class: 'lb-sw', type: 'button', style: '--sw:' + c, 'aria-pressed': String(c === actual), title: c, 'aria-label': 'Color ' + c, onclick: () => { Sonido.tic(); elegirColor(c, k); cerrarPop(); } })),
        otro));
    ui.pop.hidden = false;
    const b = ui.herr.get(k), w = ui.pop.offsetWidth;
    ui.pop.style.left = Math.max(0, Math.min(b.offsetLeft + b.offsetWidth / 2 - w / 2, ui.barra.clientWidth - w)) + 'px';
  }
  function elegirHerr(k) {
    if (E.herr === k && (k === 'lapiz' || k === 'marcador')) { Sonido.clic(); if (E.pop === k) cerrarPop(); else abrirPop(k); return; }
    cerrarTexto(); cerrarPop();
    if (k !== 'selec') E.sel = null;
    E.herr = k; Sonido.clic(); refrescar(); pintar();
  }
  function elegirColor(c, k) {
    const L = ajustes();
    if (k === 'marcador') L.colorMarcador = c.toLowerCase(); else L.color = c.toLowerCase();
    guardarAjustes(); refrescar();
  }
  function elegirFondo(c) {
    const L = ajustes();
    L.fondo = c.toLowerCase();
    // Si la tinta casi no se vería sobre el nuevo fondo, se cambia a una que contraste
    if (Math.abs(lum(L.color) - lum(L.fondo)) < 0.3) L.color = lum(L.fondo) > 0.5 ? '#111827' : '#ffffff';
    guardarAjustes(); aplicarFondo(); refrescar();
  }
  // Modo ampliado: el lienzo ocupa toda la pantalla y solo quedan las herramientas esenciales
  function ampliar(on) {
    cerrarTexto(); cerrarPop();
    E.amplio = on;
    if (on) { E.sel = null; if (!['lapiz', 'marcador', 'goma'].includes(E.herr)) E.herr = 'lapiz'; }
    ui.sec.classList.toggle('amplio', on);
    ui.btnAmp.replaceChildren(ic(on ? ICONOS.reducir : ICONOS.ampliar));
    ui.btnAmp.title = ui.btnAmp.ariaLabel = on ? 'Salir del modo ampliado (Esc)' : 'Ampliar el lienzo a toda la pantalla';
    ui.goma.style.display = 'none';
    Sonido.clic(); refrescar(); pintar();
  }

  const boton = (titulo, icono, fn, clase) => h('button', { class: 'lb-b' + (clase ? ' ' + clase : ''), type: 'button', title: titulo, 'aria-label': titulo, onclick: fn }, ic(icono));

  function render() {
    const L = ajustes();
    E.amplio = false; E.pop = null; E.sel = null; E.arr = null;
    if (!cargado) { cargado = true; cargarDibujo(); }
    const canvas = h('canvas', { class: 'lienzo-lienzo', 'aria-label': 'Lienzo para dibujar y escribir', role: 'img' });
    const goma = h('div', { class: 'lienzo-goma' });
    const btnAmp = h('button', { class: 'lienzo-ampliar', type: 'button', title: 'Ampliar el lienzo a toda la pantalla', 'aria-label': 'Ampliar el lienzo', onclick: () => ampliar(!E.amplio) }, ic(ICONOS.ampliar));
    const tab = h('div', { class: 'lienzo-tablero' }, canvas, goma, btnAmp);
    ui = { sec: null, barra: null, tab, canvas, goma, btnAmp, pop: h('div', { class: 'lb-pop', hidden: true, role: 'dialog', 'aria-label': 'Elegir color' }), cache: document.createElement('canvas'), cache2: document.createElement('canvas'), dpr: 1, k: 1, cw: 0, ch: 0, herr: new Map(), fondos: new Map() };

    const grHerr = h('div', { class: 'lb-grupo', role: 'group', 'aria-label': 'Herramientas' },
      HERRAMIENTAS.map(([k, n]) => {
        const conColor = k === 'lapiz' || k === 'marcador';
        const b = boton(conColor ? n + ' · púlsalo otra vez para elegir color' : n, ICONOS[k], () => elegirHerr(k), (EXTRAS.has(k) ? 'lb-extra' : '') + (conColor ? ' con-color' : ''));
        ui.herr.set(k, b); return b;
      }));

    ui.rango = h('input', { class: 'lb-rango', type: 'range', min: '1', max: '40', step: '1', 'aria-label': 'Grosor', title: 'Grosor', oninput: (e) => {
      const k = claveGrosor();
      ajustes()[k] = +e.target.value; guardarAjustes();
      if (k === 'tamTexto' && E.edit) { E.edit.s = tamTexto(ajustes().tamTexto); E.edit.ta.style.fontSize = E.edit.s * ui.k + 'px'; E.edit.medir(); }
      refrescar();
    } });
    ui.punto = h('i', { class: 'lb-punto' });
    ui.etqG = h('span', { class: 'lb-etq' }, 'Grosor');
    const grGrosor = h('div', { class: 'lb-grupo', role: 'group', 'aria-label': 'Grosor' }, ui.etqG, ui.rango, h('span', { class: 'lb-vista' }, ui.punto));

    ui.fondoIn = h('input', { class: 'lb-color', type: 'color', title: 'Otro color de fondo', 'aria-label': 'Otro color de fondo', value: L.fondo, oninput: (e) => elegirFondo(e.target.value) });
    ui.btnTrama = boton('Trama', ICONOS.trama, () => { const l = ajustes(); l.trama = TRAMAS[(TRAMAS.indexOf(l.trama) + 1) % TRAMAS.length]; Sonido.clic(); guardarAjustes(); aplicarFondo(); refrescar(); toast(TRAMAS_NOMBRE[l.trama]); });
    const grFondo = h('div', { class: 'lb-grupo lb-fuera', role: 'group', 'aria-label': 'Fondo' }, h('span', { class: 'lb-etq' }, 'Fondo'),
      FONDOS.map(([c, n]) => { const b = h('button', { class: 'lb-sw', type: 'button', style: '--sw:' + c, title: n, 'aria-label': 'Fondo ' + n, onclick: () => { Sonido.tic(); elegirFondo(c); } }); ui.fondos.set(c, b); return b; }),
      ui.fondoIn, ui.btnTrama);

    ui.btnDes = boton('Deshacer (Ctrl+Z)', ICONOS.deshacer, deshacer);
    ui.btnReh = boton('Rehacer (Ctrl+Y)', ICONOS.rehacer, rehacer);
    const grHist = h('div', { class: 'lb-grupo', role: 'group', 'aria-label': 'Historial' }, ui.btnDes, ui.btnReh);
    const grAcc = h('div', { class: 'lb-grupo lb-fuera', role: 'group', 'aria-label': 'Acciones' },
      boton('Borrar todo', ICONOS.borrar, borrarTodo), boton('Guardar como imagen', ICONOS.guardar, guardarPNG));

    ui.barra = h('div', { class: 'lienzo-barra', role: 'toolbar', 'aria-label': 'Herramientas del lienzo' }, grHerr, grGrosor, grFondo, grHist, grAcc, ui.pop);

    canvas.addEventListener('pointerdown', alBajar);
    canvas.addEventListener('pointermove', alMover);
    canvas.addEventListener('pointerup', alSoltar);
    canvas.addEventListener('pointercancel', alSoltar);
    canvas.addEventListener('pointerleave', () => { goma.style.display = 'none'; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    new ResizeObserver(() => ajustar()).observe(tab);

    refrescar();
    ui.sec = h('section', { class: 'seccion lienzo' }, cab('Lienzo', 'Escribe y dibuja'), tab, ui.barra);
    return ui.sec;
  }

  const lienzoAbierto = () => typeof seccion !== 'undefined' && seccion === 'lienzo' && ui && ui.tab.isConnected;
  // Cierra el selector de color al pulsar fuera de él
  document.addEventListener('pointerdown', (e) => {
    if (!E.pop || !lienzoAbierto()) return;
    const b = ui.herr.get(E.pop);
    if (!ui.pop.contains(e.target) && !(b && b.contains(e.target))) cerrarPop();
  }, true);
  // Atajos de teclado del lienzo (solo cuando está abierto y no se está escribiendo)
  document.addEventListener('keydown', (e) => {
    if (!lienzoAbierto()) return;
    const a = document.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['range', 'color'].includes(a.type)))) return;
    if (e.key === 'Escape') {
      if (E.pop) { cerrarPop(); e.preventDefault(); }
      else if (E.sel) { E.sel = null; pintar(); e.preventDefault(); }
      else if (E.amplio) { ampliar(false); e.preventDefault(); }
      return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && E.herr === 'selec' && E.sel) {
      e.preventDefault(); const o = E.sel; E.sel = null; Sonido.tic(); confirmar({ t: 'b', ref: o }); return;
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); deshacer(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); rehacer(); }
  });

  return { render };
})();
