'use strict';
const $ = (s) => document.querySelector(s);
function h(tag, attrs, ...hijos) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of hijos.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
const hoyReal = () => sinHora(new Date());
const inic = (n) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

let datos = datosPorDefecto();
let cfg = {};
let seccion = 'asientos';
let vieraYM = [hoyReal().getFullYear(), hoyReal().getMonth() + 1];
const guardar = () => window.api.guardarDatos(datos);

const esMovil = () => innerWidth < 860 || innerHeight < 520;
function escalar() {
  const alto = innerHeight, ancho = innerWidth, movil = esMovil();
  document.documentElement.classList.toggle('movil', movil);
  const raiz = document.documentElement.style;
  if (movil) { raiz.fontSize = '15px'; raiz.setProperty('--ub', '15px'); }
  else {
    raiz.fontSize = Math.max(8, Math.min(ancho / 80, alto / 45)) + 'px';
    raiz.setProperty('--ub', Math.max(8, Math.min(innerWidth / 80, alto / 45)) + 'px');
  }
  aplicarCursor();
  aplicarMenu();
}
window.addEventListener('resize', escalar);

// Sonidos suaves, generados al momento (sin archivos). Se pueden apagar con el botón del altavoz.
const Sonido = (() => {
  let ctx = null;
  const activo = () => datos.sonido !== false;
  function audio() {
    if (!ctx) { try { ctx = new AudioContext(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function nota(f, ini, dur, vol, tipo, f2) {
    const c = audio(); if (!c) return;
    const t0 = c.currentTime + ini, o = c.createOscillator(), g = c.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const si = (fn) => () => { if (activo()) fn(); };
  return {
    clic: si(() => nota(1300, 0, 0.04, 0.03)),
    encender: si(() => { nota(600, 0, 0.08, 0.035); nota(900, 0.07, 0.1, 0.035); }),
    apagar: si(() => { nota(900, 0, 0.08, 0.03); nota(600, 0.07, 0.1, 0.03); }),
    nav: (i) => { if (activo()) nota([523, 587, 659, 784, 880, 988, 1047][i % 7], 0, 0.1, 0.035); },
    mas: si(() => nota(880, 0, 0.04, 0.03)),
    menos: si(() => nota(660, 0, 0.04, 0.03)),
    inicio: si(() => { nota(523, 0, 0.1, 0.04); nota(784, 0.08, 0.14, 0.04); }),
    pausa: si(() => nota(784, 0, 0.12, 0.035, 'sine', 523)),
    mezcla: si(() => { for (let i = 0; i < 6; i++) nota(480 + Math.random() * 520, i * 0.05, 0.04, 0.025); }),
    enviar: si(() => nota(600, 0, 0.09, 0.03, 'sine', 1000)),
    tic: si(() => nota(950, 0, 0.03, 0.025)),
    suave: si(() => nota(700, 0, 0.1, 0.03, 'sine', 900)),
    abrir: si(() => nota(500, 0, 0.14, 0.035, 'sine', 760)),
    cerrar: si(() => nota(760, 0, 0.14, 0.03, 'sine', 500)),
    ok: si(() => { nota(660, 0, 0.12, 0.045); nota(990, 0.09, 0.18, 0.04); }),
    error: si(() => nota(220, 0, 0.18, 0.05, 'triangle', 170)),
    fin: () => { [659, 784, 1047].forEach((f, i) => nota(f, i * 0.28, 0.5, 0.07)); }
  };
})();

let toastT;
function toast(t) {
  const e = $('#toast');
  e.textContent = t; e.classList.add('visible');
  clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('visible'), 2800);
}

function aplicarTema(t) { document.documentElement.dataset.tema = t; }

// Modo ligero: quita animaciones y efectos. Se activa solo en equipos con poca memoria.
function esLigero() {
  if (typeof datos.ligero === 'boolean') return datos.ligero;
  return (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || false;
}
function aplicarLigero() {
  const l = !!esLigero();
  document.documentElement.classList.toggle('ligero', l);
  $('#btn-ligero').setAttribute('aria-pressed', String(l));
  aplicarCursor();
}
let menuMovil = false;
function aplicarMenu() {
  const abierto = esMovil() ? menuMovil : datos.menuAbierto !== false;
  document.body.classList.toggle('menu-cerrado', !abierto);
  $('#btn-menu').setAttribute('aria-expanded', String(abierto));
}
$('#cuerpo').addEventListener('click', (e) => { if (esMovil() && menuMovil && e.target === $('#cuerpo')) { menuMovil = false; aplicarMenu(); } });
$('#btn-menu').addEventListener('click', () => { Sonido.clic(); if (esMovil()) menuMovil = !menuMovil; else { datos.menuAbierto = datos.menuAbierto === false; guardar(); } aplicarMenu(); });
$('#btn-ligero').addEventListener('click', () => { Sonido.clic();
  datos.ligero = !esLigero(); guardar(); aplicarLigero();
  toast(datos.ligero ? 'Modo ligero activado: menos efectos, más rápido' : 'Modo ligero desactivado');
});

// Un color para cada alumno (el mismo en Asientos y en Grupos)
let guardarColT;
function colorAlumno(nombre) {
  const k = String(nombre || '').trim().toLowerCase();
  if (!k) return null;
  if (!datos.coloresAlumnos[k]) {
    const i = Object.keys(datos.coloresAlumnos).length;
    datos.coloresAlumnos[k] = i < PALETA.length ? PALETA[i] : 'hsl(' + Math.round((i * 137.508 + 12) % 360) + ' 75% 72%)';
    clearTimeout(guardarColT); guardarColT = setTimeout(guardar, 400);
  }
  return datos.coloresAlumnos[k];
}

function colorMateria(m) {
  m = String(m || '').trim();
  if (!m) return null;
  const k = m.toLowerCase();
  if (!datos.colores[k]) { datos.colores[k] = PALETA[Object.keys(datos.colores).length % PALETA.length]; guardar(); }
  return datos.colores[k];
}

/* ---------- Barra y secciones ---------- */
function construirBarra() {
  const nav = $('#pestanas');
  SECCIONES.forEach(([clave, nombre], i) => nav.append(h('button', { class: 'pestana', style: '--c:' + ACENTOS[clave], 'data-sec': clave, onclick: () => { Sonido.nav(i); mostrar(clave); if (esMovil()) { menuMovil = false; aplicarMenu(); } } }, h('span', { class: 'num' }, String(i + 1).padStart(2, '0')), h('span', { class: 'ns' }, nombre))));
  $('#btn-tema').addEventListener('click', () => { Sonido.clic(); datos.tema = datos.tema === 'oscuro' ? 'claro' : 'oscuro'; aplicarTema(datos.tema); guardar(); });
  $('#btn-gemini').addEventListener('click', () => abrirChat('asistente'));
  $('#btn-gemini-directo').addEventListener('click', () => window.geminiWeb ? window.geminiWeb.abrir() : window.open('https://gemini.google.com/app', '_blank', 'noopener'));
  window.addEventListener('resize', moverIndicador);
}
function moverIndicador() {
  const b = document.querySelector('.pestana[data-sec="' + seccion + '"]');
  if (!b) return;
  const ind = $('#indicador');
  ind.style.height = b.offsetHeight + 'px';
  ind.style.transform = 'translateY(' + b.offsetTop + 'px)';
  if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
}
function mostrar(sec) {
  seccion = sec;
  document.body.dataset.sec = sec;
  document.documentElement.style.setProperty('--sec', ACENTOS[sec]);
  document.querySelectorAll('.pestana').forEach((b) => b.setAttribute('aria-current', String(b.dataset.sec === sec)));
  moverIndicador();
  const cont = $('#contenido');
  cont.replaceChildren({ hoy: renderHoy, herramientas: renderHerramientas, asientos: renderAsientos, horarios: renderHorarios, profesorado: renderProfesorado, viera: renderViera, grupos: renderGrupos, lienzo: Lienzo.render, encargados: renderEncargados, asistencia: renderAsistencia }[sec]());
  cont.scrollTop = 0;
}

const cab = (titulo, sub, extra) => h('div', { class: 'cab' }, h('div', {}, h('h1', {}, titulo)), h('p', {}, sub), extra);
const firma = () => null;
const btn = (txt, fn, etiqueta) => h('button', { class: 'btn', type: 'button', 'aria-label': etiqueta, onclick: fn }, txt);

function renderAsientos() {
  let alumnos = 0, total = 0;
  const filas = FILAS.map((f, fi) => {
    const mesas = h('div', { class: 'mesas' });
    for (let j = 1; j <= MESAS_POR_FILA; j++) {
      const cod = f + j, cap = datos.capacidad[cod];
      const asientos = h('div', { class: 'asientos-fila' });
      for (let k = 0; k < cap; k++) {
        const n = (datos.nombres[cod][k] || '').trim();
        total++; if (n) alumnos++;
        asientos.append(h('div', { class: 'asiento' + (n ? '' : ' libre'), style: n ? '--c:' + colorAlumno(n) : null }, h('div', { class: 'avatar' }, n ? inic(n) : '+'), h('span', { title: n }, n || 'libre')));
      }
      mesas.append(h('div', { class: 'mesa cristal' }, h('div', { class: 'mesa-cod' }, cod, h('small', {}, cap + ' asientos')), asientos));
    }
    return h('div', { class: 'fila-mesas reveal', style: '--c:' + FILA_COLOR[f] + ';--i:' + fi }, h('div', { class: 'fila-etq' }, 'Fila ' + f), mesas);
  });
  return h('section', { class: 'seccion' }, cab('Asientos Alumnado', alumnos + ' alumnos · ' + (total - alumnos) + ' asientos libres'), h('div', { class: 'pizarra' }, 'Pizarra'), h('div', { class: 'sec-cuerpo asientos-grid' }, filas));
}

function renderHorarios() {
  const hoy = hoyReal(), hoyIdx = wd(hoy);
  const celdas = [h('div', { class: 'th' }), ...DIAS.map((d, i) => h('div', { class: 'th' + (i === hoyIdx ? ' hoy' : '') }, d))];
  HORAS.forEach((hr, r) => {
    celdas.push(h('div', { class: 'th hora' }, hr));
    DIAS.forEach((d, ci) => {
      const m = (datos.horario[d][r] || '').trim(), hoyC = ci === hoyIdx ? ' hoy' : '';
      celdas.push(m ? h('div', { class: 'celda' + hoyC, style: '--m:' + colorMateria(m) }, m) : h('div', { class: 'celda vacia' + hoyC }, '·'));
    });
  });
  return h('section', { class: 'seccion' }, cab('Horarios Clase', 'Hoy es ' + DIAS_LARGO[hoyIdx] + ', ' + hoy.getDate() + ' de ' + MESES[hoy.getMonth()].toLowerCase()), h('div', { class: 'tabla-h cristal sec-cuerpo reveal' }, h('div', { class: 'horario' }, celdas)));
}

function renderGrupos() {
  let total = 0;
  const mesas = Array.from({ length: NUM_GRUPOS }, (_, i) => {
    const nombres = datos.grupos[i].map((n) => n.trim());
    const cuantos = nombres.filter(Boolean).length;
    total += cuantos;
    const asiento = (n) => h('div', { class: 'asiento' + (n ? '' : ' libre'), style: n ? '--c:' + colorAlumno(n) : null }, h('div', { class: 'avatar' }, n ? inic(n) : '+'), h('span', { title: n }, n || 'libre'));
    return h('div', { class: 'grupo mesa cristal reveal', style: '--c:' + GRUPO_COLOR[i] + ';--i:' + i },
      h('div', { class: 'grupo-tit' }, h('small', {}, 'Mesa'), h('b', {}, String(i + 1)), h('span', {}, cuantos + ' / 4')),
      h('div', { class: 'grupo-mesa' }, asiento(nombres[0]), asiento(nombres[1]), h('div', { class: 'tablero' }), asiento(nombres[2]), asiento(nombres[3])));
  });
  return h('section', { class: 'seccion' }, cab('Grupos', total + ' alumnos en grupos', btn('Mezclar al azar', () => pedirPassword(mezclarGrupos), 'Mezclar los grupos al azar')), h('div', { class: 'sec-cuerpo grupos-grid' }, mesas));
}

function renderProfesorado() {
  const lista = datos.profesorado.filter(([p, m]) => (p || '').trim() || (m || '').trim());
  const cuerpo = lista.length
    ? h('div', { class: 'lista-prof' }, lista.map(([p, m], i) => h('div', { class: 'prof-fila reveal', style: '--m:' + (colorMateria(m) || ACENTOS.profesorado) + ';--i:' + Math.min(i, 10) },
      h('b', { class: 'mat' }, m || '—'), h('span', { class: 'prof' }, p || '—'))))
    : h('p', { class: 'vacio' }, 'Aún no hay profesorado. Pulsa Editar → Modificar Profesorado O Materia para añadirlo.');
  return h('section', { class: 'seccion' }, cab('Profesorado y Materia', lista.length + ' profesores'), cuerpo);
}

/* ---------- Asistencia (pasar lista) ---------- */
let asisFecha = null;
function renderAsistencia() {
  if (!asisFecha) asisFecha = hoyReal();
  const k = iso(asisFecha), mes = k.slice(0, 7), todos = todosAlumnos();
  const dia = () => (datos.asistencia[k] || []);
  const faltasMes = (n) => Object.keys(datos.asistencia).filter((d) => d.startsWith(mes) && datos.asistencia[d].includes(n)).length;
  const ir = (n) => { asisFecha = sumarDias(asisFecha, n); Sonido.tic(); mostrar('asistencia'); };
  const resumen = h('p', { class: 'asis-resumen' });
  const pintarResumen = () => { const f = dia().filter((n) => todos.includes(n)).length; resumen.textContent = (todos.length - f) + ' presentes · ' + f + ' ausentes'; };
  const celdas = todos.map((n) => {
    const estado = h('span', { class: 'asis-estado' });
    const veces = h('span', { class: 'asis-veces', title: 'Faltas este mes' });
    const c = h('button', { class: 'asis-celda reveal', type: 'button', style: '--k:' + colorAlumno(n) },
      h('div', { class: 'avatar' }, inic(n)), h('span', { class: 'asis-nombre', title: n }, n), veces, estado);
    const pintar = () => {
      const falta = dia().includes(n);
      c.classList.toggle('falta', falta); c.setAttribute('aria-pressed', String(falta));
      estado.textContent = falta ? 'Falta' : 'Presente';
      const m = faltasMes(n); veces.textContent = m ? String(m) : ''; veces.hidden = !m;
    };
    c.addEventListener('click', () => {
      const l = new Set(dia());
      if (l.has(n)) l.delete(n); else l.add(n);
      if (l.size) datos.asistencia[k] = [...l]; else delete datos.asistencia[k];
      guardar(); Sonido.clic(); pintar(); pintarResumen();
    });
    pintar();
    return c;
  });
  const fecha = mayus(DIAS_LARGO[wd(asisFecha)]) + ' ' + asisFecha.getDate() + ' ' + MESES[asisFecha.getMonth()];
  const acciones = h('div', { style: 'display:flex;gap:.5rem;flex-wrap:wrap' },
    btn('‹', () => ir(-1), 'Día anterior'), btn('Hoy', () => { asisFecha = hoyReal(); Sonido.tic(); mostrar('asistencia'); }, 'Ir a hoy'), btn('›', () => ir(1), 'Día siguiente'),
    btn('Todos presentes', () => pedirPassword(() => { delete datos.asistencia[k]; guardar(); mostrar('asistencia'); }), 'Todos presentes'));
  const cuerpo = todos.length
    ? h('div', { class: 'sec-cuerpo' }, resumen, h('div', { class: 'asis-grid' }, celdas))
    : h('p', { class: 'vacio' }, 'Primero escribe los nombres en Asientos');
  pintarResumen();
  return h('section', { class: 'seccion' }, cab('Asistencia', fecha, acciones), cuerpo);
}

let encPrevio = null;
function guardarEncargados(msg) {
  guardar(); mostrar('encargados'); toast(msg);
}
function rotarEncargados() {
  const l = datos.encargados, n = l.map((f) => f[1]);
  if (n.filter(Boolean).length < 2) { toast('Hacen falta al menos 2 alumnos asignados'); return; }
  encPrevio = n.slice();
  l.forEach((f, i) => { f[1] = n[(i - 1 + n.length) % n.length]; });
  Sonido.clic(); guardarEncargados('Encargados rotados: cada alumno pasa a la tarea siguiente');
}
function mezclarEncargados() {
  const l = datos.encargados, n = l.map((f) => f[1]);
  if (n.filter(Boolean).length < 2) { toast('Hacen falta al menos 2 alumnos asignados'); return; }
  encPrevio = n.slice();
  for (let i = n.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [n[i], n[j]] = [n[j], n[i]]; }
  l.forEach((f, i) => { f[1] = n[i]; });
  Sonido.mezcla(); setTimeout(Sonido.ok, 320); guardarEncargados('Encargados mezclados al azar');
}
function deshacerEncargados() {
  if (!encPrevio || encPrevio.length !== datos.encargados.length) { encPrevio = null; return; }
  datos.encargados.forEach((f, i) => { f[1] = encPrevio[i]; });
  encPrevio = null; Sonido.clic(); guardarEncargados('Cambio deshecho');
}
function renderEncargados() {
  const lista = datos.encargados.filter(([t, n]) => (t || '').trim() || (n || '').trim());
  const celdas = [h('div', { class: 'enc-th' }, 'Tarea o trabajo'), h('div', { class: 'enc-th' }, 'Alumno/a')];
  lista.forEach(([t, n], i) => {
    const estilo = '--m:' + (colorMateria(t) || ACENTOS.encargados) + ';--i:' + Math.min(i, 10);
    celdas.push(h('div', { class: 'enc-celda tarea reveal', style: estilo }, t || '—'));
    celdas.push(n
      ? h('div', { class: 'enc-celda alu reveal', style: estilo + ';--c:' + colorAlumno(n) }, h('div', { class: 'avatar' }, inic(n)), h('span', { title: n }, n))
      : h('div', { class: 'enc-celda alu libre reveal', style: estilo }, h('span', {}, 'Sin asignar')));
  });
  const cuerpo = lista.length
    ? h('div', { class: 'enc-tabla sec-cuerpo' }, celdas)
    : h('p', { class: 'vacio' }, 'Aún no hay encargados. Pulsa Editar → Modificar Encargados para añadirlos.');
  const acciones = lista.length ? h('div', { style: 'display:flex;gap:.5rem;flex-wrap:wrap' },
    encPrevio ? btn('Deshacer', deshacerEncargados, 'Deshacer el último cambio de encargados') : null,
    btn('Rotar', () => pedirPassword(rotarEncargados), 'Rotar los encargados: cada alumno pasa a la tarea siguiente'),
    btn('Mezclar al azar', () => pedirPassword(mezclarEncargados), 'Mezclar los encargados al azar')) : undefined;
  return h('section', { class: 'seccion' }, cab('Encargados', lista.length + (lista.length === 1 ? ' encargo' : ' encargos'), acciones), cuerpo);
}

function calendario(y, m, marcados, alPulsar) {
  const offset = wd(new Date(y, m - 1, 1)), dias = new Date(y, m, 0).getDate(), hoy = iso(hoyReal());
  const filas = Math.ceil((offset + dias) / 7);
  const g = h('div', { class: 'cal' + (alPulsar ? '' : ' llena'), style: alPulsar ? null : 'grid-template-rows:1.6rem repeat(' + filas + ',minmax(0,1fr))' });
  DIAS_CORTO.forEach((n) => g.append(h('div', { class: 'dn' }, n)));
  for (let c = 0; c < filas * 7; c++) {
    const dia = c - offset + 1;
    if (dia < 1 || dia > dias) { g.append(h('div', { class: 'dia fuera' })); continue; }
    const clave = y + '-' + pad(m) + '-' + pad(dia), on = clave in marcados;
    const el = h(alPulsar ? 'button' : 'div', { class: 'dia' + (on ? ' viera' : '') + (clave === hoy ? ' hoy' : ''), type: alPulsar ? 'button' : null, 'aria-pressed': alPulsar ? String(on) : null },
      h('span', { class: 'n' }, dia), on ? h('span', { class: 'ev' }, alPulsar ? 'Marcado' : TEXTO_VIERA) : null);
    if (alPulsar) el.addEventListener('click', () => alPulsar(clave));
    g.append(el);
  }
  return g;
}

function renderViera() {
  const [y, m] = vieraYM, hoy = hoyReal();
  const mover = (d) => { let mm = m + d, yy = y; if (mm < 1) { mm = 12; yy--; } if (mm > 12) { mm = 1; yy++; } vieraYM = [yy, mm]; mostrar('viera'); };
  const cabecera = h('div', { class: 'cal-cab' }, h('h1', {}, MESES[m - 1] + ' ' + y),
    h('p', {}, 'Hoy es ' + DIAS_LARGO[wd(hoy)] + ', ' + hoy.getDate() + ' de ' + MESES[hoy.getMonth()].toLowerCase()),
    h('div', { class: 'cal-nav' }, btn('‹', () => mover(-1), 'Mes anterior'), btn('Hoy', () => { vieraYM = [hoy.getFullYear(), hoy.getMonth() + 1]; mostrar('viera'); }), btn('›', () => mover(1), 'Mes siguiente')));
  return h('section', { class: 'seccion' }, cabecera, calendario(y, m, datos.viera, null));
}

/* ---------- Extras: color, selector de minutos, búsqueda y luz del cristal ---------- */
const MATICES = [173, 212, 145, 340, 265];
function aplicarAspecto() {
  document.documentElement.dataset.cristal = datos.cristal;
  document.documentElement.dataset.barra = datos.barraLienzo;
}
function dialogoAspecto() {
  const cuerpo = h('div', {});
  const grupo = (titulo, ayuda, clave, opciones) => {
    const fila = h('div', { class: 'seg', role: 'group', 'aria-label': titulo });
    const marcar = () => fila.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === datos[clave])));
    opciones.forEach(([v, n]) => fila.append(h('button', { class: 'btn', type: 'button', 'data-v': v, onclick: () => { datos[clave] = v; guardar(); aplicarAspecto(); marcar(); Sonido.tic(); } }, n)));
    marcar();
    cuerpo.append(h('h3', { class: 'seg-t' }, titulo), h('p', { class: 'suave' }, ayuda), fila);
  };
  grupo('Efecto cristal', 'Intensidad del desenfoque y de los brillos del «liquid glass». «Suave» va mejor en ordenadores lentos.', 'cristal', [['suave', 'Suave'], ['normal', 'Normal'], ['intenso', 'Intenso']]);
  grupo('Barra del lienzo', 'Dónde se colocan las herramientas del lienzo.', 'barraLienzo', [['abajo', 'Abajo'], ['arriba', 'Arriba']]);
  dialogo('Aspecto', cuerpo, { texto: 'Listo' });
}
function aplicarMatiz() { document.documentElement.style.setProperty('--h', String(datos.matiz)); }
function ciclarColor() {
  const i = MATICES.indexOf(datos.matiz);
  datos.matiz = MATICES[(i + 1) % MATICES.length];
  guardar(); aplicarMatiz(); aplicarCursor(); Sonido.ok(); toast('Color cambiado');
}

function stepper(input, min, max) {
  const paso = (d) => {
    const v = Math.max(min, Math.min(max, (parseInt(input.value, 10) || 0) + d));
    input.value = v; if (d > 0) Sonido.mas(); else Sonido.menos();
  };
  const boton = (txt, d, etiqueta) => {
    const b = h('button', { class: 'btn-paso', type: 'button', 'aria-label': etiqueta }, txt);
    let espera, repite;
    const parar = () => { clearTimeout(espera); clearInterval(repite); };
    b.addEventListener('pointerdown', () => { paso(d); espera = setTimeout(() => { repite = setInterval(() => paso(d), 90); }, 450); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, parar));
    return b;
  };
  return h('div', { class: 'paso' }, boton('−', -1, 'Menos'), input, boton('+', 1, 'Más'));
}

function abrirPaleta() {
  if (document.querySelector('.velo')) return;
  const norm = (x) => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const enGrupo = new Map();
  datos.grupos.forEach((g, i) => g.forEach((n) => { if (n.trim()) enGrupo.set(n.trim(), i + 1); }));
  const base = SECCIONES.map(([c, n]) => ({ t: n, s: 'Sección', f: () => mostrar(c) }));
  for (const cod of codigosMesas()) for (let k = 0; k < datos.capacidad[cod]; k++) {
    const n = (datos.nombres[cod][k] || '').trim();
    if (n) base.push({ t: n, s: 'Mesa ' + cod + ', asiento ' + (k + 1) + (enGrupo.has(n) ? ' · Grupo ' + enGrupo.get(n) : ''), f: () => mostrar('asientos') });
  }
  datos.profesorado.forEach(([p, m]) => { if (p || m) base.push({ t: (m || '—') + (p ? ' · ' + p : ''), s: 'Profesorado', f: () => mostrar('profesorado') }); });
  datos.encargados.forEach(([t, n]) => { if (t || n) base.push({ t: (t || '—') + (n ? ' · ' + n : ''), s: 'Encargados', f: () => mostrar('encargados') }); });
  const campo = h('input', { class: 'campo grande', placeholder: 'Alumno, materia, profesor o sección…', autocomplete: 'off' });
  const lista = h('div', { class: 'resultados' });
  let items = [], sel = 0, d;
  const marcar = () => [...lista.children].forEach((c, i) => c.classList.toggle('sel', i === sel));
  const pintar = () => {
    const q = norm(campo.value.trim());
    items = (q ? base.filter((x) => norm(x.t + ' ' + x.s).includes(q)) : base.filter((x) => x.s === 'Sección')).slice(0, 8);
    sel = 0;
    lista.replaceChildren(...items.map((x, i) => h('button', { class: 'res', type: 'button', onclick: () => { sel = i; d.enviar(); } }, h('b', {}, x.t), h('span', {}, x.s))));
    if (!items.length) lista.append(h('p', { class: 'vacio' }, 'No hay resultados.'));
    marcar();
  };
  campo.addEventListener('input', pintar);
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (items.length) sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      marcar(); Sonido.tic();
    }
    if (e.key === 'Enter') { e.preventDefault(); d.enviar(); }
  });
  d = dialogo('Buscar', h('div', { class: 'paleta' }, campo, lista), { texto: 'Ir', guardar: () => { if (items[sel]) items[sel].f(); } });
  pintar(); campo.focus();
}
$('#btn-buscar').addEventListener('click', abrirPaleta);

