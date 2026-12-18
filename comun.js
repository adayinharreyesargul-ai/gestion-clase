'use strict';
const FILAS = ['A', 'B', 'C'];
const MESAS_POR_FILA = 4;
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const HORAS = ['1º', '2º', '3º', '4º', '5º', '6º'];
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS_LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const DIAS_CORTO = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
let TEXTO_VIERA = 'Proyecto (Personalizar)';
const SECCIONES = [['hoy', 'Hoy'], ['asientos', 'Asientos Alumnado'], ['horarios', 'Horarios Clase'], ['profesorado', 'Profesorado y Materia'], ['viera', 'Proyecto (Personalizar)'], ['grupos', 'Grupos'], ['encargados', 'Encargados'], ['asistencia', 'Asistencia'], ['herramientas', 'Herramientas'], ['lienzo', 'Lienzo']];
const ACENTOS = { hoy: '#2DD4BF', asientos: '#38BDF8', horarios: '#34D399', profesorado: '#F472B6', viera: '#FACC15', grupos: '#FB7185', herramientas: '#A3E635', lienzo: '#FB923C', encargados: '#818CF8', asistencia: '#F59E0B' };
const FILA_COLOR = { A: '#38BDF8', B: '#34D399', C: '#F472B6' };
const NUM_GRUPOS = 6;
const GRUPO_COLOR = ['#38BDF8', '#34D399', '#FACC15', '#F472B6', '#FB7185', '#A3E635'];
const PALETAS_ANTIGUAS = [
  ['#FF1B41', '#FF8A3D', '#FFD23F', '#4CD97B', '#2CD9FF', '#A06BFF', '#FF5CAA', '#00E5A0', '#FFB86B', '#5CE1FF', '#D9A3FF', '#8FA3FF', '#3D8BFF', '#C6FF3D'],
  ['#E15759', '#F28E2B', '#EDC948', '#59A14F', '#4E79A7', '#B07AA1', '#FF9DA7', '#76B7B2', '#9C755F', '#BAB0AC', '#86BCB6', '#D37295', '#8CD17D', '#B6992D'],
  ['#FF6B6B', '#FFA94D', '#FFD43B', '#69DB7C', '#4DABF7', '#B197FC', '#FF8AC4', '#63E6BE', '#E8A87C', '#74C0FC', '#DA77F2', '#A9E34B', '#FF922B', '#38D9A9']
];
const PALETA = ['#F87171', '#FB923C', '#FACC15', '#A3E635', '#34D399', '#2DD4BF', '#38BDF8', '#60A5FA', '#818CF8', '#C084FC', '#F472B6', '#FB7185', '#94A3B8', '#FDBA74'];
function migrarColor(c) {
  for (const lista of PALETAS_ANTIGUAS) { const i = lista.indexOf(c); if (i >= 0) return PALETA[i]; }
  return String(c).replace(/^hsl\((\d+) (?:78% 60|52% 58|70% 66)%\)$/, 'hsl($1 75% 72%)');
}

const codigosMesas = () => FILAS.flatMap((f) => Array.from({ length: MESAS_POR_FILA }, (_, i) => f + (i + 1)));

function datosPorDefecto() {
  const cods = codigosMesas();
  return {
    nombres: Object.fromEntries(cods.map((c) => [c, ['', '', '']])),
    capacidad: Object.fromEntries(cods.map((c) => [c, 2])),
    horario: Object.fromEntries(DIAS.map((d) => [d, HORAS.map(() => '')])),
    profesorado: [],
    colores: {},
    viera: {},
    grupos: Array.from({ length: NUM_GRUPOS }, () => ['', '', '', '']),
    tema: 'oscuro',
    coloresAlumnos: {},
    ligero: null,
    menuAbierto: true,
    avisos: '',
    sonido: true,
    matiz: 173,
    punteroColor: '#ff3b3b',
    cursor: 'app',
    centro: { nombre: '', logo: '' },
    clave: null,
    proyecto: 'Proyecto (Personalizar)',
    configurado: false,
    cursorColor: '#ffffff',
    presets: [1, 5, 10, 15, 20, 30],
    lienzo: { fondo: '#ffffff', trama: 'liso', color: '#111827', colorMarcador: '#facc15', grosor: 4, grosorGoma: 10, tamTexto: 6 },
    encargados: [],
    lienzoDibujo: null,
    idioma: 'es',
    asistencia: {},
    cristal: 'normal',
    barraLienzo: 'abajo'
  };
}

