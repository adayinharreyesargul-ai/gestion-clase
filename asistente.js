'use strict';
// Asistente de clase: funciona sin internet y sin clave. Solo consulta.
const sugerencias = () => ['¿Qué tengo mañana?', /Personalizar/.test(TEXTO_VIERA) ? '¿Cuándo toca el proyecto?' : '¿Cuándo toca ' + TEXTO_VIERA + '?', '¿Quién está en la mesa A1?'];
const conProyecto = (s) => s.replace(/Proyecto Viera/g, TEXTO_VIERA);
const AYUDA = '**Hola, soy tu asistente de clase**\nAsientos\t«¿Dónde se sienta Lucía?» · «¿Quién está en la mesa B3?»\nHorario\t«¿Qué tengo mañana?» · «¿Cuándo tengo Matemáticas?»\nProfesorado\t«¿Quién da Lengua?» · «Lista de profesorado»\nProyecto Viera\t«¿Cuándo toca el próximo?» · «¿Toca el día 12?»\nGrupos\t«¿En qué grupo está Lucía?» · «Grupo 2»\nPestañas\t«Abre horarios»';
const NO_ENTIENDO = '**No te he entendido del todo**\nPrueba con\t«¿Qué tengo mañana?»\n\t«¿Dónde se sienta Lucía?»\n\t«¿Cuándo toca Proyecto Viera?»\n\tO escribe «ayuda»';