// Luz que sigue al ratón sobre el cristal
let luzEl = null, luzPendiente = false;
document.addEventListener('mousemove', (e) => {
  if (luzPendiente || document.documentElement.classList.contains('ligero')) return;
  luzPendiente = true;
  requestAnimationFrame(() => {
    luzPendiente = false;
    const t = e.target.closest ? e.target.closest('.cristal, .panel-h, .dato, .dia, .lat-btn, .lat-ic, .btn, .buscar-barra, #btn-extra') : null;
    if (luzEl && luzEl !== t) { luzEl.style.removeProperty('--mx'); luzEl.style.removeProperty('--my'); }
    luzEl = t;
    if (!t) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ---------- Puntero: láser con estela y foco (tecla P) ---------- */
const COLORES_PUNTERO = ['#ff3b3b', '#31d66b', '#ffd23f', '#3fa7ff', '#ffffff'];
const punt = { modo: 0, x: -100, y: -100, rad: 150, trail: [], raf: 0, col: '#ff3b3b' };
function aplicarColorPuntero() {
  punt.col = datos.punteroColor || COLORES_PUNTERO[0];
  document.documentElement.style.setProperty('--pc', punt.col);
}
function aplicarPuntero() {
  const m = punt.modo;
  document.documentElement.classList.toggle('punt', m > 0);
  $('#puntero').hidden = m === 0; $('#puntero').classList.toggle('foco', m === 2);
  $('#foco').hidden = m !== 2;
  $('#rastro').hidden = m !== 1 || esLigero();
  $('#btn-puntero').setAttribute('aria-pressed', String(m > 0));
  if (m === 0) punt.trail = [];
}
function ciclarPuntero() {
  punt.modo = (punt.modo + 1) % 3; aplicarPuntero();
  toast(['Puntero apagado', 'Puntero láser · pulsa P para cambiar', 'Foco · la rueda del ratón cambia el tamaño'][punt.modo]);
  if (punt.modo) Sonido.encender(); else Sonido.apagar();
}
function ciclarColorPuntero() {
  const i = Math.max(0, COLORES_PUNTERO.indexOf(datos.punteroColor || COLORES_PUNTERO[0]));
  datos.punteroColor = COLORES_PUNTERO[(i + 1) % COLORES_PUNTERO.length];
  guardar(); aplicarColorPuntero(); Sonido.ok(); toast('Color del puntero cambiado');
  if (!punt.modo) { punt.modo = 1; aplicarPuntero(); }
}
function pintarRastro() {
  punt.raf = 0;
  const cv = $('#rastro'), c = cv.getContext('2d'), ahora = performance.now();
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  c.clearRect(0, 0, cv.width, cv.height);
  punt.trail = punt.trail.filter((q) => ahora - q.t < 450);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = punt.col;
  for (let i = 1; i < punt.trail.length; i++) {
    const a = punt.trail[i - 1], b = punt.trail[i], v = Math.max(0, 1 - (ahora - b.t) / 450);
    c.globalAlpha = v * 0.7; c.lineWidth = 3 + 8 * v;
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
  }
  c.globalAlpha = 1;
  if (punt.trail.length > 1 && punt.modo === 1) punt.raf = requestAnimationFrame(pintarRastro);
}
document.addEventListener('pointermove', (e) => {
  if (!punt.modo) return;
  punt.x = e.clientX; punt.y = e.clientY;
  const p = $('#puntero'); p.style.opacity = '1'; p.style.transform = 'translate(' + punt.x + 'px,' + punt.y + 'px)';
  if (punt.modo === 2) { const f = $('#foco'); f.style.setProperty('--fx', punt.x + 'px'); f.style.setProperty('--fy', punt.y + 'px'); f.style.setProperty('--fr', punt.rad + 'px'); }
  if (punt.modo === 1 && !esLigero()) { punt.trail.push({ x: punt.x, y: punt.y, t: performance.now() }); if (!punt.raf) punt.raf = requestAnimationFrame(pintarRastro); }
});
document.addEventListener('pointerdown', (e) => {
  if (!punt.modo) return;
  const o = h('div', { class: 'onda-p' });
  o.style.left = e.clientX + 'px'; o.style.top = e.clientY + 'px';
  document.body.append(o); setTimeout(() => o.remove(), 650);
});
document.addEventListener('wheel', (e) => {
  if (punt.modo !== 2) return;
  e.preventDefault();
  punt.rad = Math.max(60, Math.min(520, punt.rad * (e.deltaY < 0 ? 1.08 : 0.93)));
  $('#foco').style.setProperty('--fr', punt.rad + 'px');
}, { passive: false });
document.documentElement.addEventListener('mouseleave', () => { $('#puntero').style.opacity = '0'; });
document.addEventListener('keydown', (e) => {
  const escribiendo = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
  if (!escribiendo && !e.ctrlKey && !e.altKey && !e.metaKey && e.key.toLowerCase() === 'p' && !document.querySelector('.velo')) ciclarPuntero();
  if (e.key === 'Escape' && punt.modo) { punt.modo = 0; aplicarPuntero(); Sonido.apagar(); }
});
$('#btn-puntero').addEventListener('click', ciclarPuntero);

/* ---------- Cursor de la app: flecha y mano retocadas, con color a elegir ---------- */
const COLORES_CURSOR = [['Blanco', '#ffffff'], ['Negro', '#1b1b1f'], ['Turquesa', '#2dd4bf'], ['Azul', '#3fa7ff'], ['Verde', '#34d399'], ['Amarillo', '#facc15'], ['Rosa', '#f472b6'], ['Rojo', '#ff5c5c'], ['Violeta', '#a78bfa']];
function mezclarColor(hex, con, t) {
  const n = (x) => [1, 3, 5].map((p) => parseInt(x.slice(p, p + 2), 16)), a = n(hex), b = n(con);
  return '#' + a.map((v, p) => Math.round(v + (b[p] - v) * t).toString(16).padStart(2, '0')).join('');
}
function cursoresSVG() {
  const ub = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ub')) || 16;
  const px = Math.max(26, Math.min(96, Math.round(ub * 1.9)));
  const col = /^#[0-9a-f]{6}$/i.test(datos.cursorColor) ? datos.cursorColor : '#ffffff';
  const luz = mezclarColor(col, '#ffffff', 0.55), sombra = mezclarColor(col, '#000000', 0.18);
  const lum = (parseInt(col.slice(1, 3), 16) * 0.299 + parseInt(col.slice(3, 5), 16) * 0.587 + parseInt(col.slice(5, 7), 16) * 0.114) / 255;
  const borde = lum < 0.35 ? '#ffffff' : '#10161c';
  const defs = "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + luz + "'/><stop offset='1' stop-color='" + sombra + "'/></linearGradient><filter id='s' x='-40%' y='-40%' width='180%' height='180%'><feDropShadow dx='.9' dy='1.4' stdDeviation='1' flood-color='#000' flood-opacity='.38'/></filter></defs>";
  const envolver = (cuerpo) => "<svg xmlns='http://www.w3.org/2000/svg' width='" + px + "' height='" + px + "' viewBox='0 0 28 28'>" + defs + "<g filter='url(#s)'>" + cuerpo + '</g></svg>';
  const contorno = (formas) => "<g fill='" + borde + "' stroke='" + borde + "' stroke-width='2.6' stroke-linejoin='round'>" + formas + "</g><g fill='url(#g)'>" + formas + '</g>';
  const flechaForma = "<path d='M5 2.6V22l4.9-4.6 3.1 7.4 3.5-1.5-3.1-7.2h6.9z'/>";
  const flecha = envolver(contorno(flechaForma) + "<path d='M6.9 6.2v10.2' stroke='#fff' stroke-opacity='.55' stroke-width='1' stroke-linecap='round' fill='none'/>");
  const manoFormas = "<rect x='9.2' y='2.2' width='4' height='13.5' rx='2'/><rect x='13' y='8.2' width='3.8' height='9.5' rx='1.9'/><rect x='16.6' y='9.4' width='3.6' height='8.4' rx='1.8'/><rect x='20' y='11' width='3.4' height='7.4' rx='1.7'/><rect x='7.6' y='13.5' width='16' height='11.5' rx='5'/><rect x='4.6' y='15.6' width='4.2' height='7' rx='2.1' transform='rotate(-22 6.7 19)'/>";
  const mano = envolver(contorno(manoFormas));
  const url = (svg) => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  const raiz = document.documentElement.style, k = px / 28;
  raiz.setProperty('--cur-a', url(flecha) + ' ' + Math.round(5 * k) + ' ' + Math.round(2.6 * k) + ', default');
  raiz.setProperty('--cur-m', url(mano) + ' ' + Math.round(11.2 * k) + ' ' + Math.round(2.6 * k) + ', pointer');
}
function aplicarCursor() {
  const on = datos.cursor !== 'sistema';
  document.documentElement.classList.toggle('cur-app', on);
  if (on) cursoresSVG();
}
function dialogoCursor() {
  const cuerpo = h('div', {}, h('p', { class: 'suave' }, 'Elige el color de la flecha: se cambia al momento. La «W» deja el cursor normal de Windows.'));
  const fila = h('div', { class: 'colores' });
  const marcar = () => fila.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === (datos.cursor === 'sistema' ? 'sistema' : datos.cursorColor))));
  COLORES_CURSOR.forEach(([nombre, hex]) => fila.append(h('button', { class: 'muestra', type: 'button', 'data-c': hex, title: nombre, 'aria-label': nombre, style: '--m:' + hex,
    onclick: () => { datos.cursor = 'app'; datos.cursorColor = hex; guardar(); aplicarCursor(); marcar(); Sonido.tic(); } })));
  fila.append(h('button', { class: 'muestra sist', type: 'button', 'data-c': 'sistema', title: 'Cursor normal de Windows', 'aria-label': 'Cursor normal de Windows',
    onclick: () => { datos.cursor = 'sistema'; guardar(); aplicarCursor(); marcar(); Sonido.tic(); } }, 'W'));
  cuerpo.append(fila); marcar();
  dialogo('Cursor', cuerpo, { texto: 'Listo' });
}

/* ---------- Centro, nombre del proyecto y contraseña ---------- */
const LOGO_ANTIGUO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAoCAYAAACfKfiZAAAI/UlEQVR4nJVYbWyb1RV+zrnv648kTT8gbaGJy2ynHW0FY2FUjIGp0CqqdZOQiFEairoPhjomBAhpQ2JLwtD4NQYS00ZFOwFN2jrQIZAYG9MgA7GxNYAq0jXghMZJ29ECJWk+HL/3nrMfttNQmuCeP/Zr33vuc59zznPPfQkVmgL0GlJmA3ps+ZkAVYDaAeoAZG9D4x0eY5NVBRFZVSWnCHvAWiGcMLkrvplGtxSnF82rZPE2gAkQoMdm6tcsgZkI0dDQ/4qgYDoA29mQfCxi6K6CAoYAAkEI8JngVB0L2pvRLW1FsDMAqJLFOwDpXBFvjPreNiv6Jki3G/Vu/zhX/fEd6A12NyTvqfXMI6PW2ZJPAqAGEEMoFJxu3np04LWyr9n+5wVQohndDY23OcbFUMRUdZUQrmbF/S3D2cd2x5KbfcKfnAKuuHlAoQK1tcYLTTh3d+tw9rEM1oTSOFQ4e40KGEh5a5NHF9sCfhciuiHCvOS0c0+15LLbMrHkzQra7aAhBwgUYILxQKg1Bp862+vnrljfhxPUgR6HWdRXBCADmDTgAGDPyuRgNZmvjIv96em6RTsWnxx7UAk/cwBZEecRmwgRJkUKhvBfj+gvo+P80I8+6T9dTthzrTFnErYBnAbc08uWVVdHancySMfVbgoxTy4+OfZ2iGndaREFIBFmI6qnplV+GSX/OQBwCC5ZXss37g9/9e907PAnc4E4J4DSYOmMJZo80C5DfNmEcy8T0f1EdB0IGBPnGEQGRAI9DvE2towcfq8rlvxNCNQqypG805cK4cI/5mP6CwC0VHKZWKIJ4L95TIvGnQ2IKOURRSdFlABlkFHAhZl4wro7t44cfm9PLPlUneffdiIIRsH0fVFNBsBCAB+1A4zzyYEXLmqqyofHG6wLFkTYTBScbvAMPZpXZQCmBFZ9InKi3yPC1qWe33zCBvt90KiyPJ8+MvDCXP6/FMBsy6DZBLG3+33iREFVUNwNDBGsqosQm0DkwyiZW2/K9b/5eN2amqULC9G+7IpT7ehxcyXglwI4gCb/RfS6SxsSt0aMeWpMxDFgFFCPiJzICBPVG8IpCfTylmMDw+cSm/mM5/tzEL3SAYgDbhRAWWd2IiEQFHTQqN7iLG1qOTYw/CpSXgcgCpDOsTkF+FWkvEwpjBWFoCuWPOATNU2foV98Iraq2dZcthE4I9mlKZQBGGgG0I004NoAbgf07HDMB4CKgEGdDYlen/mK2fEHIGFiKsBu3jI0+OfXALMBsHPsekYDulY0rq/2cfk4tL/1SLanIiXsjCX3VTGnx0UslUpXARcmMk71YJ6C9duGhqa7S+IFAJlY8odVxFedUnllay77bGZl4mpVbrfQb/tEBOC4U31l3hwoGys9HqiWC1lL9Ji8qAszXxZRfxcB2gfoE2jyu2KJXVE2TwbAj6uIu/esXH2JU76t1piNDCIr+pmq/lOI9n1pDpSFqas+/kCN5/9qTJydOfIBKNRVszFWZD8kf2vBRFdXE70z7sQC6qqNCeXF7YBSbIExG8ec7fNh7rRw9xA4W6EOFEOxL5b8dYjN/VPq4BRaBiFQV8uemXL2HYBeZ6KfBFBGKWGhagGSKHMkD/1O69AHLz0B+Ivj8YsqAgAAzYDpBtyehuR2j+jhArRWiqGYYSJMbBRAQVSJQArAA6GKGVMqUFUnVq/1jw38u7lYEVJRDgBAN+AygGkZzv7eATd7wDjPRAkgkCmoSqAqRCAAEiKCQN4ad+5up5qt83zjeZRIA64dYAWoYgAKUF0qRXtijfcxYYcFonqm/SoPIoVqsTkCOVXxwJcawiIy7ltjzu4kxQXFwSlQkYXKFidAn4vHl4rzPgozYdwJFPo5VWEAUTawqsirSOk3rmWDSXH/mVK0bBvODrQh5XWUuuuKGCBAM4A5ODj4cSCyvSByENATqlpAsTUXnwgCZAvO3hKIvFlNzCEiFqgddTYwzN+oYry7e0V8Uwd6bFmKKwJQ7o46AIk4r3ta9AEDPAPCMAMEhVpV5wOLVPXQluHsNRbSCtXDNWw8JfKmxFkB1YSMebFrZfymdCmnKtEBIkA7Y41xn/Bbp9hoCJEIM6ZFUFBVQ0VpCxOh4DQPw19LH+nvf3L16gW1U64dRPdaVViF8wjsE7mC0IbW4fffmBdA6YDR3fXxdSHmv/rMyydFwYQpqPwBwLOGeFIc+da4GhHxqtX/bDIi/eFsdqIsy/saEmkQP+2gIadwEWavoPJ+FQXr570ZXY8Ud6DHMvENYTbLTzs7bohCUGRbcgP3VsLeDjR5twz3ZjpXJgo++DmFcl6crTZm1ZT176voZnQ9Unw8NnwdgR9V4J0w6DoHPIzcBzv7sMasxSFXHl8WmNk+DqDJvxK9QVcs8XCUvZ+PO2s9YiOQoxUrIQBk6uujEecoZy0vXbDApAcHRyuZV77Aro3HFwQBH2ai5VaLalkxgPNttb4Avny0NyS6o2xunhBxRDAV3Y4BoNxqlZ9LX+ZsNucyLk2mYvnmK5bi0jylM21VxYsrQH2APpNM1jrQtVMiGmJiInqdZw86HzDnYzvQ5HUAQtN6Z7XhZaIaAACRPMJtSHlAcXcAqK1CdazQ6ACa/DvQG3SuTFwdYv7FpHPTC40XsiJ/3DI08DI9vWxZNdOSCzmaz2/58MOPyjMzgOkDtOM86QZmst50lJrUvbFV1wDyrAB1VWTMtLpXo8HE5u8eP54noFhe4kVXqbgL1ehJLwg+SI+MTJUdFllJ8Vr0KAD0lQC1n/mktQDVIUXXo0fKOpBZsyaE04XtjvCQT1zDBEyL7DWS/0F6ZGSq/AJkxp6/YPWCfI29UhRJo1wwRNlp5A+15nKnzoeBzotWXUi+3kTAXQuNWReoYkokx9AH07nszjJLn+sHzr6/762PrwsZ/ypSjQsQcaSfADhuRY96TCcD6yYCMpNhw344KITyHtWz0nol3qDQ1CLjhUadA0HfYFBmVKY6bx8Z+fTsC8oXMv9cgrO/IZlwhK8rcDkBCQu9WImWQLVKQREDGFWEhSgg6BEivMvAv1j0rebhgb6yn9lvXMr2fwpycMrXzpPMAAAAAElFTkSuQmCC';
const aHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function derivar(texto, salHex) {
  const sal = new Uint8Array(salHex.match(/../g).map((x) => parseInt(x, 16)));
  if (window.crypto && crypto.subtle) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(texto), 'PBKDF2', false, ['deriveBits']);
    return aHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sal, iterations: 120000, hash: 'SHA-256' }, k, 256));
  }
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;   // respaldo sencillo si el navegador no tiene crypto.subtle
  for (const ch of salHex + texto) { const n = ch.charCodeAt(0); h1 = Math.imul(h1 ^ n, 2654435761); h2 = Math.imul(h2 ^ n, 1597334677); }
  return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
}
async function crearClave(texto) {
  const sal = aHex(crypto.getRandomValues(new Uint8Array(16)));
  return { sal, hash: await derivar(texto, sal) };
}
async function verificarClave(texto) {
  if (!datos.clave) return true;
  return (await derivar(texto, datos.clave.sal)) === datos.clave.hash;
}
async function migrarInstalacionAntigua() {
  // Instalaciones anteriores a esta versión: conservan su nombre, su logo y su contraseña de siempre.
  datos.centro = { nombre: 'IES El Sobradillo', logo: LOGO_ANTIGUO };
  datos.proyecto = 'Proyecto Viera';
  datos.clave = await crearClave('1992_IES');
  datos.configurado = true;
  guardar();
}
function aplicarNombres() {
  TEXTO_VIERA = datos.proyecto || 'Proyecto (Personalizar)';
  const s = SECCIONES.find((x) => x[0] === 'viera');
  if (s) s[1] = TEXTO_VIERA;
  document.querySelectorAll('.pestana').forEach((b, i) => { const n = b.querySelector('.ns'); if (n) n.textContent = SECCIONES[i][1]; });
}
function aplicarCentro() {
  const f = $('#firma'), img = f.querySelector('img'), span = f.querySelector('span'), c = datos.centro || {};
  img.hidden = !c.logo; if (c.logo) img.src = c.logo;
  span.textContent = c.nombre || '';
  f.hidden = !c.logo && !c.nombre;
}
function leerLogo(archivo) {
  return new Promise((ok, fallo) => {
    const lector = new FileReader();
    lector.onerror = () => fallo(new Error('lectura'));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => fallo(new Error('imagen'));
      img.onload = () => {
        const k = Math.min(1, 256 / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL('image/png'));
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  });
}
function campoLogo(inicial) {
  let logo = inicial || '';
  const vista = h('img', { class: 'logo-prev', alt: '' });
  const pintar = () => { vista.hidden = !logo; if (logo) vista.src = logo; };
  const selector = h('input', { type: 'file', accept: 'image/*', hidden: true });
  selector.addEventListener('change', async () => {
    const f = selector.files[0]; if (!f) return;
    try { logo = await leerLogo(f); pintar(); Sonido.tic(); } catch (e) { toast('No se pudo leer esa imagen'); }
    selector.value = '';
  });
  pintar();
  const nodo = h('div', { class: 'fila-btn logo-fila' }, btn('Elegir logo…', () => selector.click(), 'Elegir el logo'), btn('Quitar', () => { logo = ''; pintar(); }, 'Quitar el logo'), vista, selector);
  return { nodo, valor: () => logo };
}
/* ---------- Idioma ---------- */
function cambiarIdioma(c) {
  datos.idioma = c; guardar(); Idioma.poner(c); Sonido.tic();
}
function selectorIdioma() {
  const fila = h('div', { class: 'seg idiomas', role: 'group', 'aria-label': 'Idioma' });
  const marcar = () => fila.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === datos.idioma)));
  Idioma.LISTA.forEach(([c, n]) => fila.append(h('button', { class: 'btn', type: 'button', 'data-v': c, lang: c, onclick: () => { cambiarIdioma(c); marcar(); } }, n)));
  marcar();
  return fila;
}
function construirIdioma() {
  const boton = $('#btn-idioma'), menu = $('#menu-idioma');
  const cerrar = () => { menu.hidden = true; boton.setAttribute('aria-expanded', 'false'); };
  const marcar = () => menu.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === datos.idioma)));
  Idioma.LISTA.forEach(([c, n]) => menu.append(h('button', { class: 'idioma-op', type: 'button', 'data-v': c, lang: c, onclick: () => { cambiarIdioma(c); marcar(); cerrar(); } }, h('b', {}, c.toUpperCase()), n)));
  boton.addEventListener('click', () => { const abrir = menu.hidden; Sonido.clic(); menu.hidden = !abrir; boton.setAttribute('aria-expanded', String(abrir)); if (abrir) marcar(); });
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('#menu-idioma') && !e.target.closest('#btn-idioma')) cerrar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
}
function asistenteInicial() {
  const velo = h('div', { class: 'velo' });
  const nombre = h('input', { class: 'campo', placeholder: 'Nombre del centro (opcional)', autocomplete: 'off' });
  const logo = campoLogo('');
  const c1 = h('input', { type: 'password', class: 'campo', placeholder: 'Contraseña para poder editar', autocomplete: 'new-password' });
  const c2 = h('input', { type: 'password', class: 'campo', placeholder: 'Repite la contraseña', autocomplete: 'new-password' });
  const error = h('p', { class: 'error' }, '\u00a0');
  const caja = h('div', { class: 'dialogo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bienvenida' });
  const empezar = h('button', { class: 'btn primario', type: 'button' }, 'Empezar');
  const falla = (m) => { error.textContent = m; Sonido.error(); caja.classList.remove('tiembla'); void caja.offsetWidth; caja.classList.add('tiembla'); };
  empezar.addEventListener('click', async () => {
    if (c1.value.length < 4) return falla('La contraseña tiene que tener al menos 4 caracteres.');
    if (c1.value !== c2.value) return falla('Las dos contraseñas no coinciden.');
    datos.centro = { nombre: nombre.value.trim(), logo: logo.valor() };
    datos.clave = await crearClave(c1.value);
    datos.configurado = true;
    guardar(); aplicarCentro(); Sonido.ok();
    velo.classList.add('saliendo'); setTimeout(() => velo.remove(), 180);
    toast('Todo listo');
  });
  [c1, c2].forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') empezar.click(); }));
  caja.append(h('p', { class: 'suave' }, 'Idioma · Language · Sprache · Langue'), selectorIdioma(), h('h2', {}, 'Bienvenido'), h('p', { class: 'suave' }, 'Vamos a dejarlo listo. El nombre y el logo del centro saldrán abajo en la pantalla (puedes cambiarlos cuando quieras).'),
    nombre, logo.nodo, h('p', { class: 'suave' }, 'Elige una contraseña: se pedirá cada vez que alguien quiera cambiar datos.'), c1, c2, error, h('div', { class: 'pie' }, empezar));
  velo.append(caja); document.body.append(velo); Sonido.abrir(); nombre.focus();
}
function editorCentro() {
  const nombre = h('input', { class: 'campo', value: (datos.centro && datos.centro.nombre) || '', placeholder: 'Nombre del centro', autocomplete: 'off' });
  const logo = campoLogo(datos.centro && datos.centro.logo);
  dialogo('Nombre y logo del centro', h('div', {}, nombre, logo.nodo), { guardar: () => { datos.centro = { nombre: nombre.value.trim(), logo: logo.valor() }; guardar(); aplicarCentro(); toast('Datos del centro guardados'); } });
  nombre.focus();
}
function editorProyecto() {
  const campo = h('input', { class: 'campo', value: datos.proyecto || '', placeholder: 'Nombre del proyecto', autocomplete: 'off' });
  dialogo('Nombre del proyecto', h('div', {}, h('p', { class: 'suave' }, 'Es el nombre de la pestaña del calendario (por ejemplo «Tutoría» o «Proyecto Viera»).'), campo), { guardar: () => {
    const v = campo.value.trim();
    if (!v) { toast('Escribe un nombre'); return false; }
    datos.proyecto = v; guardar(); aplicarNombres(); mostrar('viera'); toast('Nombre guardado');
  } });
  campo.focus();
}
function dialogoCambiarClave() {
  const vieja = h('input', { type: 'password', class: 'campo', placeholder: 'Contraseña actual', autocomplete: 'off' });
  const nueva = h('input', { type: 'password', class: 'campo', placeholder: 'Contraseña nueva', autocomplete: 'new-password' });
  const rep = h('input', { type: 'password', class: 'campo', placeholder: 'Repite la contraseña nueva', autocomplete: 'new-password' });
  const error = h('p', { class: 'error' }, '\u00a0');
  const d = dialogo('Cambiar contraseña', h('div', {}, vieja, nueva, rep, error), { texto: 'Cambiar', guardar: async () => {
    const falla = (m) => { error.textContent = m; Sonido.error(); d.caja.classList.remove('tiembla'); void d.caja.offsetWidth; d.caja.classList.add('tiembla'); return false; };
    if (!(await verificarClave(vieja.value))) return falla('La contraseña actual no es correcta.');
    if (nueva.value.length < 4) return falla('La nueva tiene que tener al menos 4 caracteres.');
    if (nueva.value !== rep.value) return falla('Las dos contraseñas nuevas no coinciden.');
    datos.clave = await crearClave(nueva.value); guardar(); toast('Contraseña cambiada');
  } });
  [vieja, nueva, rep].forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') d.enviar(); }));
  vieja.focus();
}

