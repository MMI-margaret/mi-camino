/* Mi camino · modo de PRUEBA. Imita a la base de datos real dentro de este navegador:
   las mismas tablas y las mismas reglas de quién ve qué (esquema.sql), pero todo queda en este aparato.
   La app no sabe si habla con esta prueba o con Supabase: las dos exponen las mismas funciones. */
import { PROGRAMA, PERSONAS, RESPUESTA_EJEMPLO } from './demo-contenido.js';
import { mas, isoDia, hoyIso } from './util.js';

const KEY = 'mmi.micamino.final.prueba.v1';
const KEY_YO = KEY + '.yo';
const CODIGO = '246810';

let mem = null, yoMem = null;
const leer = () => { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : mem; } catch (e) { return mem; } };
const escribir = () => { mem = db; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* queda en memoria */ } };
const leerYo = () => { try { return localStorage.getItem(KEY_YO) || yoMem; } catch (e) { return yoMem; } };
const guardarYo = (id) => { yoMem = id; try { if (id) localStorage.setItem(KEY_YO, id); else localStorage.removeItem(KEY_YO); } catch (e) { /* */ } };
export const persiste = (() => { try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); return true; } catch (e) { return false; } })();

let n = 0;
const nid = (p) => p + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
const at = (dias, h, m) => { const d = mas(dias); d.setHours(h == null ? 19 : h, m || 0, 0, 0); return d.toISOString(); };
const ahora = () => new Date().toISOString();
const copia = (x) => JSON.parse(JSON.stringify(x));