const Asistente = (() => {
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set(('el la los las un una unos unas de del al a en y o u que quien quienes cual cuales como cuando donde cuanto cuantos cuantas es esta este esto esa ese eso estan se sienta sienten sentado sentada siento tiene tienen tengo tenemos toca tocan hay hoy manana ayer pasado por para con me mi mis te tu dame dime decir dices puedes puedo quiero saber sabes hora horas clase clases dia dias mesa mesas profe profes profesor profesora profesores profesorado alumno alumna alumnos alumnado materia materias asignatura lista horario horarios dan da imparte imparten lo le les proximo siguiente proyecto viera mes ver mostrar muestra muestrame porfa favor nos hacer tenga voy vas va mas menos todos todas cada algun alguna son ser soy estoy estas numero asiento puesto sitio grupo grupos equipo equipos hola holaa buenas buenos ola ey hey asistente').split(' '));
  const DIAS_N = { lunes: 0, martes: 1, miercoles: 2, jueves: 3, viernes: 4, sabado: 5, domingo: 6 };
  const MESES_N = Object.fromEntries(MESES.map((m, i) => [norm(m), i + 1]));
  const ORD = { primera: 1, segunda: 2, tercera: 3, cuarta: 4, quinta: 5, sexta: 6 };
  const NO_MATERIA = new Set([...Object.keys(DIAS_N), ...Object.keys(MESES_N), ...Object.keys(ORD)]);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const titulo = (s) => s.replace(/\S+/g, (w) => cap(w.toLowerCase()));

  const fmtFecha = (d) => DIAS_LARGO[wd(d)] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()].toLowerCase();
  const mismoDia = (a, b) => iso(a) === iso(b);
  function enDias(d, hoy) {
    const n = Math.round((sinHora(d) - sinHora(hoy)) / 864e5);
    if (n === 0) return 'hoy';
    if (n === 1) return 'mañana';
    if (n === -1) return 'ayer';
    return n > 0 ? 'dentro de ' + n + ' días' : 'hace ' + (-n) + ' días';
  }
  function fechaValida(y, m, d) {
    const f = new Date(y, m - 1, d);
    return f.getMonth() === m - 1 && f.getDate() === d ? f : null;
  }
  function fechaDe(t, hoy) {
    if (t.includes('pasado manana')) return sumarDias(hoy, 2);
    if (/\bmanana\b/.test(t)) return sumarDias(hoy, 1);
    if (/\bhoy\b/.test(t)) return hoy;
    if (/\bayer\b/.test(t)) return sumarDias(hoy, -1);
    let m = /\b(\d{1,2}) de ([a-z]+)\b/.exec(t);
    if (m && MESES_N[m[2]]) return fechaValida(hoy.getFullYear(), MESES_N[m[2]], +m[1]);
    m = /\bdia (\d{1,2})\b/.exec(t);
    if (m) return fechaValida(hoy.getFullYear(), hoy.getMonth() + 1, +m[1]);
    for (const [nombre, w] of Object.entries(DIAS_N)) {
      if (new RegExp('\\b' + nombre + '\\b').test(t)) return sumarDias(hoy, (((w - wd(hoy)) % 7) + 7) % 7);
    }
    return null;
  }
  function horaDe(t) {
    let m = /\b(primera|segunda|tercera|cuarta|quinta|sexta)\b/.exec(t);
    if (m) return ORD[m[1]];
    m = /\bhora (?:numero )?([1-6])\b/.exec(t) || /\b([1-6])\s?[ao]?\s+hora\b/.exec(t);
    return m ? +m[1] : null;
  }
  function bloque(tit, filas) {
    let s = tit ? '**' + tit + '**' : '';
    for (const [a, b] of filas) s += (s ? '\n' : '') + a + '\t' + b;
    return s;
  }

  // --- asientos
  function alumnos(datos) {
    const res = [];
    for (const mesa of codigosMesas()) {
      let cap2 = (datos.capacidad || {})[mesa] || 2;
      if (![2, 3].includes(cap2)) cap2 = 2;
      const nombres = (datos.nombres || {})[mesa] || [];
      for (let i = 0; i < cap2; i++) res.push({ mesa, i, cap: cap2, n: nombres[i] ? String(nombres[i]).trim() : '' });
    }
    return res;
  }
  function buscarAlumnos(tokens, datos) {
    let mejores = [], mejor = 0;
    for (const a of alumnos(datos)) {
      if (!a.n) continue;
      const palabras = norm(a.n).split(' ');
      const puntos = tokens.filter((q) => palabras.some((w) => w === q || (q.length >= 3 && w.startsWith(q)))).length;
      if (puntos > mejor) { mejor = puntos; mejores = [a]; }
      else if (puntos === mejor && puntos > 0) mejores.push(a);
    }
    return mejores;
  }
  function respAlumno(tokens, datos) {
    const hallados = buscarAlumnos(tokens, datos);
    if (!hallados.length) return 'No encuentro a «' + titulo(tokens.join(' ')) + '» en las mesas.';
    const todos = alumnos(datos);
    return hallados.slice(0, 5).map((a) => {
      const comp = todos.filter((x) => x.mesa === a.mesa && x.i !== a.i && x.n).map((x) => x.n);
      const filas = [['Mesa', a.mesa], ['Asiento', (a.i + 1) + ' de ' + a.cap]];
      if (comp.length) filas.push(['Con', comp.join(', ')]);
      return bloque(a.n, filas);
    }).join('\n\n');
  }
  function respMesa(mesa, datos) {
    return bloque('Mesa ' + mesa, alumnos(datos).filter((x) => x.mesa === mesa).map((x) => ['Asiento ' + (x.i + 1), x.n || 'libre']));
  }
  function respAlumnado(t, datos) {
    const todos = alumnos(datos);
    if (/\b(libres?|vacias?|vacios?)\b/.test(t)) {
      const filas = [];
      for (const mesa of codigosMesas()) {
        const l = todos.filter((x) => x.mesa === mesa && !x.n).length;
        if (l) filas.push([mesa, l + ' libre' + (l > 1 ? 's' : '')]);
      }
      return filas.length ? bloque('Asientos libres', filas) : 'No queda ningún asiento libre.';
    }
    if (/\b(cuantos|cuantas)\b/.test(t)) {
      const n = todos.filter((x) => x.n).length;
      return bloque('Alumnado', [['Alumnos', String(n)], ['Asientos', todos.length + ' (' + (todos.length - n) + ' libres)']]);
    }
    const filas = [];
    for (const mesa of codigosMesas()) {
      const nombres = todos.filter((x) => x.mesa === mesa && x.n).map((x) => x.n);
      if (nombres.length) filas.push([mesa, nombres.join(', ')]);
    }
    return filas.length ? bloque('Alumnado', filas) : 'Todavía no hay nombres escritos. Añádelos con Editar → Modificar Nombres.';
  }

  // --- horario y profesorado
  function buscarMateria(tokens, datos) {
    let nombre = '';
    const dias = {};
    for (const d of DIAS) {
      ((datos.horario || {})[d] || []).forEach((celda, h) => {
        const cn = norm(celda || '');
        if (cn && tokens.length && tokens.every((q) => cn.includes(q))) {
          (dias[d] = dias[d] || []).push(h);
          nombre = nombre || String(celda).trim();
        }
      });
    }
    return [nombre, dias];
  }
  function profes(datos) {
    const res = [];
    for (const item of datos.profesorado || []) {
      if (!Array.isArray(item)) continue;
      const p = String(item[0] || '').trim(), m = String(item[1] || '').trim();
      if (p || m) res.push([p, m]);
    }
    return res;
  }
  function buscarProfes(tokens, datos, campo) {
    return profes(datos).filter(([p, m]) => {
      const texto = campo == null ? norm(p + ' ' + m) : norm([p, m][campo]);
      return tokens.length && tokens.every((q) => texto.includes(q));
    });
  }
  function respMateria(tokens, datos) {
    const [nombre, dias] = buscarMateria(tokens, datos);
    const ps = buscarProfes(tokens, datos, 1);
    if (!Object.keys(dias).length && !ps.length) return null;
    const filas = ps.slice(0, 3).filter(([p]) => p).map(([p]) => ['Profesor/a', p]);
    for (const d of DIAS) if (dias[d]) filas.push([d, dias[d].map((h) => HORAS[h]).join(', ')]);
    return bloque(nombre || ps[0][1], filas);
  }
  function respHorario(t, tokens, datos, hoy) {
    if (tokens.length) return respMateria(tokens, datos) || 'No encuentro «' + titulo(tokens.join(' ')) + '» en el horario.';
    const f = fechaDe(t, hoy) || hoy;
    const w = wd(f);
    const etq = mismoDia(f, hoy) ? 'Hoy' : mismoDia(f, sumarDias(hoy, 1)) ? 'Mañana' : '';
    if (w >= 5) return (etq || cap(DIAS_LARGO[w])) + ' es ' + DIAS_LARGO[w] + ': no hay clase.';
    const dia = DIAS[w];
    const fila = (datos.horario || {})[dia] || [];
    const h = horaDe(t);
    if (h) {
      const celda = fila[h - 1] ? String(fila[h - 1]).trim() : '';
      return celda ? 'El ' + DIAS_LARGO[w] + ' a ' + h + 'ª tienes **' + celda + '**.' : 'El ' + DIAS_LARGO[w] + ' a ' + h + 'ª no tienes nada anotado.';
    }
    const filas = fila.map((c, i) => [HORAS[i], c ? String(c).trim() : '']).filter(([, c]) => c);
    return filas.length ? bloque(etq ? etq + ' · ' + dia : dia, filas) : 'No hay nada anotado para el ' + DIAS_LARGO[w] + '. Puedes añadirlo con Editar → Modificar Horarios.';
  }
  function respProfes(tokens, datos) {
    const todos = profes(datos);
    if (!todos.length) return 'Aún no hay profesorado anotado. Puedes añadirlo con Editar → Modificar Profesorado O Materia.';
    const sel = tokens.length ? buscarProfes(tokens, datos) : todos;
    if (!sel.length) return 'No encuentro «' + titulo(tokens.join(' ')) + '» en el profesorado.';
    return bloque(tokens.length ? '' : 'Profesorado', sel.map(([p, m]) => [m || '—', p || '—']));
  }

  // --- Proyecto Viera
  const fechasViera = (datos) => Object.keys(datos.viera || {}).map(deIso).filter(Boolean).sort((a, b) => a - b);
  function respViera(t, datos, hoy) {
    const fs = fechasViera(datos);
    if (!fs.length) return 'Todavía no hay días de Proyecto Viera anotados. Puedes añadirlos con Editar → Modificar planing del proyecto.';
    let mes = null;
    for (const [nom, n] of Object.entries(MESES_N)) if (new RegExp('\\b' + nom + '\\b').test(t)) { mes = n; break; }
    const conDia = /\b\d{1,2} de [a-z]+\b/.test(t) || /\bdia \d{1,2}\b/.test(t);
    if (!conDia && (mes || /\bmes\b/.test(t))) {
      mes = mes || hoy.getMonth() + 1;
      const delmes = fs.filter((d) => d.getMonth() + 1 === mes && d.getFullYear() === hoy.getFullYear());
      const nombre = MESES[mes - 1].toLowerCase();
      if (/\b(cuantos|cuantas)\b/.test(t)) return 'En ' + nombre + ' hay **' + delmes.length + '** día' + (delmes.length !== 1 ? 's' : '') + ' de Proyecto Viera.';
      if (!delmes.length) return 'En ' + nombre + ' no hay días de Proyecto Viera anotados.';
      return bloque('Proyecto Viera · ' + nombre, delmes.map((d) => [cap(DIAS_LARGO[wd(d)]), String(d.getDate())]));
    }
    const f = fechaDe(t, hoy);
    if (f) {
      if (fs.some((d) => mismoDia(d, f))) return 'Sí, el ' + fmtFecha(f) + ' toca **Proyecto Viera**.';
      const sig = fs.find((d) => iso(d) > iso(f));
      return 'No, el ' + fmtFecha(f) + ' no toca Proyecto Viera.' + (sig ? ' El siguiente es el ' + fmtFecha(sig) + '.' : '');
    }
    const futuras = fs.filter((d) => iso(d) >= iso(hoy));
    if (!futuras.length) return 'No quedan días de Proyecto Viera por delante en el calendario.';
    if (/\b(cuantos|cuantas)\b/.test(t)) return 'Quedan **' + futuras.length + '** día' + (futuras.length !== 1 ? 's' : '') + ' de Proyecto Viera en el calendario.';
    const p = futuras[0];
    const filas = [['Fecha', fmtFecha(p)], ['Cuándo', enDias(p, hoy)]];
    if (futuras.length > 1) filas.push(['Después', futuras.slice(1, 4).map((d) => d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3).toLowerCase()).join(', ')]);
    return bloque('Próximo Proyecto Viera', filas);
  }

  // --- encargados (tarea / alumno)
  function respEncargados(t, tokens, datos) {
    const lista = (datos.encargados || []).filter((f) => f[0] || f[1]);
    if (!lista.length) return 'Todavía no hay encargados. Añádelos con Editar → Modificar Encargados.';
    const q = tokens.filter((w) => !/^(encarg|tarea|trabajo)/.test(w));
    const filas = (l) => l.map(([a, b]) => [a || '—', b || 'Sin asignar']);
    if (q.length) {
      const coincide = (txt) => norm(txt).split(' ').some((w) => q.some((p) => w === p || (p.length >= 3 && w.startsWith(p))));
      const hall = lista.filter(([a, b]) => coincide(a) || coincide(b));
      return hall.length ? bloque('', filas(hall).slice(0, 8)) : 'No encuentro «' + titulo(q.join(' ')) + '» entre los encargados.';
    }
    return bloque('Encargados', filas(lista));
  }

  // --- grupos (4 mesas de 4 alumnos)
  function respGrupos(t, tokens, datos) {
    const gs = (datos.grupos || []).map((g, i) => ({ n: i + 1, alumnos: (g || []).map((x) => String(x || '').trim()).filter(Boolean) }));
    const m = /\bgrupo (?:numero )?([1-6])\b/.exec(t) || /\bequipo (?:numero )?([1-6])\b/.exec(t);
    if (m) {
      const g = gs[+m[1] - 1];
      return g && g.alumnos.length ? bloque('Grupo ' + m[1], g.alumnos.map((x, i) => ['Alumno ' + (i + 1), x])) : 'El grupo ' + m[1] + ' está vacío.';
    }
    if (tokens.length) {
      const hall = [];
      for (const g of gs) for (const x of g.alumnos) {
        const p = norm(x).split(' ');
        if (tokens.some((q) => p.some((w) => w === q || (q.length >= 3 && w.startsWith(q))))) hall.push([x, 'Grupo ' + g.n]);
      }
      return hall.length ? bloque('', hall.slice(0, 8)) : 'No encuentro a «' + titulo(tokens.join(' ')) + '» en ningún grupo.';
    }
    if (!gs.some((g) => g.alumnos.length)) return 'Todavía no hay nombres en los grupos. Añádelos con Editar → Editar grupos.';
    return bloque('Grupos', gs.map((g) => ['Grupo ' + g.n, g.alumnos.join(', ') || 'vacío']));
  }

  const SECCION_PALABRAS = { asientos: 'asientos', alumnado: 'asientos', horarios: 'horarios', horario: 'horarios', profesorado: 'profesorado', materia: 'profesorado', viera: 'viera', calendario: 'viera', grupos: 'grupos', grupo: 'grupos', hoy: 'hoy', inicio: 'hoy', herramientas: 'herramientas', temporizador: 'herramientas', sorteo: 'herramientas', lienzo: 'lienzo', dibujar: 'lienzo', dibujo: 'lienzo', encargados: 'encargados', encargado: 'encargados', encargada: 'encargados', tareas: 'encargados' };

  // --- conversación
  const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const CHISTES = [
    '¿Por qué estaba triste el libro de matemáticas? Porque tenía demasiados problemas.',
    '¿Qué le dice un cero a un ocho? ¡Bonito cinturón!',
    '¿Cómo se llama el campeón de buceo japonés? Tokofondo. ¿Y el subcampeón? Kasitoko.',
    '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!',
    'Profesor: «¿Quién me dice un animal que viva en el mar?» Alumno: «¡El pescado!»'
  ];
  const DATOS_CURIOSOS = [
    'Los pulpos tienen tres corazones.',
    'La miel casi no se estropea: se han encontrado tarros comestibles de hace miles de años.',
    'En Venus, un día dura más que un año.',
    'Las jirafas tienen siete huesos en el cuello, los mismos que las personas.',
    'El cerebro humano gasta alrededor de una quinta parte de la energía del cuerpo.'
  ];
  const ANIMOS = [
    'Un paso cada vez. Lo estás haciendo mejor de lo que crees.',
    'Respira hondo, bebe un poco de agua y sigue. Ya queda menos.',
    'Los días largos también acaban. ¡Ánimo!'
  ];
  let ultimo = '';
  function charla(t, palabras, hoy, ahora, datos) {
    const hora = ahora.getHours(), n = palabras.length;
    const saludo = hora < 6 ? 'Buenas noches' : hora < 14 ? 'Buenos días' : hora < 21 ? 'Buenas tardes' : 'Buenas noches';
    const resto = palabras.filter((w) => !/^(hola|holaa|buenas|buenos|dias|tardes|noches|hey|ey|ola|que|tal|asistente)$/.test(w));
    if (/\b(hola|holaa|buenas|buenos dias|buenas tardes|buenas noches|hey|ey|ola)\b/.test(t) && resto.length === 0)
      return elegir([saludo + '. ¿En qué te echo una mano?', '¡Hola! Hoy es ' + DIAS_LARGO[wd(hoy)] + '. ¿Qué necesitas saber de la clase?', saludo + '. Pregúntame por los asientos, los horarios o el proyecto, o escribe «ayuda».']);
    if (/\b(como estas|que tal estas|como te va|como andas|que tal todo)\b/.test(t)) return elegir(['Muy bien, gracias por preguntar. Con la clase bien ordenada da gusto. ¿Y tú?', 'Todo en orden por aquí. ¿Qué necesitas?']);
    if (/\b(quien eres|como te llamas|cual es tu nombre|que eres|tu nombre)\b/.test(t)) return 'Soy el asistente de esta app de clase' + (datos && datos.centro && datos.centro.nombre ? ' (' + datos.centro.nombre + ')' : '') + '. Conozco los asientos, los horarios, el profesorado, los grupos y el proyecto, y también puedo charlar un rato.';
    if (n <= 4 && /\b(gracias|muchas gracias|mil gracias|te lo agradezco)\b/.test(t)) return elegir(['¡De nada!', 'Para eso estoy.', 'Cuando quieras.', '¡A ti por preguntar!']);
    if (n <= 3 && /\b(vale|ok|okay|perfecto|genial|entendido|de acuerdo|guay)\b/.test(t)) return elegir(['Perfecto.', 'Genial. Aquí sigo por si necesitas algo.', 'Hecho.']);
    if (/\b(adios|hasta luego|chao|chau|nos vemos|hasta manana|me voy)\b/.test(t)) return elegir(['¡Hasta luego! Que te vaya muy bien.', '¡Nos vemos! Aquí estaré.']);
    if (/\b(chiste|hazme reir|algo gracioso)\b/.test(t)) return elegir(CHISTES);
    if (/\b(dato curioso|dato interesante|sabias que|algo curioso)\b/.test(t)) return elegir(DATOS_CURIOSOS);
    if (/\b(aburrido|aburrimiento|me aburro)\b/.test(t)) return 'Prueba el sorteo de alumnos o el temporizador, en Herramientas. O pídeme un chiste o un dato curioso.';
    if (/\b(animo|motivame|estoy cansad[oa]|estoy estresad[oa]|agobiad[oa]|dame fuerzas)\b/.test(t)) return elegir(ANIMOS);
    if (/\b(te quiero|eres genial|eres el mejor|eres la mejor|eres util)\b/.test(t)) return elegir(['¡Muchas gracias! Me alegra ser útil.', 'Qué detalle. ¡Gracias!']);
    if (/\b(hablemos|habla conmigo|charlemos|conversemos|dime algo)\b/.test(t)) return 'Claro, ¿de qué quieres hablar? Puedo contarte un chiste o un dato curioso, o decirte quién se sienta dónde.';
    return null;
  }

  // Devuelve [respuesta, acción]. respuesta = null si no se ha entendido.
  function responder(texto, datos, hoy = sinHora(new Date()), ahora = new Date()) {
    const t = norm(texto);
    if (!t) return [null, null];
    const palabras = t.split(' ');
    const tokens = palabras.filter((w) => !STOP.has(w) && !NO_MATERIA.has(w) && !/^\d+$/.test(w) && w.length >= 2);

    if (/\b(clave|gemini|api)\b/.test(t)) return ['Abro los ajustes de la clave de Gemini. Con ella también podré contestar preguntas generales.', ['clave', null]];
    const prev = ultimo; ultimo = '';
    const rc = charla(t, palabras, hoy, ahora, datos);
    if (rc) return [conProyecto(rc), null];
    if (prev === 'viera' && palabras.length <= 5 && fechaDe(t, hoy) !== null) { ultimo = 'viera'; return [conProyecto(respViera(t, datos, hoy)), null]; }
    if (/\b(ayuda|que puedes|que sabes|que haces|para que sirves)\b/.test(t)) return [conProyecto(AYUDA), null];

    if (/\b(abre|abrir|ve a|vete a|ir a|llevame|cambia a|pestana|seccion)\b/.test(t)) {
      for (const [p, clave] of Object.entries(SECCION_PALABRAS)) {
        if (new RegExp('\\b' + p + '\\b').test(t)) return ['Abriendo **' + SECCIONES.find((s) => s[0] === clave)[1] + '**.', ['seccion', clave]];
      }
    }
    if (/\bque hora es\b/.test(t)) return ['Son las **' + pad(ahora.getHours()) + ':' + pad(ahora.getMinutes()) + '**.', null];
    if (/\b(que dia es|que fecha|a cuantos estamos)\b/.test(t)) {
      const d = fechaDe(t, hoy) || hoy;
      const quien = mismoDia(d, hoy) ? 'Hoy es' : mismoDia(d, sumarDias(hoy, 1)) ? 'Mañana es' : 'Es';
      return [quien + ' **' + fmtFecha(d) + ' de ' + d.getFullYear() + '**.', null];
    }
    const np = norm(TEXTO_VIERA);
    if (t.includes('viera') || t.includes('proyecto') || (np.length > 2 && t.includes(np))) { ultimo = 'viera'; return [conProyecto(respViera(t, datos, hoy)), null]; }

    if (/\b(faltan?|faltas|ausent\w*|asistencia)\b/.test(t)) {
      const k = iso(sinHora(new Date())), l = (datos.asistencia && datos.asistencia[k]) || [];
      return [l.length ? 'Hoy ' + (l.length === 1 ? 'falta' : 'faltan') + ': ' + l.join(', ') + '.' : 'Hoy no falta nadie según lo marcado en Asistencia.', null];
    }

    if (/\b(encargad[oa]s?|encargos?|tareas?)\b/.test(t)) return [respEncargados(t, tokens, datos), null];

    if (/\bgrup[oa]s?\b/.test(t) || /\bequipos?\b/.test(t)) return [respGrupos(t, tokens, datos), null];

    const m = /\bmesa\s?([abc])\s?([1-4])\b/.exec(t) || /\b([abc])([1-4])\b/.exec(t);
    if (m) return [respMesa((m[1] + m[2]).toUpperCase(), datos), null];

    if (/\b(donde|que mesa|mesa de|sienta|sentado|sentada|puesto|sitio|asiento)\b/.test(t) && tokens.length) return [respAlumno(tokens, datos), null];

    if (/\b(profe|profes|profesor|profesora|profesores|profesorado|imparte|imparten)\b/.test(t) || /\bquien (?:me |nos )?(?:da|imparte)\b/.test(t)) return [respProfes(tokens, datos), null];

    if (/\b(libres?|vacias?|vacios?)\b/.test(t) || (/\b(cuantos|cuantas)\b/.test(t) && /alumn|personas|estudiantes|somos|asientos/.test(t)) || (/\b(lista|alumnos|alumnado|estudiantes)\b/.test(t) && !tokens.length)) return [respAlumnado(t, datos), null];

    if (/\b(horario|horarios|que tengo|que toca|que hay|que damos|que me toca|cuando tengo|cuando tenemos|cuando toca|cuando hay|clase|clases)\b/.test(t) || fechaDe(t, hoy) !== null || horaDe(t)) return [respHorario(t, tokens, datos, hoy), null];

    if (tokens.length) {
      if (buscarAlumnos(tokens, datos).length) return [respAlumno(tokens, datos), null];
      const r = respMateria(tokens, datos);
      if (r) return [r, null];
      if (buscarProfes(tokens, datos).length) return [respProfes(tokens, datos), null];
    }
    return [null, null];
  }

  function textoParaVoz(md) {
    const t = md.replace(/[*`•«»]/g, '').replace(/\t/g, ', ');
    return t.split('\n').map((l) => l.replace(/^[ ,]+|[ ,]+$/g, '')).filter(Boolean).map((l) => l.replace(/[.:;,]+$/, '')).join('. ');
  }

  return { responder, textoParaVoz };
})();