/* ---------- Hoy, herramientas y copia de seguridad ---------- */
function todosAlumnos() {
  const r = [];
  for (const cod of codigosMesas()) for (let k = 0; k < datos.capacidad[cod]; k++) { const n = (datos.nombres[cod][k] || '').trim(); if (n) r.push(n); }
  return r;
}
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function contar(el, hasta) {
  if (esLigero() || !(hasta > 0)) { el.textContent = hasta; return; }
  const t0 = performance.now(), dur = 700;
  const paso = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(hasta * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}
function dato(valor, etiqueta, clase) {
  const b = h('b', {}, valor);
  if (/^\d+$/.test(valor)) { b.textContent = '0'; contar(b, +valor); }
  return h('div', { class: 'dato ' + (clase || '') }, b, h('span', {}, etiqueta));
}

function renderHoy() {
  const hoy = hoyReal(), idx = wd(hoy), fila = idx < 5 ? datos.horario[DIAS[idx]] : null;
  const alumnos = todosAlumnos().length;
  const plazas = codigosMesas().reduce((s, c) => s + datos.capacidad[c], 0);
  const futuros = Object.keys(datos.viera).filter((k) => k >= iso(hoy)).sort();
  const prox = futuros.length ? deIso(futuros[0]) : null;
  const dif = prox ? Math.round((prox - hoy) / 864e5) : null;
  const clases = fila
    ? HORAS.map((hr, r) => { const m = (fila[r] || '').trim(); return h('div', { class: 'hoy-fila' + (m ? '' : ' vacia'), style: m ? '--m:' + colorMateria(m) : null }, h('span', { class: 'hoy-hora' }, hr), h('span', { class: 'hoy-mat' }, m || 'Libre')); })
    : [h('p', { class: 'vacio' }, 'Hoy es ' + DIAS_LARGO[idx] + ': no hay clase.')];
  const enc = datos.encargados.filter(([t, n]) => t || n).slice(0, 5);
  const aus = datos.asistencia[iso(hoy)] || [];
  const etqViera = TEXTO_VIERA + (dif > 0 ? ' · en ' + dif + (dif === 1 ? ' día' : ' días') : '');
  return h('section', { class: 'seccion' }, cab(mayus(DIAS_LARGO[idx]) + ' ' + hoy.getDate(), MESES[hoy.getMonth()] + ' ' + hoy.getFullYear()),
    h('div', { class: 'hoy-grid sec-cuerpo' }, h('div', { class: 'hoy-clases' }, clases),
      h('div', { class: 'hoy-datos' }, h('div', { class: 'hoy-duo' }, dato(String(alumnos), 'Alumnos'), dato(String(plazas - alumnos), 'Asientos libres')),
        aus.length ? h('div', { class: 'dato avisos enc-hoy' }, h('span', {}, 'Ausentes hoy'), h('p', {}, aus.join(', '))) : null,
        enc.length ? h('div', { class: 'dato avisos enc-hoy' }, h('span', {}, 'Encargados'), enc.map(([t, n]) => h('p', {}, h('b', {}, t || '—'), ' · ' + (n || 'sin asignar')))) : null,
        dato(dif === 0 ? 'Hoy' : prox ? prox.getDate() + ' ' + MESES[prox.getMonth()].slice(0, 3) : '—', etqViera, 'verde'),
        h('div', { class: 'dato avisos' }, h('span', {}, 'Avisos'), h('p', {}, datos.avisos || 'Sin avisos. Puedes añadirlos con la llave de arriba a la derecha → Avisos de la clase.')))));
}

let temp = { total: 300, resto: 300, id: null, el: null };
const yaSalieron = new Set();
function pintarReloj() {
  if (temp.el) temp.el.textContent = pad(Math.floor(temp.resto / 60)) + ':' + pad(temp.resto % 60);
  if (temp.barra) temp.barra.style.width = (temp.total ? (temp.resto / temp.total) * 100 : 0) + '%';
}
function pararTemp() { clearInterval(temp.id); temp.id = null; }
function textoBtnTemp(t) { const b = document.querySelector('#btn-temp'); if (b) b.textContent = t; }
function pitar() { Sonido.fin(); }
function alternarTemp() {
  Sonido.clic();
  if (temp.id) { pararTemp(); textoBtnTemp('Seguir'); Sonido.pausa(); return; }
  if (temp.resto <= 0) temp.resto = temp.total;
  if (temp.el) temp.el.classList.remove('fin');
  textoBtnTemp('Pausar'); pintarReloj(); Sonido.inicio();
  temp.id = setInterval(() => {
    temp.resto--; pintarReloj(); if (temp.resto > 0 && temp.resto <= 5) Sonido.tic();
    if (temp.resto <= 0) { pararTemp(); if (temp.el) temp.el.classList.add('fin'); textoBtnTemp('Iniciar'); pitar(); }
  }, 1000);
}
function ponerTiempo(seg) {
  Sonido.clic(); pararTemp(); temp.total = temp.resto = seg; if (temp.el) temp.el.classList.remove('fin'); pintarReloj(); textoBtnTemp('Iniciar'); }

/* ---------- Dado 3D, moneda 3D y sorteo animado ---------- */
const sinMovimiento = () => document.documentElement.classList.contains('ligero') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const aleatorio = (a, b) => a + Math.random() * (b - a);
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
// Giro del cubo que deja cada cara de frente: [rotateX, rotateY]
const GIRO_DADO = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
const FACETA = { 1: 'rotateY(0deg)', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };

function crearDado() {
  const caras = [1, 2, 3, 4, 5, 6].map((n) => h('div', { class: 'dado-cara', style: '--t:' + FACETA[n] },
    Array.from({ length: 9 }, (_, i) => h('i', { class: PIPS[n].includes(i) ? 'pip' : '' }))));
  const cubo = h('div', { class: 'dado-cubo' }, ...caras);
  const salto = h('div', { class: 'dado-salto' }, cubo);
  const sombra = h('div', { class: 'dado-sombra' });
  const nodo = h('div', { class: 'dado-escena', 'aria-hidden': 'true' }, salto, sombra);
  const estado = { x: -24, y: 32, girando: false };
  cubo.style.transform = 'rotateX(-24deg) rotateY(32deg)'; // reposo inicial: se ven tres caras
  return { nodo, cubo, salto, sombra, estado };
}
function tirarDado(d, res) {
  if (d.estado.girando) return;
  d.estado.girando = true;
  const n = 1 + Math.floor(Math.random() * 6), [fx, fy] = GIRO_DADO[n];
  const quieto = sinMovimiento(), dur = quieto ? 200 : 1500 + Math.random() * 300;
  const x0 = d.estado.x, y0 = d.estado.y;
  const x1 = fx + 360 * (2 + Math.floor(Math.random() * 2)) * (Math.random() < 0.5 ? 1 : -1);
  const y1 = fy + 360 * (2 + Math.floor(Math.random() * 2)) * (Math.random() < 0.5 ? 1 : -1);
  res.textContent = ''; res.classList.remove('pop');
  Sonido.clic();
  let ticks = 0; const tic = setInterval(() => { if (++ticks < 9) Sonido.tic(); }, dur / 9);
  const g = d.cubo.animate([
    { transform: 'rotateX(' + x0 + 'deg) rotateY(' + y0 + 'deg) rotateZ(0deg)' },
    { transform: 'rotateX(' + (x0 + (x1 - x0) * 0.55) + 'deg) rotateY(' + (y0 + (y1 - y0) * 0.55) + 'deg) rotateZ(18deg)', offset: 0.55 },
    { transform: 'rotateX(' + x1 + 'deg) rotateY(' + y1 + 'deg) rotateZ(0deg)' }
  ], { duration: dur, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'forwards' });
  const sal = quieto ? null : d.salto.animate([
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(-5.2rem) scale(1.18)', offset: 0.32, easing: 'cubic-bezier(.5,0,.9,.6)' },
    { transform: 'translateY(0) scale(1)', offset: 0.62 },
    { transform: 'translateY(-1.1rem) scale(1.04)', offset: 0.78, easing: 'cubic-bezier(.5,0,.9,.6)' },
    { transform: 'translateY(0) scale(1)', offset: 0.92 },
    { transform: 'translateY(-.25rem)', offset: 0.96 },
    { transform: 'translateY(0)' }
  ], { duration: dur, fill: 'forwards' });
  const som = quieto ? null : d.sombra.animate([
    { transform: 'scale(1)', opacity: 0.55 }, { transform: 'scale(.5)', opacity: 0.2, offset: 0.32 }, { transform: 'scale(1)', opacity: 0.55, offset: 0.62 },
    { transform: 'scale(.8)', opacity: 0.4, offset: 0.78 }, { transform: 'scale(1)', opacity: 0.55 }
  ], { duration: dur, fill: 'forwards' });
  g.onfinish = () => {
    clearInterval(tic);
    d.estado.x = fx; d.estado.y = fy;
    d.cubo.style.transform = 'rotateX(' + fx + 'deg) rotateY(' + fy + 'deg)';
    [g, sal, som].forEach((a) => a && a.cancel());
    d.estado.girando = false;
    res.textContent = String(n); res.style.setProperty('--c', '#38BDF8'); res.classList.add('pop'); Sonido.ok();
  };
}

function svgNodo(cuerpo) { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + cuerpo + '</svg>'; return t.content.firstChild; }
const DIBUJO_CARA = '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="3" opacity=".55"/><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 4" opacity=".5"/>'
  + '<circle cx="50" cy="52" r="20" fill="currentColor" opacity=".92"/><circle cx="43" cy="47" r="3.2" fill="#fff6c8"/><circle cx="57" cy="47" r="3.2" fill="#fff6c8"/><path d="M41 57q9 9 18 0" fill="none" stroke="#fff6c8" stroke-width="3.2" stroke-linecap="round"/>'
  + '<path d="M30 28q4-9 14-10M70 28q-4-9-14-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
const DIBUJO_CRUZ = '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="3" opacity=".55"/><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 4" opacity=".5"/>'
  + '<path d="M43 20h14v23h23v14H57v23H43V57H20V43h23z" fill="currentColor" opacity=".92"/><circle cx="50" cy="50" r="5" fill="#fff6c8"/>'
  + '<g fill="currentColor" opacity=".8"><circle cx="24" cy="24" r="3"/><circle cx="76" cy="24" r="3"/><circle cx="24" cy="76" r="3"/><circle cx="76" cy="76" r="3"/></g>';

function crearMoneda() {
  const canto = Array.from({ length: 7 }, (_, i) => h('div', { class: 'moneda-canto', style: '--z:' + ((i - 3) * 2) + 'px' }));
  const a = h('div', { class: 'moneda-cara cara-a' }, svgNodo(DIBUJO_CARA));
  const b = h('div', { class: 'moneda-cara cara-b' }, svgNodo(DIBUJO_CRUZ));
  const disco = h('div', { class: 'moneda-disco' }, ...canto, a, b);
  const salto = h('div', { class: 'moneda-salto' }, disco);
  const sombra = h('div', { class: 'moneda-sombra' });
  const nodo = h('div', { class: 'moneda-escena', 'aria-hidden': 'true' }, salto, sombra);
  const estado = { lado: 0, girando: false };
  return { nodo, disco, salto, sombra, estado };
}
function tirarMoneda(m, res) {
  if (m.estado.girando) return;
  m.estado.girando = true;
  const cara = Math.random() < 0.5, final = cara ? 0 : 180;
  const quieto = sinMovimiento(), dur = quieto ? 200 : 1900;
  const vueltas = 360 * (5 + Math.floor(Math.random() * 3));
  const desde = m.estado.lado;
  res.textContent = ''; res.classList.remove('pop');
  Sonido.clic();
  const tics = [0.3, 0.45, 0.58, 0.7, 0.8, 0.88, 0.94].map((f) => setTimeout(Sonido.tic, dur * f));
  const g = m.disco.animate([
    { transform: 'rotateX(' + desde + 'deg)' },
    { transform: 'rotateX(' + (desde + (vueltas + final - desde) * 0.5) + 'deg)', offset: 0.45 },
    { transform: 'rotateX(' + (vueltas + final) + 'deg)' }
  ], { duration: dur, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'forwards' });
  const sal = quieto ? null : m.salto.animate([
    { transform: 'translateY(0) scale(1)' },
    { transform: 'translateY(-6.4rem) scale(1.45)', offset: 0.42, easing: 'cubic-bezier(.5,0,.9,.55)' },
    { transform: 'translateY(0) scale(1)', offset: 0.82 },
    { transform: 'translateY(-1rem) scale(1.06)', offset: 0.9, easing: 'cubic-bezier(.5,0,.9,.55)' },
    { transform: 'translateY(0) scale(1)', offset: 0.97 },
    { transform: 'translateY(0)' }
  ], { duration: dur, fill: 'forwards' });
  const som = quieto ? null : m.sombra.animate([
    { transform: 'scale(1)', opacity: 0.5 }, { transform: 'scale(.4)', opacity: 0.15, offset: 0.42 }, { transform: 'scale(1)', opacity: 0.5, offset: 0.82 },
    { transform: 'scale(.85)', opacity: 0.38, offset: 0.9 }, { transform: 'scale(1)', opacity: 0.5 }
  ], { duration: dur, fill: 'forwards' });
  g.onfinish = () => {
    tics.forEach(clearTimeout);
    m.estado.lado = final;
    m.disco.style.transform = 'rotateX(' + final + 'deg)';
    [g, sal, som].forEach((x) => x && x.cancel());
    m.estado.girando = false;
    res.textContent = cara ? 'Cara' : 'Cruz'; res.style.setProperty('--c', '#FACC15'); res.classList.add('pop'); Sonido.ok();
    if (!quieto) m.disco.animate([{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 500 });
  };
}

function mostrarNombre(caja, n, animar) {
  const t = h('span', { class: 'sorteo-txt' }, n);
  caja.replaceChildren(t); caja.style.setProperty('--c', colorAlumno(n)); caja.classList.add('lleno');
  if (animar && !sinMovimiento()) t.animate([{ transform: 'translateY(55%) scale(.9)', opacity: 0, filter: 'blur(5px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: animar, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
// Confeti que sale del centro del sorteo
function confeti(capa, color) {
  if (sinMovimiento()) return;
  const cols = [color, '#FACC15', '#38BDF8', '#F472B6', '#34D399', '#FB923C', '#A78BFA'];
  const r = capa.getBoundingClientRect();
  for (let i = 0; i < 46; i++) {
    const p = h('i', { class: 'confeti-p' });
    const w = aleatorio(.35, .7), ang = aleatorio(0, Math.PI * 2), dist = aleatorio(.5, 1) * Math.max(r.width, r.height) * 0.62;
    p.style.cssText = 'left:50%;top:50%;width:' + w + 'rem;height:' + (w * aleatorio(.4, 1.1)) + 'rem;background:' + cols[i % cols.length] + ';border-radius:' + (Math.random() < 0.3 ? '50%' : '.1rem');
    capa.append(p);
    const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist * 0.8 - 40;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.2) rotate(0)', opacity: 1 },
      { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(1) rotate(' + aleatorio(-260, 260) + 'deg)', opacity: 1, offset: 0.55 },
      { transform: 'translate(calc(-50% + ' + dx * 1.05 + 'px),calc(-50% + ' + (dy + 150) + 'px)) scale(.8) rotate(' + aleatorio(-420, 420) + 'deg)', opacity: 0 }
    ], { duration: aleatorio(1100, 1700), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
  const onda = h('i', { class: 'sorteo-onda' }); onda.style.setProperty('--c', color); capa.append(onda);
  onda.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .8 }, { transform: 'translate(-50%,-50%) scale(2.2)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => onda.remove();
}
let sorteando = false;
function sortear(caja, info, capa) {
  if (sorteando) return;
  const todos = todosAlumnos();
  if (!todos.length) { caja.textContent = 'No hay alumnos escritos'; return; }
  let pool = todos.filter((n) => !yaSalieron.has(n));
  if (!pool.length) { yaSalieron.clear(); pool = todos; toast('Ya han salido todos: empezamos otra vez'); }
  const elegido = pool[Math.floor(Math.random() * pool.length)];
  sorteando = true; caja.classList.remove('pop', 'ganador'); caja.classList.add('girando');
  const quieto = sinMovimiento(), pasos = quieto ? 6 : 24;
  let i = 0, previo = '';
  const paso = () => {
    const ultimo = i >= pasos;
    let n = elegido;
    if (!ultimo) { do { n = todos[Math.floor(Math.random() * todos.length)]; } while (todos.length > 1 && n === previo); }
    previo = n;
    // La rueda se frena poco a poco: cada nombre aguanta más que el anterior
    const espera = quieto ? 70 : 55 + Math.pow(i / pasos, 2.6) * 380;
    mostrarNombre(caja, n, Math.min(espera, 170));
    if (!ultimo) Sonido.tic();
    if (ultimo) {
      caja.classList.remove('girando'); caja.classList.add('ganador');
      yaSalieron.add(elegido); Sonido.ok(); setTimeout(Sonido.ok, 160);
      caja.classList.remove('pop'); void caja.offsetWidth; caja.classList.add('pop');
      confeti(capa, colorAlumno(elegido));
      info.textContent = yaSalieron.size + ' de ' + todos.length + ' ya han salido';
      sorteando = false;
      return;
    }
    i++; setTimeout(paso, espera);
  };
  paso();
}

async function copiaGuardar() { if (await window.api.copiaGuardar(JSON.stringify(datos, null, 2))) { Sonido.ok(); toast('Copia guardada'); } }
async function copiaCargarAhora() {
    const t = await window.api.copiaCargar();
    if (!t) return;
    try {
      const nuevo = normalizarDatos(JSON.parse(t));
      if (!nuevo.configurado) { nuevo.centro = datos.centro; nuevo.clave = datos.clave; nuevo.proyecto = datos.proyecto; nuevo.configurado = datos.configurado; }
      datos = nuevo; guardar(); aplicarNombres(); aplicarCentro();
      aplicarTema(datos.tema); aplicarLigero(); aplicarMenu(); aplicarAspecto(); mostrar(seccion); toast('Copia cargada');
    } catch (e) { toast('Ese archivo no es una copia válida'); }
}
function copiaCargar() { pedirPassword(copiaCargarAhora); }

function renderHerramientas() {
  const reloj = h('div', { class: 'reloj' });
  temp.el = reloj;
  const barraT = h('div', { class: 'barra-t' }, h('i'));
  temp.barra = barraT.firstChild; pintarReloj();
  const minutos = h('input', { class: 'campo corto', type: 'number', min: '1', max: '180', placeholder: 'min', value: String(Math.round(temp.total / 60)) });
  const presets = datos.presets.map((m) => btn(m + ' min', () => ponerTiempo(m * 60), m + ' minutos'));
  const caja = h('div', { class: 'sorteo-nombre' }, '¿A quién le toca?');
  const capaConfeti = h('div', { class: 'confeti-capa', 'aria-hidden': 'true' });
  const cajaSorteo = h('div', { class: 'sorteo-wrap' }, caja, capaConfeti);
  const dado = crearDado(), moneda = crearMoneda();
  const resultado = h('div', { class: 'dado-res', 'aria-live': 'polite' });
  const escenario = h('div', { class: 'dado-escenario' }, dado.nodo, moneda.nodo);
  const info = h('p', { class: 'sorteo-info' }, yaSalieron.size ? yaSalieron.size + ' ya han salido' : '');
  return h('section', { class: 'seccion' }, cab('Herramientas', 'Temporizador, sorteo y copia'),
    h('div', { class: 'herr-grid sec-cuerpo' },
      h('div', { class: 'panel-h' }, h('h2', {}, 'Temporizador'), reloj, barraT,
        h('div', { class: 'fila-btn' }, h('button', { class: 'btn primario', id: 'btn-temp', type: 'button', onclick: alternarTemp }, temp.id ? 'Pausar' : 'Iniciar'), btn('Reiniciar', () => ponerTiempo(temp.total), 'Reiniciar')),
        h('div', { class: 'fila-btn' }, ...presets, stepper(minutos, 1, 180), btn('Poner', () => { const m = Math.max(1, Math.min(180, +minutos.value || 0)); if (minutos.value) ponerTiempo(m * 60); }, 'Poner minutos'))),
      h('div', { class: 'panel-h' }, h('h2', {}, 'Sorteo de alumnos'), cajaSorteo, info,
        h('div', { class: 'fila-btn' }, h('button', { class: 'btn primario', type: 'button', onclick: () => sortear(caja, info, capaConfeti) }, 'Sortear alumno'), btn('Reiniciar', () => { yaSalieron.clear(); info.textContent = ''; if (sorteando) return; caja.className = 'sorteo-nombre'; caja.textContent = '¿A quién le toca?'; }, 'Reiniciar el sorteo'))),
      h('div', { class: 'panel-h' }, h('h2', {}, 'Dado y moneda'), escenario, resultado,
        h('div', { class: 'fila-btn' }, h('button', { class: 'btn primario', type: 'button', onclick: () => tirarDado(dado, resultado) }, 'Tirar dado'), btn('Cara o cruz', () => tirarMoneda(moneda, resultado), 'Cara o cruz'))),
      h('div', { class: 'panel-h copia' }, h('h2', {}, 'Copia de seguridad'), h('p', {}, 'Guarda todos los datos en un archivo, por seguridad o para llevarlos a otro ordenador. Al cargar una copia se sustituyen los datos actuales.'),
        h('div', { class: 'fila-btn' }, btn('Guardar copia…', copiaGuardar, 'Guardar copia de seguridad'), btn('Cargar copia…', copiaCargar, 'Cargar copia de seguridad')))));
}

function mezclarGrupos() {
  const todos = todosAlumnos();
  if (!todos.length) { toast('Primero escribe los nombres en Asientos'); return; }
  if (!confirm('Se van a sustituir los grupos actuales por unos al azar. ¿Seguro?')) return;
  for (let i = todos.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [todos[i], todos[k]] = [todos[k], todos[i]]; }
  datos.grupos = Array.from({ length: NUM_GRUPOS }, (_, g) => Array.from({ length: 4 }, (_, k) => todos[g * 4 + k] || ''));
  guardar(); mostrar('grupos'); Sonido.mezcla(); setTimeout(Sonido.ok, 320);
  const fuera = todos.length - NUM_GRUPOS * 4;
  toast(fuera > 0 ? 'Grupos mezclados. No caben ' + fuera + ' alumnos' : 'Grupos mezclados');
}

$('#btn-pantalla').addEventListener('click', () => { Sonido.clic(); window.api.pantallaCompleta(); });
function aplicarSonido() { $('#btn-sonido').setAttribute('aria-pressed', String(datos.sonido !== false)); }
$('#btn-sonido').addEventListener('click', () => { datos.sonido = datos.sonido === false; guardar(); aplicarSonido(); Sonido.ok(); });
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrirPaleta(); return; }
  if (e.key === 'F11') { e.preventDefault(); window.api.pantallaCompleta(); return; }
  const escribiendo = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
  const ix = e.key === '0' ? 9 : +e.key - 1;
  if (/^[0-9]$/.test(e.key) && SECCIONES[ix] && !escribiendo && !document.querySelector('.velo') && !e.ctrlKey && !e.altKey) { Sonido.nav(ix); mostrar(SECCIONES[ix][0]); }
});

/* ---------- Diálogos y editores (protegidos con contraseña) ---------- */
function dialogo(titulo, cuerpo, { guardar: alGuardar, texto = 'Guardar' } = {}) {
  const velo = h('div', { class: 'velo' });
  const caja = h('div', { class: 'dialogo', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo });
  const teclas = (e) => { if (e.key === 'Escape') cerrar(); };
  const cerrar = (callado) => { document.removeEventListener('keydown', teclas); velo.classList.add('saliendo'); setTimeout(() => velo.remove(), 180); if (callado !== true) Sonido.cerrar(); };
  const terminar = () => { if (alGuardar) Sonido.ok(); cerrar(true); };
  const enviar = () => {
    if (!alGuardar) { terminar(); return; }
    const r = alGuardar();
    if (r && typeof r.then === 'function') r.then((ok) => { if (ok !== false) terminar(); });
    else if (r !== false) terminar();
  };
  document.addEventListener('keydown', teclas);
  velo.addEventListener('mousedown', (e) => { if (e.target === velo) cerrar(); });
  caja.append(h('h2', {}, titulo), cuerpo, h('div', { class: 'pie' }, h('button', { class: 'btn', type: 'button', onclick: () => cerrar() }, 'Cancelar'), h('button', { class: 'btn primario', type: 'button', onclick: enviar }, texto)));
  velo.append(caja); document.body.append(velo); Sonido.abrir();
  return { caja, cerrar, enviar };
}

function pedirPassword(alExito) {
  const campo = h('input', { type: 'password', class: 'campo', placeholder: 'Contraseña', autocomplete: 'off' });
  const error = h('p', { class: 'error' }, '\u00a0');
  const d = dialogo('Acceso protegido', h('div', {}, h('p', { class: 'suave' }, 'Introduce la contraseña para modificar este apartado:'), campo, error), {
    texto: 'Entrar',
    guardar: async () => {
      if (await verificarClave(campo.value)) { setTimeout(alExito, 200); return true; }
      error.textContent = 'Contraseña incorrecta, inténtalo de nuevo.'; Sonido.error();
      campo.value = ''; campo.focus();
      d.caja.classList.remove('tiembla'); void d.caja.offsetWidth; d.caja.classList.add('tiembla');
      return false;
    }
  });
  campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') d.enviar(); });
  campo.focus();
}

function editorNombres() {
  mostrar('asientos');
  const campos = {};
  const cols = FILAS.map((f) => h('div', { class: 'ed-col', style: '--c:' + FILA_COLOR[f] }, h('h3', {}, 'Fila ' + f),
    ...Array.from({ length: MESAS_POR_FILA }, (_, j) => {
      const cod = f + (j + 1);
      campos[cod] = Array.from({ length: datos.capacidad[cod] }, (_, k) => h('input', { class: 'campo', value: datos.nombres[cod][k] || '', 'aria-label': cod + ' asiento ' + (k + 1) }));
      return h('div', { class: 'ed-mesa' }, h('b', {}, cod), h('div', {}, ...campos[cod]));
    })));
  dialogo('Modificar nombres', h('div', { class: 'ed-cols' }, ...cols), { guardar: () => {
    for (const cod in campos) {
      const nuevos = campos[cod].map((i) => i.value.trim());
      while (nuevos.length < 3) nuevos.push(datos.nombres[cod][nuevos.length] || '');
      datos.nombres[cod] = nuevos;
    }
    guardar(); mostrar('asientos'); toast('Nombres guardados');
  } });
  campos.A1[0].focus();
}

function editorCapacidad() {
  mostrar('asientos');
  const sel = { ...datos.capacidad };
  const cuerpo = h('div', {}, h('p', { class: 'suave' }, 'Elige cuántos alumnos se sientan en cada mesa.'));
  for (const f of FILAS) {
    cuerpo.append(h('div', { class: 'ed-col', style: '--c:' + FILA_COLOR[f] }, h('h3', {}, 'Fila ' + f)));
    for (let j = 1; j <= MESAS_POR_FILA; j++) {
      const cod = f + j, seg = h('div', { class: 'seg' });
      [2, 3].forEach((v) => seg.append(h('button', { type: 'button', 'aria-pressed': String(sel[cod] === v), onclick: () => {
        sel[cod] = v; seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(+x.textContent === v)));
      } }, String(v))));
      cuerpo.append(h('div', { class: 'cap-fila' }, h('b', {}, cod), seg));
    }
  }
  dialogo('Modificar número de mesas', cuerpo, { guardar: () => { datos.capacidad = sel; guardar(); mostrar('asientos'); toast('Mesas actualizadas'); } });
}

function editorHorarios() {
  mostrar('horarios');
  const campos = {};
  const tabla = h('table', { class: 'ed-tabla' }, h('tr', {}, h('th'), ...DIAS.map((d) => h('th', {}, d))),
    ...HORAS.map((hr, r) => h('tr', {}, h('th', {}, hr), ...DIAS.map((d) => {
      const i = h('input', { class: 'campo', value: datos.horario[d][r] || '', 'aria-label': d + ' ' + hr });
      campos[d + '|' + r] = i;
      return h('td', {}, i);
    }))));
  dialogo('Modificar horarios', tabla, { guardar: () => {
    for (const k in campos) { const [d, r] = k.split('|'); datos.horario[d][+r] = campos[k].value.trim(); }
    guardar(); mostrar('horarios'); toast('Horario guardado');
  } });
  campos['Lunes|0'].focus();
}

function editorProfesorado() {
  mostrar('profesorado');
  const filas = [], caja = h('div');
  const anadir = (p = '', m = '') => {
    const e1 = h('input', { class: 'campo', value: p, placeholder: 'Profesor/a' }), e2 = h('input', { class: 'campo', value: m, placeholder: 'Materia' });
    const par = [e1, e2];
    const fila = h('div', { class: 'ed-prof' }, e1, e2, h('button', { class: 'x', type: 'button', 'aria-label': 'Quitar', onclick: () => { fila.remove(); filas.splice(filas.indexOf(par), 1); } }, '✕'));
    filas.push(par); caja.append(fila);
    return e1;
  };
  datos.profesorado.forEach(([p, m]) => anadir(p, m));
  if (!filas.length) anadir();
  const cuerpo = h('div', {}, caja, btn('+  Añadir profesor/a', () => anadir().focus()));
  dialogo('Modificar profesorado o materia', cuerpo, { guardar: () => {
    datos.profesorado = filas.map(([a, b]) => [a.value.trim(), b.value.trim()]).filter(([a, b]) => a || b);
    guardar(); mostrar('profesorado'); toast('Profesorado guardado');
  } });
  filas[0][0].focus();
}

function editorEncargados() {
  mostrar('encargados');
  const filas = [], caja = h('div');
  const nombres = new Set();
  for (const cod of codigosMesas()) (datos.nombres[cod] || []).forEach((n) => { if (n && n.trim()) nombres.add(n.trim()); });
  datos.grupos.forEach((g) => g.forEach((n) => { if (n && n.trim()) nombres.add(n.trim()); }));
  const sugerencias = h('datalist', { id: 'dl-alumnos' }, [...nombres].sort((x, y) => x.localeCompare(y, 'es')).map((n) => h('option', { value: n })));
  const anadir = (t = '', n = '') => {
    const e1 = h('input', { class: 'campo', value: t, placeholder: 'Tarea o trabajo', 'aria-label': 'Tarea o trabajo' });
    const e2 = h('input', { class: 'campo', value: n, placeholder: 'Alumno/a', 'aria-label': 'Alumno o alumna', list: 'dl-alumnos' });
    const par = [e1, e2];
    const fila = h('div', { class: 'ed-prof' }, e1, e2, h('button', { class: 'x', type: 'button', 'aria-label': 'Quitar', onclick: () => { fila.remove(); filas.splice(filas.indexOf(par), 1); } }, '✕'));
    filas.push(par); caja.append(fila);
    return e1;
  };
  datos.encargados.forEach(([t, n]) => anadir(t, n));
  if (!filas.length) anadir();
  const cab2 = h('div', { class: 'ed-prof ed-enc-cab' }, h('span', {}, 'Tarea o trabajo'), h('span', {}, 'Alumno/a'), h('span'));
  const cuerpo = h('div', {}, cab2, caja, btn('+  Añadir encargo', () => anadir().focus()), sugerencias);
  dialogo('Modificar encargados', cuerpo, { guardar: () => {
    datos.encargados = filas.map(([a, b]) => [a.value.trim(), b.value.trim()]).filter(([a, b]) => a || b);
    guardar(); mostrar('encargados'); toast('Encargados guardados');
  } });
  filas[0][0].focus();
}

function editorViera() {
  mostrar('viera');
  const marcados = { ...datos.viera };
  let [y, m] = vieraYM;
  const titulo = h('h1'), zona = h('div');
  const pintar = () => {
    titulo.textContent = MESES[m - 1] + ' ' + y;
    zona.replaceChildren(calendario(y, m, marcados, (k) => { if (k in marcados) delete marcados[k]; else marcados[k] = TEXTO_VIERA; pintar(); }));
  };
  const mover = (d) => { m += d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } pintar(); };
  const cuerpo = h('div', { class: 'ed-cal' }, h('p', { class: 'suave' }, 'Pulsa un día para poner o quitar «' + TEXTO_VIERA + '».'),
    h('div', { class: 'cal-cab' }, titulo, h('div', { class: 'cal-nav' }, btn('‹', () => mover(-1), 'Mes anterior'), btn('›', () => mover(1), 'Mes siguiente'))), zona);
  pintar();
  dialogo('Modificar planing del proyecto', cuerpo, { guardar: () => { datos.viera = marcados; vieraYM = [y, m]; guardar(); mostrar('viera'); toast('Planing guardado'); } });
}

function editorGrupos() {
  mostrar('grupos');
  const campos = datos.grupos.map((g, i) => g.map((n, k) => h('input', { class: 'campo', value: n, placeholder: 'Alumno ' + (k + 1), 'aria-label': 'Mesa ' + (i + 1) + ' alumno ' + (k + 1) })));
  const cols = campos.map((inputs, i) => h('div', { class: 'ed-col', style: '--c:' + GRUPO_COLOR[i] }, h('h3', {}, 'Mesa ' + (i + 1)), h('div', { class: 'ed-grupo' }, ...inputs)));
  dialogo('Editar grupos', h('div', { class: 'ed-grupos' }, ...cols), { guardar: () => {
    datos.grupos = campos.map((inputs) => inputs.map((x) => x.value.trim()));
    guardar(); mostrar('grupos'); toast('Grupos guardados');
  } });
  campos[0][0].focus();
}

function editorAvisos() {
  mostrar('hoy');
  const area = h('textarea', { class: 'campo', rows: '6', placeholder: 'Escribe los avisos del día…' });
  area.value = datos.avisos || '';
  dialogo('Avisos de la clase', h('div', {}, area), { guardar: () => { datos.avisos = area.value.trim(); guardar(); mostrar('hoy'); toast('Avisos guardados'); } });
  area.focus();
}
function editorTiempos() {
  mostrar('herramientas');
  const campo = h('input', { class: 'campo', value: datos.presets.join(', ') });
  dialogo('Tiempos del temporizador', h('div', {}, h('p', { class: 'suave' }, 'Minutos separados por comas (hasta 6).'), campo), { guardar: () => {
    const v = campo.value.split(/[ ,;]+/).map(Number).filter((n) => n >= 1 && n <= 180).slice(0, 6);
    if (!v.length) { toast('Escribe al menos un número de minutos'); return false; }
    datos.presets = v; guardar(); mostrar('herramientas'); toast('Tiempos guardados');
  } });
  campo.focus();
}
function editorCopia() {
  mostrar('herramientas');
  dialogo('Copia de seguridad', h('div', {}, h('p', { class: 'suave' }, 'Guarda los datos en un archivo o carga uno que ya tengas. Al cargar se sustituyen los datos actuales.'),
    h('div', { class: 'fila-btn' }, btn('Guardar copia…', copiaGuardar, 'Guardar copia'), btn('Cargar copia…', copiaCargarAhora, 'Cargar copia'))), { texto: 'Cerrar' });
}

/* ---------- Lápiz (abajo a la derecha) ---------- */
const ACCIONES = [['Modificar Nombres', editorNombres], ['Modificar Número de Mesas', editorCapacidad], ['Modificar Horarios', editorHorarios], ['Modificar Profesorado O Materia', editorProfesorado], ['Modificar planing del proyecto', editorViera], ['Editar grupos', editorGrupos], ['Modificar Encargados', editorEncargados]];
// Ajustes: lo más importante primero (seguridad y datos del centro), después lo habitual y al final los atajos
const ACCIONES_EXTRA = [['Cambiar contraseña', dialogoCambiarClave, true], ['Nombre y logo del centro', editorCentro], ['Nombre del proyecto', editorProyecto], ['Copia de seguridad', editorCopia], ['Avisos de la clase', editorAvisos], ['Tiempos del temporizador', editorTiempos], ['Mezclar grupos al azar', mezclarGrupos], ['Rotar encargados', rotarEncargados], ['Mezclar encargados al azar', mezclarEncargados]];
// Estética: todo lo que cambia el aspecto de la app
const ACCIONES_ESTETICA = [['Cambiar color de la app', ciclarColor], ['Aspecto: cristal y barra del lienzo', dialogoAspecto], ['Color del puntero', ciclarColorPuntero], ['Cursor y color', dialogoCursor]];
function abrirDial(a) {
  const era = $('#dial').classList.contains('abierto');
  if (a === era) return;
  if (a) Sonido.abrir(); else Sonido.cerrar();
  $('#dial').classList.toggle('abierto', a); $('#fab').setAttribute('aria-expanded', String(a));
  const t = $('#fab .txt'); if (t) t.textContent = a ? 'Cerrar' : 'Editar';
}
function construirFab() {
  ACCIONES.forEach(([txt, fn], i) => $('#dial').append(h('button', { class: 'pill', style: '--i:' + i, onclick: () => { abrirDial(false); pedirPassword(fn); } }, txt)));
  $('#fab').addEventListener('click', () => abrirDial(!$('#dial').classList.contains('abierto')));
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('#dial') && !e.target.closest('#fab')) abrirDial(false); });
}

