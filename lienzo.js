'use strict';
// Lienzo: pizarra en blanco para escribir y dibujar.
// Los trazos se guardan como vectores en "unidades virtuales" (el ancho del lienzo = 1000),
// así se conservan al cambiar de sección, redimensionar la ventana o abrir/cerrar el menú.
const Lienzo = (() => {
  const V = 1000;
  const FUENTE = 'Aptos, "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif';
  const PLUMAS = ['#111827', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];
  const FONDOS = [['#ffffff', 'Blanco'], ['#fff8e1', 'Crema'], ['#e5e7eb', 'Gris'], ['#1f3d36', 'Pizarra verde'], ['#0f172a', 'Azul noche'], ['#000000', 'Negro']];
  const MARCAS = ['#facc15', '#fb923c', '#f472b6', '#4ade80', '#22d3ee', '#60a5fa', '#c084fc', '#ef4444', '#ffffff', '#111827'];
  const TRAMAS = ['liso', 'cuadricula', 'rayas'];
  const TRAMAS_NOMBRE = { liso: 'Fondo liso', cuadricula: 'Cuadrícula', rayas: 'Rayas' };
  const PASO = 40; // separación de la cuadrícula / rayas (unidades virtuales)
  const TR = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const ICONOS = {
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
  const HERRAMIENTAS = [['lapiz', 'Lápiz'], ['marcador', 'Subrayador'], ['goma', 'Goma'], ['texto', 'Texto'], ['linea', 'Línea'], ['flecha', 'Flecha'], ['rect', 'Rectángulo'], ['elipse', 'Elipse']];

  // Estado que se conserva mientras la app está abierta
  const E = { trazos: [], rehacer: [], herr: 'lapiz', vivo: null, id: null, edit: null, amplio: false, pop: null };
  const EXTRAS = new Set(['texto', 'linea', 'flecha', 'rect', 'elipse']);
  const colorDe = (k) => (k === 'marcador' ? ajustes().colorMarcador : ajustes().color);
  let ui = null;
  let guardarT;

  const ic = (cuerpo) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + cuerpo + '</svg>'; return t.content.firstChild; };
  const lum = (hex) => (parseInt(hex.slice(1, 3), 16) * 0.299 + parseInt(hex.slice(3, 5), 16) * 0.587 + parseInt(hex.slice(5, 7), 16) * 0.114) / 255;
  const ajustes = () => datos.lienzo;
  const guardarAjustes = () => { clearTimeout(guardarT); guardarT = setTimeout(() => guardar(), 400); };
  const anchoDe = (herr, g) => (herr === 'marcador' ? g * 3 + 4 : herr === 'goma' ? g * 3 + 6 : g);
  const tamTexto = (g) => 10 + g * 2.2;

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
  const inicioVisible = () => { for (let i = E.trazos.length - 1; i >= 0; i--) if (E.trazos[i].t === 'c') return i + 1; return 0; };
  function ctxCache() {
    const c = ui.cache.getContext('2d');
    c.setTransform(ui.dpr * ui.k, 0, 0, ui.dpr * ui.k, 0, 0);
    return c;
  }
  function reconstruir() {
    const c = ui.cache.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ui.cache.width, ui.cache.height);
    c.setTransform(ui.dpr * ui.k, 0, 0, ui.dpr * ui.k, 0, 0);
    for (let i = inicioVisible(); i < E.trazos.length; i++) dibujar(c, E.trazos[i]);
  }
  function pintar() {
    if (!ui) return;
    const c = ui.canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ui.canvas.width, ui.canvas.height);
    c.drawImage(ui.cache, 0, 0);
    if (E.vivo) { c.setTransform(ui.dpr * ui.k, 0, 0, ui.dpr * ui.k, 0, 0); dibujar(c, E.vivo); }
  }
  let raf = 0;
  const programar = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; pintar(); }); };

  function confirmar(o) {
    E.trazos.push(o); E.rehacer.length = 0;
    if (o.t === 'c') reconstruir(); else dibujar(ctxCache(), o);
    pintar(); refrescar();
  }
  function deshacer() {
    cerrarTexto();
    if (!E.trazos.length) return;
    E.rehacer.push(E.trazos.pop()); reconstruir(); pintar(); refrescar(); Sonido.tic();
  }
  function rehacer() {
    cerrarTexto();
    if (!E.rehacer.length) return;
    E.trazos.push(E.rehacer.pop()); reconstruir(); pintar(); refrescar(); Sonido.tic();
  }
  function borrarTodo() {
    cerrarTexto();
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
    for (const c of [ui.canvas, ui.cache]) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    aplicarFondo(); reconstruir(); pintar();
  }

  function abrirTexto(x, y) {
    const L = ajustes(), s = tamTexto(L.grosor);
    const ta = h('textarea', { class: 'lienzo-texto', wrap: 'off', rows: '1', spellcheck: 'false', 'aria-label': 'Escribe el texto' });
    ta.style.left = x * ui.k + 'px'; ta.style.top = y * ui.k + 'px';
    ta.style.fontSize = s * ui.k + 'px'; ta.style.color = L.color;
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
    E.edit = { ta, x, y, s, c: L.color };
    ui.tab.append(ta); medir();
    setTimeout(() => ta.focus(), 20);
  }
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
    for (let i = inicioVisible(); i < E.trazos.length; i++) dibujar(c, E.trazos[i]);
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
    if (e.pointerType === 'touch' || E.herr === 'texto') { g.style.display = 'none'; return; }
    const L = ajustes();
    let d = 14, fondo = 'transparent';
    if (E.herr === 'goma') d = anchoDe('goma', L.grosor) * ui.k;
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
    E.id = e.pointerId;
    try { ui.canvas.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
    if (['lapiz', 'marcador', 'goma'].includes(E.herr)) E.vivo = { t: 'p', m: E.herr, c: E.herr === 'goma' ? '#000000' : colorDe(E.herr), w: anchoDe(E.herr, L.grosor), pts: [x, y] };
    else E.vivo = { t: 'f', k: E.herr, c: L.color, w: L.grosor, x1: x, y1: y, x2: x, y2: y };
    pintar();
  }
  function alMover(e) {
    moverGoma(e);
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
    const v = E.vivo;
    E.vivo = null; E.id = null;
    if (v && (v.t === 'p' || Math.hypot(v.x2 - v.x1, v.y2 - v.y1) > 1)) confirmar(v); else pintar();
  }

  /* ---------- Barra de herramientas ---------- */
  function refrescar() {
    if (!ui) return;
    const L = ajustes();
    ui.herr.forEach((b, k) => {
      b.setAttribute('aria-pressed', String(k === E.herr));
      if (k === 'lapiz') b.style.setProperty('--tc', L.color);
      if (k === 'marcador') b.style.setProperty('--tc', L.colorMarcador);
    });
    ui.fondos.forEach((b, c) => b.setAttribute('aria-pressed', String(c === L.fondo.toLowerCase())));
    ui.fondoIn.value = L.fondo; ui.rango.value = String(L.grosor);
    const gp = E.herr === 'marcador' ? L.grosor * 1.5 : L.grosor;
    ui.punto.style.setProperty('--d', 'calc(.35rem + ' + gp * 0.045 + 'rem)');
    ui.punto.style.setProperty('--col', E.herr === 'goma' ? 'transparent' : colorDe(E.herr === 'marcador' ? 'marcador' : 'lapiz'));
    ui.btnDes.disabled = E.trazos.length === 0;
    ui.btnReh.disabled = E.rehacer.length === 0;
    ui.btnTrama.title = TRAMAS_NOMBRE[L.trama] + ' · pulsa para cambiar';
    ui.btnTrama.setAttribute('aria-pressed', String(L.trama !== 'liso'));
    ui.canvas.style.cursor = E.herr === 'texto' ? 'text' : 'none';
    if (E.herr === 'texto') ui.goma.style.display = 'none';
  }

  /* Selector de color: sale al volver a pulsar el lápiz o el subrayador ya equipado */
  function cerrarPop() {
    E.pop = null;
    if (ui) ui.pop.hidden = true;
  }
  function abrirPop(k) {
    E.pop = k;
    const L = ajustes(), lista = k === 'marcador' ? MARCAS : PLUMAS, actual = colorDe(k).toLowerCase();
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
    cerrarTexto(); cerrarPop(); E.herr = k; Sonido.clic(); refrescar();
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
    if (on && !['lapiz', 'marcador', 'goma'].includes(E.herr)) E.herr = 'lapiz';
    ui.sec.classList.toggle('amplio', on);
    ui.btnAmp.replaceChildren(ic(on ? ICONOS.reducir : ICONOS.ampliar));
    ui.btnAmp.title = ui.btnAmp.ariaLabel = on ? 'Salir del modo ampliado (Esc)' : 'Ampliar el lienzo a toda la pantalla';
    ui.goma.style.display = 'none';
    Sonido.clic(); refrescar();
  }

  const boton = (titulo, icono, fn, clase) => h('button', { class: 'lb-b' + (clase ? ' ' + clase : ''), type: 'button', title: titulo, 'aria-label': titulo, onclick: fn }, ic(icono));

  function render() {
    const L = ajustes();
    E.amplio = false; E.pop = null;
    const canvas = h('canvas', { class: 'lienzo-lienzo', 'aria-label': 'Lienzo para dibujar y escribir', role: 'img' });
    const goma = h('div', { class: 'lienzo-goma' });
    const btnAmp = h('button', { class: 'lienzo-ampliar', type: 'button', title: 'Ampliar el lienzo a toda la pantalla', 'aria-label': 'Ampliar el lienzo', onclick: () => ampliar(!E.amplio) }, ic(ICONOS.ampliar));
    const tab = h('div', { class: 'lienzo-tablero' }, canvas, goma, btnAmp);
    ui = { sec: null, barra: null, tab, canvas, goma, btnAmp, pop: h('div', { class: 'lb-pop', hidden: true, role: 'dialog', 'aria-label': 'Elegir color' }), cache: document.createElement('canvas'), dpr: 1, k: 1, cw: 0, ch: 0, herr: new Map(), fondos: new Map() };

    const grHerr = h('div', { class: 'lb-grupo', role: 'group', 'aria-label': 'Herramientas' },
      HERRAMIENTAS.map(([k, n]) => {
        const conColor = k === 'lapiz' || k === 'marcador';
        const b = boton(conColor ? n + ' · púlsalo otra vez para elegir color' : n, ICONOS[k], () => elegirHerr(k), (EXTRAS.has(k) ? 'lb-extra' : '') + (conColor ? ' con-color' : ''));
        ui.herr.set(k, b); return b;
      }));

    ui.rango = h('input', { class: 'lb-rango', type: 'range', min: '1', max: '40', step: '1', 'aria-label': 'Grosor', title: 'Grosor', oninput: (e) => { L.grosor = +e.target.value; guardarAjustes(); refrescar(); } });
    ui.punto = h('i', { class: 'lb-punto' });
    const grGrosor = h('div', { class: 'lb-grupo', role: 'group', 'aria-label': 'Grosor' }, h('span', { class: 'lb-etq' }, 'Grosor'), ui.rango, h('span', { class: 'lb-vista' }, ui.punto));

    ui.fondoIn = h('input', { class: 'lb-color', type: 'color', title: 'Otro color de fondo', 'aria-label': 'Otro color de fondo', value: L.fondo, oninput: (e) => elegirFondo(e.target.value) });
    ui.btnTrama = boton('Trama', ICONOS.trama, () => { L.trama = TRAMAS[(TRAMAS.indexOf(L.trama) + 1) % TRAMAS.length]; Sonido.clic(); guardarAjustes(); aplicarFondo(); refrescar(); toast(TRAMAS_NOMBRE[L.trama]); });
    const grFondo = h('div', { class: 'lb-grupo lb-fuera', role: 'group', 'aria-label': 'Fondo' }, h('span', { class: 'lb-etq' }, 'Fondo'),
      FONDOS.map(([c, n]) => { const b = h('button', { class: 'lb-sw', type: 'button', style: '--sw:' + c, title: n, 'aria-label': 'Fondo ' + n, onclick: () => { Sonido.tic(); elegirFondo(c); } }); ui.fondos.set(c, b); return b; }),
      ui.fondoIn, ui.btnTrama);

    ui.btnDes = boton('Deshacer (Ctrl+Z)', ICONOS.deshacer, deshacer);
    ui.btnReh = boton('Rehacer (Ctrl+Y)', ICONOS.rehacer, rehacer);
    const grAcc = h('div', { class: 'lb-grupo lb-fuera', role: 'group', 'aria-label': 'Acciones' },
      ui.btnDes, ui.btnReh, boton('Borrar todo', ICONOS.borrar, borrarTodo), boton('Guardar como imagen', ICONOS.guardar, guardarPNG));

    ui.barra = h('div', { class: 'lienzo-barra', role: 'toolbar', 'aria-label': 'Herramientas del lienzo' }, grHerr, grGrosor, grFondo, grAcc, ui.pop);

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
      if (E.pop) { cerrarPop(); e.preventDefault(); } else if (E.amplio) { ampliar(false); e.preventDefault(); }
      return;
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); deshacer(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); rehacer(); }
  });

  return { render };
})();