/* ---------- Datos iniciales de la prueba ---------- */
function sembrar() {
  const d = { personas: [], sesiones: [], videos: [], tareas: [], practicas: [], aperturas: [], vistos: [], respuestas: [], registros: [], devoluciones: [], notas: [], bitacora: [] };
  PROGRAMA.forEach((s, i) => {
    const sid = 's' + (i + 1);
    d.sesiones.push({ id: sid, orden: i + 1, titulo: s.titulo, descripcion: s.descripcion, traer: s.traer, publicada: true });
    s.videos.forEach((v, j) => d.videos.push({ id: sid + 'v' + (j + 1), sesion_id: sid, orden: j + 1, titulo: v[0], proveedor: 'demo', ref: '', minutos: v[1] }));
    s.tareas.forEach((t, j) => d.tareas.push({ id: sid + 't' + (j + 1), sesion_id: sid, orden: j + 1, titulo: t.titulo, intro: t.intro, partes: t.partes }));
    if (s.practica) d.practicas.push(Object.assign({ id: sid + 'p', sesion_id: sid, dias: 7 }, s.practica));
  });
  const P = {};
  PERSONAS.forEach((p) => {
    const per = { id: 'u' + p.k, user_id: p.nunca ? null : 'auth-' + p.k, correo: p.correo, nombre: p.nombre, rol: p.rol || 'mentorado',
      estado: p.estado || 'activa', inicio: isoDia(mas(p.inicio)), termino: p.termino != null ? isoDia(mas(p.termino)) : null, telefono: null,
      consentimiento_at: p.nunca ? null : at(p.inicio, 10), ultimo_acceso_at: p.nunca ? null : at(-1, 21), creada_at: at(p.inicio - 1, 12) };
    d.personas.push(per); P[p.k] = per.id;
  });
  const tareasDe = (sid) => d.tareas.filter((t) => t.sesion_id === sid);
  const videosDe = (sid) => d.videos.filter((v) => v.sesion_id === sid);
  const abrir = (pk, num, abierta, extra) => {
    const a = Object.assign({ id: nid('a'), persona_id: P[pk], sesion_id: 's' + num, abierta_at: at(abierta, 10), fecha_sesion: null, enlace: null, trabajada_at: null }, extra || {});
    d.aperturas.push(a); return a;
  };
  /* Una sesión ya trabajada: videos vistos, tareas enviadas y leídas, devolución publicada (y leída si se indica). */
  const trabajada = (pk, num, dias, dev) => {
    const a = abrir(pk, num, dias - 12, { fecha_sesion: at(dias, 19), trabajada_at: at(dias, 20) });
    videosDe(a.sesion_id).forEach((v) => d.vistos.push({ persona_id: P[pk], video_id: v.id, visto_at: at(dias - 10, 21) }));
    tareasDe(a.sesion_id).forEach((t) => d.respuestas.push({ id: nid('r'), persona_id: P[pk], tarea_id: t.id, datos: copia(RESPUESTA_EJEMPLO), parte: 99,
      enviada_at: at(dias - 4, 22), leida_at: at(dias - 2, 9), actualizada_at: at(dias - 4, 22) }));
    if (dev !== false) d.devoluciones.push({ id: nid('d'), persona_id: P[pk], apertura_id: a.id,
      lo_que_vimos: 'Conversamos sobre lo que trajiste de la semana y lo que apareció en la tarea.',
      lo_que_me_quedo: 'Lo contaste sin justificarte. Eso es nuevo, y vale la pena que lo notes.',
      para_adelante: 'Te abrí la próxima sesión. Empieza por los videos y después la tarea.',
      publicada_at: at(dias + 1, 12), leida_at: dev && dev.sinLeer ? null : at(dias + 1, 21), actualizada_at: at(dias + 1, 12) });
    return a;
  };
  // Julián: 5 trabajadas, la 6 abierta, con la devolución de la 5 sin leer.
  [[1, -66], [2, -52], [4, -38], [3, -24]].forEach((x) => trabajada('j', x[0], x[1]));
  trabajada('j', 5, -10, { sinLeer: true });
  abrir('j', 6, -4, { fecha_sesion: at(4, 19), enlace: 'https://meet.google.com/' });
  d.vistos.push({ persona_id: P.j, video_id: 's6v1', visto_at: at(-3, 21) });
  d.respuestas.push({ id: nid('r'), persona_id: P.j, tarea_id: 's6t1', datos: { p1: 'Una semana con mucho trabajo. Llegué cansado a todo.' }, parte: 99,
    enviada_at: at(-2, 22), leida_at: at(-1, 9), actualizada_at: at(-2, 22) });
  d.registros.push({ id: nid('g'), persona_id: P.j, practica_id: 's6p', fecha: isoDia(mas(-3)), valor: 'Miedo', momento: 'Mañana' });
  d.registros.push({ id: nid('g'), persona_id: P.j, practica_id: 's6p', fecha: isoDia(mas(-2)), valor: 'Rabia', momento: 'Noche' });
  // Sofía: tarea de la 3 enviada ayer y sin leer; dejó algo para la sesión.
  trabajada('s', 1, -16); trabajada('s', 2, -6);
  abrir('s', 3, -5, { fecha_sesion: at(2, 18), enlace: 'https://meet.google.com/' });
  videosDe('s3').forEach((v) => d.vistos.push({ persona_id: P.s, video_id: v.id, visto_at: at(-4, 20) }));
  d.respuestas.push({ id: nid('r'), persona_id: P.s, tarea_id: 's3t1', datos: { p1: 'A media tarde, cuando vuelvo de buscar a los niños.', p2: 'Me pongo a ordenar la casa para no pensar.' },
    parte: 99, enviada_at: at(-1, 23), leida_at: null, actualizada_at: at(-1, 23) });
  d.registros.push({ id: nid('g'), persona_id: P.s, practica_id: 's3p', fecha: isoDia(mas(-1)), valor: 'Prisa', momento: 'Tarde' });
  d.notas.push({ id: nid('n'), persona_id: P.s, texto: 'Quiero conversar lo que pasó el domingo en el almuerzo familiar.', origen: 'escribir', creada_at: at(-1, 22), vista_at: null });
  // Andrés: la 4 trabajada hace dos días, falta su devolución y abrirle la próxima.
  trabajada('a', 1, -30); trabajada('a', 2, -16); trabajada('a', 4, -2, false);
  // Pía: la 7 trabajada, devolución enviada, falta abrirle la 8.
  [[1, -98], [2, -84], [3, -70], [4, -56], [5, -42], [6, -28]].forEach((x) => trabajada('p', x[0], x[1]));
  trabajada('p', 7, -4);
  // Ignacio: la 4 abierta hace 12 días, sin fecha y sin movimiento.
  trabajada('i', 1, -26); abrir('i', 4, -12);
  // Rodrigo: cuenta cerrada.
  [[1, -190], [2, -176]].forEach((x) => trabajada('r', x[0], x[1]));
  sembrarBitacora(d);
  return d;
}