function abrirExtra(a) {
  const era = $('#menu-extra').classList.contains('abierto');
  if (a === era) return;
  if (a) Sonido.abrir(); else Sonido.cerrar();
  $('#menu-extra').classList.toggle('abierto', a);
  $('#btn-extra').setAttribute('aria-expanded', String(a));
}
function construirExtra() {
  ACCIONES_EXTRA.forEach(([txt, fn, libre], i) => $('#menu-extra').append(h('button', { class: 'pill', style: '--i:' + i, onclick: () => { abrirExtra(false); if (libre) fn(); else pedirPassword(fn); } }, txt)));
  $('#btn-extra').addEventListener('click', () => abrirExtra(!$('#menu-extra').classList.contains('abierto')));
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('#menu-extra') && !e.target.closest('#btn-extra')) abrirExtra(false); });
}

function abrirEstetica(a) {
  const era = $('#menu-estetica').classList.contains('abierto');
  if (a === era) return;
  if (a) Sonido.abrir(); else Sonido.cerrar();
  $('#menu-estetica').classList.toggle('abierto', a);
  $('#btn-estetica').setAttribute('aria-expanded', String(a));
}
function construirEstetica() {
  ACCIONES_ESTETICA.forEach(([txt, fn], i) => $('#menu-estetica').append(h('button', { class: 'pill', style: '--i:' + i, onclick: () => { abrirEstetica(false); fn(); } }, txt)));
  $('#btn-estetica').addEventListener('click', () => abrirEstetica(!$('#menu-estetica').classList.contains('abierto')));
  document.addEventListener('mousedown', (e) => { if (!e.target.closest('#menu-estetica') && !e.target.closest('#btn-estetica')) abrirEstetica(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirEstetica(false); });
}

/* ---------- Asistente (chat) ---------- */
let historial = [];
let modoChat = 'asistente';
function abrirChat(modo) {
  if (modo === modoChat) { toggleChat(); return; }
  modoChat = modo;
  nuevoChat();
  $('#chat .chat-cab strong').textContent = modo === 'gemini' ? 'Gemini' : 'Asistente';
  toggleChat(true);
}
const SVG_BOCA = '<svg viewBox="0 0 30 24" style="fill:none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c3-4 6-5 8.5-3 1.5-.8 2.500-.8 4 0C17 7 20 8 23 12c-3 5-6.500 6.500-10.500 6.500S5 17 2 12z"/><path d="M2 12h21"/><path class="onda" d="M26 8.500c1.200 2 1.200 5 0 7"/><path class="onda" d="M28.500 6c2 3.500 2 8.500 0 12"/></svg>';

function toggleChat(abrir) {
  const a = abrir === undefined ? !document.body.classList.contains('chat-abierto') : abrir;
  document.body.classList.toggle('chat-abierto', a);
  if (a && !chatGeo) posicionarChat();
  if (a) Sonido.abrir(); else Sonido.cerrar();
  escalar();
  $('#chat').setAttribute('aria-hidden', String(!a));
  if (a) setTimeout(() => $('#chat-texto').focus(), 420); else Voz.parar();
}
function nuevoChat() { Voz.parar(); historial = []; $('#mensajes').replaceChildren(); document.body.classList.remove('con-mensajes'); }
const scrollAbajo = () => { const c = $('#chat-cuerpo'); c.scrollTop = c.scrollHeight; };

function inline(txt) {
  const f = document.createDocumentFragment();
  txt.split(/\*\*(.+?)\*\*/g).forEach((p, i) => f.append(i % 2 ? h('b', {}, p) : document.createTextNode(p)));
  return f;
}
function crearCard(md) {
  const card = h('div', { class: 'card' });
  md.split('\n').forEach((l) => {
    if (!l.trim()) return;
    if (l.includes('\t')) {
      const [a, ...r] = l.split('\t');
      card.append(h('div', { class: 'fila-c' }, h('span', { class: 'k' }, inline(a)), h('span', { class: 'v' }, inline(r.join(' ')))));
      return;
    }
    const m = /^\*\*(.+)\*\*$/.exec(l.trim());
    card.append(m ? h('div', { class: 'tit' }, m[1]) : h('p', {}, inline(l.replace(/^\s*[*-] /, '• '))));
  });
  const boca = h('button', { class: 'boca', type: 'button', 'aria-label': 'Leer en voz alta', onclick: () => Voz.hablar(md, boca) });
  boca.innerHTML = SVG_BOCA;
  card.append(h('div', { class: 'pie-card' }, boca));
  return card;
}
function addUsuario(t) { Sonido.enviar(); document.body.classList.add('con-mensajes'); $('#mensajes').append(h('div', { class: 'msg-u' }, t)); scrollAbajo(); }
function addRespuesta(md) { Sonido.suave(); $('#mensajes').append(crearCard(md)); scrollAbajo(); }

function ejecutar([tipo, valor]) { if (tipo === 'seccion') mostrar(valor); if (tipo === 'clave') dialogoClave(); }

async function enviar(texto) {
  texto = texto.trim();
  if (!texto) return;
  addUsuario(texto);
  if (/^(clave )?(nemotron|nvidia)$/i.test(texto)) { dialogoNemotron(); return; }
  if (modoChat === 'gemini' && !cfg.clave) { dialogoClave(); return; }
  const [resp, accion] = modoChat === 'gemini' ? [null, null] : Asistente.responder(texto, datos);
  if (accion) ejecutar(accion);
  if (resp) {
    historial.push({ role: 'user', parts: [{ text: texto }] }, { role: 'model', parts: [{ text: resp }] });
    if (esLigero()) { addRespuesta(resp); return; }
    const p = h('div', { class: 'escribiendo' }, h('i'), h('i'), h('i'));
    $('#mensajes').append(p); scrollAbajo();
    await new Promise((ok) => setTimeout(ok, Math.min(1100, 380 + resp.length * 3)));
    p.remove(); addRespuesta(resp); return;
  }
  if (Nemotron.leerClave() || cfg.clave) {
    const p = h('div', { class: 'pensando' }, 'Pensando…');
    $('#mensajes').append(p); scrollAbajo();
    historial.push({ role: 'user', parts: [{ text: texto }] });
    try {
      const r = modoChat === 'asistente' && Nemotron.leerClave() ? await Nemotron.generar(historial) : await Gemini.generar(cfg.clave, historial, cfg.modelo);
      historial.push({ role: 'model', parts: [{ text: r }] });
      p.remove(); addRespuesta(r);
    } catch (e) { historial.pop(); p.remove(); addRespuesta('**No he podido contestar**\n' + e.message); }
    return;
  }
  addRespuesta(conProyecto(NO_ENTIENDO) + '\n\nSi añades tu clave de Gemini (escribe «clave»), también contesto preguntas generales.');
}

function dialogoNemotron() {
  const campo = h('input', { class: 'campo', type: 'password', placeholder: 'Pega aquí tu clave nvapi-…', value: Nemotron.leerClave() });
  dialogo('Clave de Nemotron', h('div', {}, h('p', { class: 'suave' }, 'La clave se guarda solo en este ordenador. Déjala vacía para volver a usar Gemini.'), campo), {
    guardar: () => { const c = campo.value.trim(); Nemotron.guardarClave(c); toast(c ? 'Clave guardada' : 'Clave borrada'); }
  });
  campo.focus();
}

function dialogoClave() {
  const campo = h('input', { class: 'campo', type: 'password', placeholder: 'Pega aquí tu clave de API', value: cfg.clave || '' });
  dialogo('Clave de Gemini', h('div', {}, h('p', { class: 'suave' }, 'La clave se guarda solo en este ordenador. Puedes conseguir una gratis en aistudio.google.com/apikey.'), campo), {
    guardar: () => { cfg.clave = campo.value.trim(); window.api.guardarGemini(cfg); pintarChipVoz(); toast(cfg.clave ? 'Clave guardada' : 'Clave borrada'); }
  });
  campo.focus();
}
function pintarChipVoz() { $('#chip-voz').textContent = 'Voz: ' + (cfg.modo_voz === 'gemini' && cfg.clave ? 'Gemini ' + (cfg.voz || 'Kore') : 'sistema'); }
function dialogoVoz() {
  const r1 = h('input', { type: 'radio', name: 'modo', value: 'sistema' }), r2 = h('input', { type: 'radio', name: 'modo', value: 'gemini' });
  (cfg.modo_voz === 'gemini' ? r2 : r1).checked = true;
  const sel = h('select', { class: 'campo' }, ...Gemini.VOCES.map((v) => h('option', { value: v, selected: v === (cfg.voz || 'Kore') }, v)));
  dialogo('Voz para leer en voz alta', h('div', {}, h('label', { class: 'opcion-voz' }, r1, 'Voz del sistema'), h('label', { class: 'opcion-voz' }, r2, 'Voz de Gemini'), sel,
    cfg.clave ? null : h('p', { class: 'suave', style: 'margin-top:10px' }, 'La voz de Gemini necesita una clave: escribe «clave» en el chat.')), {
    guardar: () => { cfg.modo_voz = r2.checked ? 'gemini' : 'sistema'; cfg.voz = sel.value; window.api.guardarGemini(cfg); pintarChipVoz(); }
  });
}

const Voz = {
  token: 0, ctx: null, fuente: null, boton: null,
  parar() {
    this.token++; speechSynthesis.cancel();
    try { if (this.fuente) this.fuente.stop(); } catch (e) { /* ya parada */ }
    this.fuente = null;
    if (this.boton) { this.boton.classList.remove('hablando'); this.boton = null; }
  },
  async hablar(md, boton) {
    const mismo = this.boton === boton;
    this.parar();
    if (mismo) return;
    const t = ++this.token;
    this.boton = boton; boton.classList.add('hablando');
    const texto = Asistente.textoParaVoz(md);
    const fin = () => { if (this.token === t) { boton.classList.remove('hablando'); this.boton = null; } };
    if (cfg.modo_voz === 'gemini' && cfg.clave) {
      try { await this.gemini(texto, t); fin(); return; }
      catch (e) { if (this.token !== t) return; toast(e.message + ' Uso la voz del sistema.'); }
    }
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = Idioma.voz();
    const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(Idioma.voz().slice(0, 2)));
    if (v) u.voice = v;
    u.onend = u.onerror = fin;
    speechSynthesis.speak(u);
  },
  async gemini(texto, t) {
    const trozos = [];
    let actual = '';
    for (const frase of texto.split(/(?<=[.!?])\s+/)) {
      if ((actual + ' ' + frase).length > 450 && actual) { trozos.push(actual); actual = frase; } else actual = (actual + ' ' + frase).trim();
    }
    if (actual) trozos.push(actual);
    this.ctx = this.ctx || new AudioContext();
    for (const trozo of trozos) {
      const { pcm, freq } = await Gemini.tts(cfg.clave, cfg.voz || 'Kore', trozo, cfg.modelo_voz);
      if (this.token !== t) return;
      const n = Math.floor(pcm.length / 2), buf = this.ctx.createBuffer(1, n, freq), canal = buf.getChannelData(0);
      const vista = new DataView(pcm.buffer, pcm.byteOffset, n * 2);
      for (let i = 0; i < n; i++) canal[i] = vista.getInt16(i * 2, true) / 32768;
      await new Promise((ok) => { const f = this.ctx.createBufferSource(); f.buffer = buf; f.connect(this.ctx.destination); f.onended = ok; this.fuente = f; f.start(); });
      if (this.token !== t) return;
    }
  }
};