// Mezcla lo guardado con los valores por defecto (igual que hacía la versión de Python)
function normalizarDatos(guardado) {
  const datos = datosPorDefecto();
  if (guardado && typeof guardado === 'object') {
    for (const k of Object.keys(datos)) if (k in guardado) datos[k] = guardado[k];
  }
  if (!datos.viera || typeof datos.viera !== 'object' || Array.isArray(datos.viera)) datos.viera = {};
  if (!Array.isArray(datos.profesorado)) datos.profesorado = [];
  if (!datos.colores || typeof datos.colores !== 'object') datos.colores = {};
  for (const c of codigosMesas()) {
    if (!Array.isArray(datos.nombres[c])) datos.nombres[c] = ['', '', ''];
    while (datos.nombres[c].length < 3) datos.nombres[c].push('');
    if (![2, 3].includes(datos.capacidad[c])) datos.capacidad[c] = 2;
  }
  for (const d of DIAS) {
    if (!Array.isArray(datos.horario[d])) datos.horario[d] = [];
    while (datos.horario[d].length < HORAS.length) datos.horario[d].push('');
  }
  if (!datos.coloresAlumnos || typeof datos.coloresAlumnos !== 'object' || Array.isArray(datos.coloresAlumnos)) datos.coloresAlumnos = {};
  if (typeof datos.ligero !== 'boolean') datos.ligero = null;
  if (typeof datos.menuAbierto !== 'boolean') datos.menuAbierto = true;
  if (typeof datos.avisos !== 'string') datos.avisos = '';
  if (typeof datos.sonido !== 'boolean') datos.sonido = true;
  if (typeof datos.matiz !== 'number') datos.matiz = 173;
  if (typeof datos.punteroColor !== 'string') datos.punteroColor = '#ff3b3b';
  if (!['app', 'sistema'].includes(datos.cursor)) datos.cursor = 'app';
  if (!datos.centro || typeof datos.centro !== 'object') datos.centro = { nombre: '', logo: '' };
  datos.centro = { nombre: String(datos.centro.nombre || ''), logo: String(datos.centro.logo || '') };
  if (!datos.clave || typeof datos.clave.sal !== 'string' || typeof datos.clave.hash !== 'string') datos.clave = null;
  if (typeof datos.proyecto !== 'string' || !datos.proyecto.trim()) datos.proyecto = 'Proyecto (Personalizar)';
  if (typeof datos.configurado !== 'boolean') datos.configurado = false;
  if (!/^#[0-9a-fA-F]{6}$/.test(datos.cursorColor)) datos.cursorColor = '#ffffff';
  datos.presets = Array.isArray(datos.presets) ? datos.presets.map(Number).filter((n) => n >= 1 && n <= 180).slice(0, 6) : [];
  if (!datos.presets.length) datos.presets = [1, 5, 10, 15, 20, 30];
  for (const k in datos.colores) datos.colores[k] = migrarColor(datos.colores[k]);
  for (const k in datos.coloresAlumnos) datos.coloresAlumnos[k] = migrarColor(datos.coloresAlumnos[k]);
  if (!Array.isArray(datos.grupos)) datos.grupos = [];
  datos.grupos = Array.from({ length: NUM_GRUPOS }, (_, i) => {
    const g = Array.isArray(datos.grupos[i]) ? datos.grupos[i].map((x) => String(x == null ? '' : x)) : [];
    while (g.length < 4) g.push('');
    return g.slice(0, 4);
  });
  if (!['oscuro', 'claro'].includes(datos.tema)) datos.tema = 'oscuro';
  const L = datos.lienzo && typeof datos.lienzo === 'object' ? datos.lienzo : {};
  const hex = (v, d) => (/^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : d);
  datos.lienzo = {
    fondo: hex(L.fondo, '#ffffff'),
    trama: ['liso', 'cuadricula', 'rayas'].includes(L.trama) ? L.trama : 'liso',
    color: hex(L.color, '#111827'),
    colorMarcador: hex(L.colorMarcador, '#facc15'),
    grosor: Math.min(40, Math.max(1, Math.round(Number(L.grosor)) || 4)),
    grosorGoma: Math.min(40, Math.max(1, Math.round(Number(L.grosorGoma)) || 10)),
    tamTexto: Math.min(40, Math.max(1, Math.round(Number(L.tamTexto)) || 6))
  };
  const A = datos.asistencia && typeof datos.asistencia === 'object' && !Array.isArray(datos.asistencia) ? datos.asistencia : {};
  datos.asistencia = {};
  for (const k of Object.keys(A)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(A[k]) && A[k].length) datos.asistencia[k] = A[k].map(String);
  if (!['es', 'en', 'de', 'fr'].includes(datos.idioma)) datos.idioma = 'es';
  if (!['suave', 'normal', 'intenso'].includes(datos.cristal)) datos.cristal = 'normal';
  if (!['abajo', 'arriba'].includes(datos.barraLienzo)) datos.barraLienzo = 'abajo';
  if (typeof datos.lienzoDibujo !== 'string' || !datos.lienzoDibujo) datos.lienzoDibujo = null;
  datos.encargados = (Array.isArray(datos.encargados) ? datos.encargados : [])
    .filter((f) => Array.isArray(f))
    .map((f) => [String(f[0] == null ? '' : f[0]).trim(), String(f[1] == null ? '' : f[1]).trim()])
    .filter(([a, b]) => a || b);
  return datos;
}

// Fechas (lunes = 0, como en Python)
const wd = (d) => (d.getDay() + 6) % 7;
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const sinHora = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sumarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
function deIso(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}