/* Bitácora de ejemplo: una respuesta nueva para Julián, dos entradas por responder y una que quedó para la sesión. */
function sembrarBitacora(d) {
  const b = (pid, texto, dias, h, extra) => d.bitacora.push(Object.assign({ id: nid('b'), persona_id: pid, texto, creada_at: at(dias, h), vista_at: null,
    respuesta: null, respondida_at: null, para_sesion: false, respuesta_leida_at: null }, extra || {}));
  b('uj', 'Hoy me di cuenta de que cuando mi hijo no me responde, me enojo antes de saber qué le pasa.', -6, 22,
    { vista_at: at(-5, 10), respuesta_leida_at: at(-5, 20), respuesta: 'Qué buena observación. Fíjate en lo que pasa en tu cuerpo justo antes del enojo: eso lo miramos en la sesión.', respondida_at: at(-5, 10) });
  b('uj', 'Esta semana me costó mucho hacer la práctica. ¿Está bien si la hago solo algunos días?', -2, 23,
    { vista_at: at(-1, 11), respuesta: 'Está bien. Lo importante no es hacerla todos los días, sino notar qué pasa los días que no la haces.', respondida_at: at(-1, 11) });
  b('ua', 'No sé si es normal sentirme peor después de la última sesión.', -3, 21, { vista_at: at(-2, 9), para_sesion: true });
  b('ui', 'Llevo días sin poder ver los videos. Siento que me quedé atrás.', -5, 8);
  b('us', 'Anoche soñé con mi papá. Me desperté con una sensación rara que me duró toda la mañana.', -1, 7);
}

let db = leer();
if (!db || !db.personas) { db = sembrar(); escribir(); }
if (!db.bitacora) { db.bitacora = []; sembrarBitacora(db); escribir(); }

/* ---------- Reglas (las mismas de esquema.sql) ---------- */
const yo = () => db.personas.find((p) => p.id === leerYo()) || null;
const activa = () => { const p = yo(); return p && p.estado === 'activa' ? p : null; };
const esProfesional = () => { const p = activa(); return !!p && p.rol === 'profesional'; };
const puedoEscribir = () => { const p = activa(); return !!p && (!p.termino || p.termino >= hoyIso()); };
const tengoAbierta = (sid) => { const p = activa(); return !!p && db.aperturas.some((a) => a.persona_id === p.id && a.sesion_id === sid); };
const negar = (msg) => { throw new Error(msg || 'No tienes permiso para esto'); };
const exigirMentorado = () => { if (!puedoEscribir()) negar('Tu cuenta no está habilitada para escribir'); return activa(); };
const exigirProfesional = () => { if (!esProfesional()) negar(); };
const listo = (x) => Promise.resolve(x === undefined ? null : copia(x));
const porOrden = (a, b) => (a.orden - b.orden) || String(a.id).localeCompare(String(b.id));