let chatGeo = false, chatMovido = false;
function posicionarChat() {
  if (esMovil()) { chatGeo = true; return; }
  const chat = $('#chat'), u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ub')) || 16, m = 0.7 * u;
  chat.style.left = Math.round(innerWidth * 0.5) + 'px'; chat.style.top = Math.round(m) + 'px';
  chat.style.width = Math.round(innerWidth * 0.5 - m) + 'px'; chat.style.height = Math.round(innerHeight - 2 * m) + 'px';
  chat.style.right = 'auto'; chat.style.bottom = 'auto';
  chatGeo = true; chatMovido = false;
}
function colocarChat(x, y) {
  const chat = $('#chat');
  chat.style.left = Math.max(0, Math.min(innerWidth - chat.offsetWidth, x)) + 'px';
  chat.style.top = Math.max(0, Math.min(innerHeight - 70, y)) + 'px';
}
function construirChatMovil() {
  const chat = $('#chat'), cab = chat.querySelector('.chat-cab');
  let agarre = null;
  cab.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    const r = chat.getBoundingClientRect();
    agarre = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    cab.setPointerCapture(e.pointerId); chat.classList.add('moviendo');
  });
  cab.addEventListener('pointermove', (e) => { if (agarre) { chatMovido = true; colocarChat(e.clientX - agarre.dx, e.clientY - agarre.dy); } });
  const soltar = () => { agarre = null; chat.classList.remove('moviendo'); };
  cab.addEventListener('pointerup', soltar); cab.addEventListener('pointercancel', soltar);
  cab.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) { chat.style.cssText = ''; posicionarChat(); } });
  window.addEventListener('resize', () => { if (!chatGeo) return; if (chatMovido) colocarChat(chat.offsetLeft, chat.offsetTop); else posicionarChat(); });
}