/* ---------- Entrada ---------- */
export const modo = 'prueba';
export const codigoPrueba = CODIGO;
export async function yoActual() { return listo(yo()); }
export async function pedirCodigo(correo) {
  const p = db.personas.find((x) => x.correo.toLowerCase() === String(correo).trim().toLowerCase());
  if (!p || (!p.user_id && p.estado !== 'activa')) negar('no_habilitado');
  return { prueba: CODIGO };
}
export async function verificarCodigo(correo, codigo) {
  const p = db.personas.find((x) => x.correo.toLowerCase() === String(correo).trim().toLowerCase());
  if (!p) negar('no_habilitado');
  if (String(codigo).trim() !== CODIGO) negar('codigo_malo');
  if (!p.user_id) p.user_id = 'auth-' + p.id;
  p.ultimo_acceso_at = ahora(); escribir(); guardarYo(p.id);
  return listo(p);
}
export async function entrarComo(correo) { await pedirCodigo(correo); return verificarCodigo(correo, CODIGO); }
export async function salir() { guardarYo(null); return listo(true); }
export async function aceptarConsentimiento() { const p = activa(); if (p && !p.consentimiento_at) { p.consentimiento_at = ahora(); escribir(); } return listo(true); }
export function reiniciarPrueba() { db = sembrar(); escribir(); guardarYo(null); }

/* ---------- Lo que ve quien se mentorea ---------- */
export async function miCamino() {
  const p = activa(); if (!p) return listo({ sesiones: [], aperturas: [] });
  return listo({ sesiones: db.sesiones.filter((s) => s.publicada).sort(porOrden), aperturas: db.aperturas.filter((a) => a.persona_id === p.id) });
}
export async function contenidoSesion(sid) {
  const p = activa(); if (!p || !tengoAbierta(sid)) return listo(null);
  const sesion = db.sesiones.find((s) => s.id === sid);
  const vistos = new Set(db.vistos.filter((v) => v.persona_id === p.id).map((v) => v.video_id));
  return listo({
    sesion, apertura: db.aperturas.find((a) => a.persona_id === p.id && a.sesion_id === sid),
    videos: db.videos.filter((v) => v.sesion_id === sid).sort(porOrden).map((v) => Object.assign({}, v, { visto: vistos.has(v.id) })),
    tareas: db.tareas.filter((t) => t.sesion_id === sid).sort(porOrden).map((t) => Object.assign({}, t, {
      respuesta: db.respuestas.find((r) => r.persona_id === p.id && r.tarea_id === t.id) || null })),
    practica: db.practicas.find((x) => x.sesion_id === sid) || null
  });
}
export async function marcarVisto(videoId, visto) {
  const p = exigirMentorado(); const v = db.videos.find((x) => x.id === videoId);
  if (!v || !tengoAbierta(v.sesion_id)) negar();
  db.vistos = db.vistos.filter((x) => !(x.persona_id === p.id && x.video_id === videoId));
  if (visto !== false) db.vistos.push({ persona_id: p.id, video_id: videoId, visto_at: ahora() });
  escribir(); return listo(true);
}
export async function urlVideo() { return null; } // en la prueba no hay videos reales
function respuestaPropia(tareaId) {
  const p = exigirMentorado(); const t = db.tareas.find((x) => x.id === tareaId);
  if (!t || !tengoAbierta(t.sesion_id)) negar();
  let r = db.respuestas.find((x) => x.persona_id === p.id && x.tarea_id === tareaId);
  if (!r) { r = { id: nid('r'), persona_id: p.id, tarea_id: tareaId, datos: {}, parte: 0, enviada_at: null, leida_at: null, actualizada_at: ahora() }; db.respuestas.push(r); }
  if (r.enviada_at) negar('La tarea ya fue enviada');
  return r;
}
export async function guardarRespuesta(tareaId, datos, parte) {
  const r = respuestaPropia(tareaId); r.datos = copia(datos || {}); r.parte = parte || 0; r.actualizada_at = ahora(); escribir(); return listo(r);
}
export async function enviarRespuesta(tareaId) {
  const r = respuestaPropia(tareaId); r.enviada_at = ahora(); r.actualizada_at = ahora(); escribir(); return listo(r);
}
export async function registros(practicaId) {
  const p = activa(); if (!p) return listo([]);
  return listo(db.registros.filter((g) => g.persona_id === p.id && g.practica_id === practicaId));
}
export async function anotar(practicaId, fecha, valor, momento) {
  const p = exigirMentorado(); const pr = db.practicas.find((x) => x.id === practicaId);
  if (!pr || !tengoAbierta(pr.sesion_id)) negar();
  db.registros = db.registros.filter((g) => !(g.persona_id === p.id && g.practica_id === practicaId && g.fecha === fecha));
  db.registros.push({ id: nid('g'), persona_id: p.id, practica_id: practicaId, fecha, valor, momento: momento || '' });
  escribir(); return listo(true);
}
export async function borrarRegistro(practicaId, fecha) {
  const p = exigirMentorado();
  db.registros = db.registros.filter((g) => !(g.persona_id === p.id && g.practica_id === practicaId && g.fecha === fecha));
  escribir(); return listo(true);
}
export async function misDevoluciones() {
  const p = activa(); if (!p) return listo([]);
  return listo(db.devoluciones.filter((x) => x.persona_id === p.id && x.publicada_at).sort((a, b) => b.publicada_at.localeCompare(a.publicada_at)));
}
export async function marcarDevolucionLeida(id) {
  const p = activa(); const x = db.devoluciones.find((d) => d.id === id && p && d.persona_id === p.id && d.publicada_at);
  if (x && !x.leida_at) { x.leida_at = ahora(); escribir(); }
  return listo(true);
}
export async function misNotas() {
  const p = activa(); if (!p) return listo([]);
  return listo(db.notas.filter((x) => x.persona_id === p.id).sort((a, b) => b.creada_at.localeCompare(a.creada_at)));
}
export async function agregarNota(texto, origen) {
  const p = exigirMentorado(); const t = String(texto || '').trim();
  if (!t) negar('Escribe algo antes de guardar');
  db.notas.push({ id: nid('n'), persona_id: p.id, texto: t.slice(0, 4000), origen: origen || 'escribir', creada_at: ahora(), vista_at: null });
  escribir(); return listo(true);
}
export async function quitarNota(id) {
  const p = activa(); const x = db.notas.find((m) => m.id === id);
  if (!x || !p || x.persona_id !== p.id || x.vista_at) negar('Margaret ya la vio: queda para la sesión');
  db.notas = db.notas.filter((m) => m.id !== id); escribir(); return listo(true);
}

/* ---------- Bitácora ---------- */
const porCreada = (a, b) => b.creada_at.localeCompare(a.creada_at);
export async function miBitacora() {
  const p = activa(); if (!p) return listo([]);
  return listo(db.bitacora.filter((x) => x.persona_id === p.id).sort(porCreada).slice(0, 60));
}
export async function escribirBitacora(texto) {
  const p = exigirMentorado(); const t = String(texto || '').trim();
  if (!t) negar('Escribe algo antes de guardar');
  db.bitacora.push({ id: nid('b'), persona_id: p.id, texto: t.slice(0, 4000), creada_at: ahora(), vista_at: null, respuesta: null, respondida_at: null, para_sesion: false, respuesta_leida_at: null });
  escribir(); return listo(true);
}
export async function quitarBitacora(id) {
  const p = activa(); const x = db.bitacora.find((m) => m.id === id);
  if (!x || !p || x.persona_id !== p.id || x.vista_at || x.respuesta || x.para_sesion) negar('Margaret ya la leyó: queda en tu bitácora');
  db.bitacora = db.bitacora.filter((m) => m.id !== id); escribir(); return listo(true);
}
export async function leerRespuestasBitacora() {
  const p = activa(); if (!p) return listo(true);
  db.bitacora.forEach((x) => { if (x.persona_id === p.id && x.respondida_at && !x.respuesta_leida_at) x.respuesta_leida_at = ahora(); });
  escribir(); return listo(true);
}