function construirChat() {
  construirChatMovil();
  sugerencias().forEach((s) => $('#sugerencias').append(h('button', { class: 'chip', type: 'button', onclick: () => enviar(s) }, s)));
  $('#btn-cerrar-chat').addEventListener('click', () => toggleChat(false));
  $('#btn-nuevo').addEventListener('click', nuevoChat);
  $('#chip-voz').addEventListener('click', dialogoVoz);
  pintarChipVoz();
  const t = $('#chat-texto');
  const ajustar = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 140) + 'px'; };
  t.addEventListener('input', ajustar);
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#chat-form').requestSubmit(); } });
  $('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); const v = t.value; t.value = ''; ajustar(); enviar(v); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('chat-abierto') && !document.querySelector('.velo')) toggleChat(false); });
}

(async function iniciar() {
  let crudo = null;
  try { crudo = await window.api.cargarDatos(); datos = normalizarDatos(crudo); } catch (e) { datos = datosPorDefecto(); }
  if (crudo && crudo.configurado === undefined) await migrarInstalacionAntigua();
  try { cfg = (await window.api.cargarGemini()) || {}; } catch (e) { cfg = {}; }
  aplicarTema(datos.tema);
  aplicarLigero();
  aplicarMenu();
  aplicarSonido();
  aplicarMatiz();
  aplicarAspecto();
  aplicarColorPuntero();
  aplicarPuntero();
  escalar();
  aplicarNombres(); aplicarCentro();
  construirBarra(); construirFab(); construirExtra(); construirEstetica(); construirChat(); construirIdioma();
  window.api.version().then((v) => { $('#version').textContent = (/^\d/.test(v) ? 'v' : '') + v; }).catch(() => {});
  mostrar('hoy');
  Idioma.iniciar(datos.idioma);
  if (!datos.configurado) asistenteInicial();
  requestAnimationFrame(() => { moverIndicador(); document.documentElement.classList.add('listo'); });
})();