/* ---------- Panel de Margaret ---------- */
export const panel = {
  async todo() { exigirProfesional(); return listo(db); },
  async crearPersona(d) {
    exigirProfesional();
    const correo = String(d.correo || '').trim().toLowerCase();
    if (!correo || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) negar('Revisa el correo');
    if (db.personas.some((p) => p.correo.toLowerCase() === correo)) negar('Ya hay una persona con ese correo');
    const p = { id: nid('u'), user_id: null, correo, nombre: String(d.nombre || '').trim() || correo, rol: d.rol === 'profesional' ? 'profesional' : 'mentorado',
      estado: 'activa', inicio: d.inicio || hoyIso(), termino: d.termino || null, telefono: d.telefono || null, consentimiento_at: null, ultimo_acceso_at: null, creada_at: ahora() };
    db.personas.push(p); escribir(); return listo(p);
  },
  async cambiarPersona(id, c) {
    exigirProfesional(); const p = db.personas.find((x) => x.id === id); if (!p) negar('No existe');
    if (p.id === leerYo() && ((c.rol && c.rol !== p.rol) || (c.estado && c.estado !== p.estado))) negar('No puedes cambiar tu propio rol ni tu estado');
    if (c.correo) {
      const correo = String(c.correo).trim().toLowerCase();
      if (db.personas.some((x) => x.id !== id && x.correo.toLowerCase() === correo)) negar('Ya hay una persona con ese correo');
      c.correo = correo;
    }
    ['nombre', 'correo', 'rol', 'estado', 'inicio', 'termino', 'telefono'].forEach((k) => { if (k in c) p[k] = c[k] === '' ? null : c[k]; });
    escribir(); return listo(p);
  },
  async borrarPersona(id) {
    exigirProfesional(); if (id === leerYo()) negar('No puedes borrar tu propia cuenta');
    db.personas = db.personas.filter((p) => p.id !== id);
    ['aperturas', 'vistos', 'respuestas', 'registros', 'devoluciones', 'notas', 'bitacora'].forEach((t) => { db[t] = db[t].filter((x) => x.persona_id !== id); });
    escribir(); return listo(true);
  },
  async enviarAcceso() { exigirProfesional(); return listo({ prueba: CODIGO }); },
  async exportar(id) {
    exigirProfesional(); const p = db.personas.find((x) => x.id === id); if (!p) negar('No existe');
    const de = (t) => db[t].filter((x) => x.persona_id === id);
    return listo({ persona: p, aperturas: de('aperturas'), videos_vistos: de('vistos'), respuestas: de('respuestas'), practica: de('registros'),
      devoluciones: de('devoluciones'), notas_para_la_sesion: de('notas'), bitacora: de('bitacora'), exportado_at: ahora() });
  },
  async abrirSesion(personaId, sesionId) {
    exigirProfesional();
    if (db.aperturas.some((a) => a.persona_id === personaId && a.sesion_id === sesionId)) negar('Esa sesión ya está abierta para esta persona');
    const a = { id: nid('a'), persona_id: personaId, sesion_id: sesionId, abierta_at: ahora(), fecha_sesion: null, enlace: null, trabajada_at: null };
    db.aperturas.push(a); escribir(); return listo(a);
  },
  async cambiarApertura(id, c) {
    exigirProfesional(); const a = db.aperturas.find((x) => x.id === id); if (!a) negar('No existe');
    ['fecha_sesion', 'enlace', 'trabajada_at'].forEach((k) => { if (k in c) a[k] = c[k] || null; });
    escribir(); return listo(a);
  },
  async quitarApertura(id) { exigirProfesional(); db.aperturas = db.aperturas.filter((a) => a.id !== id); escribir(); return listo(true); },
  async marcarLeida(respuestaId) {
    exigirProfesional(); const r = db.respuestas.find((x) => x.id === respuestaId);
    if (r && r.enviada_at && !r.leida_at) { r.leida_at = ahora(); escribir(); }
    return listo(r);
  },
  async guardarDevolucion(d, publicar) {
    exigirProfesional();
    let x = d.id ? db.devoluciones.find((v) => v.id === d.id) : null;
    if (!x) { x = { id: nid('d'), persona_id: d.persona_id, apertura_id: d.apertura_id || null, publicada_at: null, leida_at: null }; db.devoluciones.push(x); }
    ['lo_que_vimos', 'lo_que_me_quedo', 'para_adelante'].forEach((k) => { x[k] = String(d[k] || ''); });
    if (publicar && !x.publicada_at) x.publicada_at = ahora();
    x.actualizada_at = ahora(); escribir(); return listo(x);
  },
  async borrarDevolucion(id) { exigirProfesional(); db.devoluciones = db.devoluciones.filter((x) => x.id !== id); escribir(); return listo(true); },
  /** Bitácora: responder (texto vacío borra la respuesta), dejar para la sesión o marcar leída. Lo que escribió la persona no se toca. */
  async bitacora(id, accion, respuesta) {
    exigirProfesional(); const x = db.bitacora.find((m) => m.id === id); if (!x) negar('No existe');
    const t = ahora();
    if (accion === 'responder') {
      const r = String(respuesta || '').trim() || null;
      if (r !== x.respuesta) { x.respuesta = r; x.respondida_at = r ? t : null; x.respuesta_leida_at = null; }
      x.vista_at = x.vista_at || t;
    } else if (accion === 'sesion') { x.para_sesion = true; x.vista_at = x.vista_at || t; }
    else if (accion === 'quitar-sesion') { x.para_sesion = false; }
    else if (accion === 'vista') { x.vista_at = x.vista_at || t; }
    escribir(); return listo(x);
  },
  async marcarNotasVistas(personaId) {
    exigirProfesional(); db.notas.forEach((x) => { if (x.persona_id === personaId && !x.vista_at) x.vista_at = ahora(); }); escribir(); return listo(true);
  },
  async guardar(tabla, fila) {
    exigirProfesional();
    if (!['sesiones', 'videos', 'tareas', 'practicas'].includes(tabla)) negar();
    let x = fila.id ? db[tabla].find((v) => v.id === fila.id) : null;
    if (!x) {
      const hermanos = tabla === 'sesiones' ? db.sesiones : db[tabla].filter((v) => v.sesion_id === fila.sesion_id);
      x = { id: nid(tabla.charAt(0)), orden: hermanos.reduce((m, v) => Math.max(m, v.orden || 0), 0) + 1 }; db[tabla].push(x);
    }
    Object.keys(fila).forEach((k) => { if (k !== 'id') x[k] = fila[k]; });
    escribir(); return listo(x);
  },
  async borrar(tabla, id) {
    exigirProfesional();
    if (!['sesiones', 'videos', 'tareas', 'practicas'].includes(tabla)) negar();
    db[tabla] = db[tabla].filter((v) => v.id !== id);
    if (tabla === 'sesiones') {
      ['videos', 'tareas', 'practicas'].forEach((t) => { db[t] = db[t].filter((v) => v.sesion_id !== id); });
      db.aperturas = db.aperturas.filter((a) => a.sesion_id !== id);
    }
    const ids = new Set(db.videos.map((v) => v.id)), tids = new Set(db.tareas.map((t) => t.id)), pids = new Set(db.practicas.map((p) => p.id));
    db.vistos = db.vistos.filter((v) => ids.has(v.video_id));
    db.respuestas = db.respuestas.filter((r) => tids.has(r.tarea_id));
    db.registros = db.registros.filter((g) => pids.has(g.practica_id));
    escribir(); return listo(true);
  },
  /** Cambia el orden de una fila con la de al lado (delta -1 sube, +1 baja). */
  async mover(tabla, id, delta) {
    exigirProfesional(); const x = db[tabla].find((v) => v.id === id); if (!x) return listo(false);
    const hermanos = (tabla === 'sesiones' ? db.sesiones : db[tabla].filter((v) => v.sesion_id === x.sesion_id)).sort(porOrden);
    hermanos.forEach((v, i) => { v.orden = i + 1; });
    const i = hermanos.indexOf(x), j = i + delta;
    if (j < 0 || j >= hermanos.length) return listo(false);
    const o = hermanos[j].orden; hermanos[j].orden = x.orden; x.orden = o;
    escribir(); return listo(true);
  }
};
