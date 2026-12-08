/* Mi camino · versión REAL: habla con Supabase (base de datos + cuentas).
   Expone las mismas funciones que demo.js. Las reglas de quién ve qué viven en supabase/esquema.sql:
   aunque alguien cambiara este archivo, la base de datos no le entrega lo que no es suyo.
   PENDIENTE DE PROBAR con el proyecto real (se escribió y revisó sin acceso a una cuenta de Supabase). */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import CONFIG from '../config.js';
import { isoDia, mas } from './util.js';

if (!CONFIG.supabaseUrl || !CONFIG.supabaseClave) throw new Error('Falta configurar Supabase en config.js (supabaseUrl y supabaseClave).');

const sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseClave, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'mi-camino-sesion' }
});
/* Cliente aparte para que Margaret envíe códigos a otras personas sin tocar su propia sesión. */
const envios = createClient(CONFIG.supabaseUrl, CONFIG.supabaseClave, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'mi-camino-envios' }
});

export const modo = 'nube';
export const persiste = true;

const traducir = (e) => {
  const m = (e && (e.message || e.msg)) || String(e || '');
  if (/habilitado|Database error saving new user|Signups not allowed|not allowed for otp/i.test(m)) return new Error('no_habilitado');
  if (/duplicate key|personas_correo_unico/i.test(m)) return new Error('Ya hay una persona con ese correo');
  if (/rate limit|too many/i.test(m)) return new Error('Se pidieron muchos códigos seguidos. Espera un minuto e inténtalo de nuevo.');
  if (/row-level security|permission denied/i.test(m)) return new Error('No tienes permiso para esto');
  if (/ya fue enviada/i.test(m)) return new Error('La tarea ya fue enviada');
  return new Error(m);
};
const q = async (consulta) => { const { data, error } = await consulta; if (error) throw traducir(error); return data; };
const ahora = () => new Date().toISOString();

/* ---------- Entrada ---------- */
let yo = null;
const miId = () => { if (!yo) throw new Error('Tu sesión terminó. Vuelve a entrar.'); return yo.id; };
async function cargarYo() {
  const { data } = await sb.auth.getSession();
  const s = data && data.session;
  if (!s) return null;
  await sb.rpc('vincularme'); // por si Margaret creó la persona después de la cuenta
  const filas = await q(sb.from('personas').select('*').eq('user_id', s.user.id).limit(1));
  return filas[0] || null;
}
export async function yoActual() { yo = await cargarYo(); return yo; }
export async function pedirCodigo(correo) {
  const { error } = await sb.auth.signInWithOtp({ email: correo, options: { shouldCreateUser: true } });
  if (error) throw traducir(error);
  return {};
}
export async function verificarCodigo(correo, codigo) {
  const { error } = await sb.auth.verifyOtp({ email: correo, token: codigo, type: 'email' });
  if (error) throw new Error('codigo_malo');
  yo = await cargarYo();
  if (!yo) { await sb.auth.signOut(); throw new Error('no_habilitado'); }
  registrarAcceso().catch(() => {});
  return yo;
}
export async function entrarComo() { throw new Error('Esto existe solo en la prueba'); }
export async function salir() { await sb.auth.signOut(); yo = null; return true; }
export async function aceptarConsentimiento() { await q(sb.rpc('aceptar_consentimiento')); return true; }
export async function registrarAcceso() { await sb.rpc('registrar_acceso'); }
export function alCambiarSesion(fn) { sb.auth.onAuthStateChange((evento) => { if (evento === 'SIGNED_OUT' && yo) { yo = null; fn(null); } }); }
export function reiniciarPrueba() { /* solo en la prueba */ }

/* ---------- Lo que ve quien se mentorea (las reglas filtran igual; aquí se pide solo lo propio) ---------- */
export async function miCamino() {
  const [sesiones, aperturas] = await Promise.all([
    q(sb.from('sesiones').select('*').eq('publicada', true).order('orden')),
    q(sb.from('aperturas').select('*').eq('persona_id', miId()))
  ]);
  return { sesiones, aperturas };
}
export async function contenidoSesion(sid) {
  const pid = miId();
  const [ses, aps] = await Promise.all([
    q(sb.from('sesiones').select('*').eq('id', sid)),
    q(sb.from('aperturas').select('*').eq('persona_id', pid).eq('sesion_id', sid))
  ]);
  if (!ses[0] || !aps[0]) return null;
  const [videos, tareas, practicas, vistos] = await Promise.all([
    q(sb.from('videos').select('*').eq('sesion_id', sid).order('orden')),
    q(sb.from('tareas').select('*').eq('sesion_id', sid).order('orden')),
    q(sb.from('practicas').select('*').eq('sesion_id', sid)),
    q(sb.from('vistos').select('video_id').eq('persona_id', pid))
  ]);
  const resp = tareas.length ? await q(sb.from('respuestas').select('*').eq('persona_id', pid).in('tarea_id', tareas.map((t) => t.id))) : [];
  const v = new Set(vistos.map((x) => x.video_id));
  return {
    sesion: ses[0], apertura: aps[0],
    videos: videos.map((x) => Object.assign({}, x, { visto: v.has(x.id) })),
    tareas: tareas.map((t) => Object.assign({}, t, { respuesta: resp.find((r) => r.tarea_id === t.id) || null })),
    practica: practicas[0] || null
  };
}
export async function marcarVisto(videoId, visto) {
  if (visto === false) await q(sb.from('vistos').delete().eq('persona_id', miId()).eq('video_id', videoId));
  else await q(sb.from('vistos').upsert({ persona_id: miId(), video_id: videoId }, { onConflict: 'persona_id,video_id', ignoreDuplicates: true }));
  return true;
}
/** Dirección del reproductor. Bunny: la biblioteca debe aceptar solo el dominio de la app (Allowed Domains). */
export async function urlVideo(v) {
  if (!v || !v.ref) return null;
  if (v.proveedor === 'bunny' && CONFIG.video.bunnyBiblioteca) {
    return 'https://iframe.mediadelivery.net/embed/' + encodeURIComponent(CONFIG.video.bunnyBiblioteca) + '/' + encodeURIComponent(v.ref) + '?autoplay=false&preload=true&responsive=true';
  }
  if (v.proveedor === 'vimeo') return 'https://player.vimeo.com/video/' + encodeURIComponent(v.ref) + '?dnt=1&title=0&byline=0&portrait=0';
  return null;
}
export async function guardarRespuesta(tareaId, datos, parte) {
  return q(sb.from('respuestas').upsert({ persona_id: miId(), tarea_id: tareaId, datos: datos || {}, parte: parte || 0 }, { onConflict: 'persona_id,tarea_id' }).select().single());
}
export async function enviarRespuesta(tareaId) {
  const filas = await q(sb.from('respuestas').select('id').eq('persona_id', miId()).eq('tarea_id', tareaId));
  if (!filas.length) await guardarRespuesta(tareaId, {}, 99);
  return q(sb.from('respuestas').update({ enviada_at: ahora() }).eq('persona_id', miId()).eq('tarea_id', tareaId).select().single());
}
export async function registros(practicaId) {
  return q(sb.from('registros').select('*').eq('persona_id', miId()).eq('practica_id', practicaId).gte('fecha', isoDia(mas(-60))));
}
export async function anotar(practicaId, fecha, valor, momento) {
  await q(sb.from('registros').upsert({ persona_id: miId(), practica_id: practicaId, fecha, valor, momento: momento || '' }, { onConflict: 'persona_id,practica_id,fecha' }));
  return true;
}
export async function borrarRegistro(practicaId, fecha) {
  await q(sb.from('registros').delete().eq('persona_id', miId()).eq('practica_id', practicaId).eq('fecha', fecha));
  return true;
}
export async function misDevoluciones() {
  return q(sb.from('devoluciones').select('*').eq('persona_id', miId()).not('publicada_at', 'is', null).order('publicada_at', { ascending: false }));
}
export async function marcarDevolucionLeida(id) { await q(sb.rpc('marcar_devolucion_leida', { d: id })); return true; }
export async function misNotas() { return q(sb.from('notas').select('*').eq('persona_id', miId()).order('creada_at', { ascending: false }).limit(50)); }
export async function agregarNota(texto, origen) {
  const t = String(texto || '').trim(); if (!t) throw new Error('Escribe algo antes de guardar');
  await q(sb.from('notas').insert({ persona_id: miId(), texto: t.slice(0, 4000), origen: origen || 'escribir' }));
  return true;
}
export async function quitarNota(id) {
  const filas = await q(sb.from('notas').delete().eq('id', id).select('id'));
  if (!filas.length) throw new Error('Margaret ya la vio: queda para la sesión');
  return true;
}

/* ---------- Bitácora ---------- */
export async function miBitacora() { return q(sb.from('bitacora').select('*').eq('persona_id', miId()).order('creada_at', { ascending: false }).limit(60)); }
export async function escribirBitacora(texto) {
  const t = String(texto || '').trim(); if (!t) throw new Error('Escribe algo antes de guardar');
  await q(sb.from('bitacora').insert({ persona_id: miId(), texto: t.slice(0, 4000) }));
  return true;
}
export async function quitarBitacora(id) {
  const filas = await q(sb.from('bitacora').delete().eq('id', id).select('id'));
  if (!filas.length) throw new Error('Margaret ya la leyó: queda en tu bitácora');
  return true;
}
export async function leerRespuestasBitacora() { await q(sb.rpc('leer_respuestas_bitacora')); return true; }

/* ---------- Panel de Margaret ---------- */
const TABLAS_PROGRAMA = ['sesiones', 'videos', 'tareas', 'practicas'];
export const panel = {
  async todo() {
    const t = (n) => sb.from(n).select('*');
    const [personas, sesiones, videos, tareas, practicas, aperturas, vistos, respuestas, registros, devoluciones, notas, bitacora] = await Promise.all([
      q(t('personas')), q(t('sesiones').order('orden')), q(t('videos').order('orden')), q(t('tareas').order('orden')), q(t('practicas')),
      q(t('aperturas')), q(t('vistos')), q(t('respuestas')), q(t('registros').gte('fecha', isoDia(mas(-60)))), q(t('devoluciones')),
      q(t('notas').order('creada_at', { ascending: false }).limit(500)),
      q(t('bitacora').order('creada_at', { ascending: false }).limit(1000))
    ]);
    return { personas, sesiones, videos, tareas, practicas, aperturas, vistos, respuestas, registros, devoluciones, notas, bitacora };
  },
  async crearPersona(d) {
    return q(sb.from('personas').insert({ nombre: d.nombre, correo: String(d.correo).trim().toLowerCase(), telefono: d.telefono || null,
      inicio: d.inicio, termino: d.termino || null, rol: d.rol === 'profesional' ? 'profesional' : 'mentorado' }).select().single());
  },
  async cambiarPersona(id, c) {
    const permitido = {}; ['nombre', 'correo', 'rol', 'estado', 'inicio', 'termino', 'telefono'].forEach((k) => { if (k in c) permitido[k] = c[k] === '' ? null : c[k]; });
    if (permitido.correo) permitido.correo = String(permitido.correo).trim().toLowerCase();
    return q(sb.from('personas').update(permitido).eq('id', id).select().single());
  },
  /* Borra la persona y todo lo suyo. La cuenta de acceso queda en Supabase → Authentication, sin datos y sin poder ver nada;
     se puede borrar ahí a mano. */
  async borrarPersona(id) { const f = await q(sb.from('personas').delete().eq('id', id).select('id')); if (!f.length) throw new Error('No se pudo borrar'); return true; },
  async enviarAcceso(correo) {
    const { error } = await envios.auth.signInWithOtp({ email: correo, options: { shouldCreateUser: true } });
    if (error) throw traducir(error);
    return {};
  },
  async exportar(id) {
    const de = (n) => q(sb.from(n).select('*').eq('persona_id', id));
    const [p, aperturas, vistos, respuestas, registros, devoluciones, notas, bitacora] = await Promise.all([
      q(sb.from('personas').select('*').eq('id', id).single()), de('aperturas'), de('vistos'), de('respuestas'),
      q(sb.from('registros').select('*').eq('persona_id', id)), de('devoluciones'), de('notas'), de('bitacora')]);
    return { persona: p, aperturas, videos_vistos: vistos, respuestas, practica: registros, devoluciones, notas_para_la_sesion: notas, bitacora, exportado_at: ahora() };
  },
  async abrirSesion(personaId, sesionId) {
    try { return await q(sb.from('aperturas').insert({ persona_id: personaId, sesion_id: sesionId }).select().single()); }
    catch (e) { if (/duplicate/i.test(e.message)) throw new Error('Esa sesión ya está abierta para esta persona'); throw e; }
  },
  async cambiarApertura(id, c) {
    const permitido = {}; ['fecha_sesion', 'enlace', 'trabajada_at'].forEach((k) => { if (k in c) permitido[k] = c[k] || null; });
    return q(sb.from('aperturas').update(permitido).eq('id', id).select().single());
  },
  async quitarApertura(id) { await q(sb.from('aperturas').delete().eq('id', id)); return true; },
  async marcarLeida(respuestaId) { return q(sb.from('respuestas').update({ leida_at: ahora() }).eq('id', respuestaId).is('leida_at', null).select()); },
  async guardarDevolucion(d, publicar) {
    const fila = { lo_que_vimos: d.lo_que_vimos || '', lo_que_me_quedo: d.lo_que_me_quedo || '', para_adelante: d.para_adelante || '' };
    if (d.id) {
      const actual = await q(sb.from('devoluciones').select('publicada_at').eq('id', d.id).single());
      if (publicar && !actual.publicada_at) fila.publicada_at = ahora();
      return q(sb.from('devoluciones').update(fila).eq('id', d.id).select().single());
    }
    Object.assign(fila, { persona_id: d.persona_id, apertura_id: d.apertura_id || null, publicada_at: publicar ? ahora() : null });
    return q(sb.from('devoluciones').insert(fila).select().single());
  },
  async borrarDevolucion(id) { await q(sb.from('devoluciones').delete().eq('id', id)); return true; },
  /* Bitácora. La base de datos pone las fechas (respondida_at, vista_at) y no deja tocar lo que escribió la persona. */
  async bitacora(id, accion, respuesta) {
    const cambio = accion === 'responder' ? { respuesta: String(respuesta || '').trim() || null }
      : accion === 'sesion' ? { para_sesion: true } : accion === 'quitar-sesion' ? { para_sesion: false } : { vista_at: ahora() };
    let consulta = sb.from('bitacora').update(cambio).eq('id', id);
    if (accion === 'vista') consulta = consulta.is('vista_at', null);
    const filas = await q(consulta.select());
    return filas[0] || null;
  },
  async marcarNotasVistas(personaId) { await q(sb.from('notas').update({ vista_at: ahora() }).eq('persona_id', personaId).is('vista_at', null)); return true; },
  async guardar(tabla, fila) {
    if (!TABLAS_PROGRAMA.includes(tabla)) throw new Error('No tienes permiso para esto');
    const datos = Object.assign({}, fila); delete datos.id;
    Object.keys(datos).forEach((k) => { if (datos[k] === undefined) delete datos[k]; });
    if (fila.id) return q(sb.from(tabla).update(datos).eq('id', fila.id).select().single());
    if (tabla !== 'practicas') {
      let c = sb.from(tabla).select('orden').order('orden', { ascending: false }).limit(1);
      if (tabla !== 'sesiones') c = c.eq('sesion_id', fila.sesion_id);
      const u = await q(c); datos.orden = (u[0] ? u[0].orden : 0) + 1;
    }
    return q(sb.from(tabla).insert(datos).select().single());
  },
  async borrar(tabla, id) {
    if (!TABLAS_PROGRAMA.includes(tabla)) throw new Error('No tienes permiso para esto');
    await q(sb.from(tabla).delete().eq('id', id)); return true;
  },
  async mover(tabla, id, delta) {
    const x = await q(sb.from(tabla).select('*').eq('id', id).single());
    let c = sb.from(tabla).select('id, orden').order('orden');
    if (tabla !== 'sesiones') c = c.eq('sesion_id', x.sesion_id);
    const hermanos = await q(c);
    const i = hermanos.findIndex((h) => h.id === id), j = i + delta;
    if (j < 0 || j >= hermanos.length) return false;
    const orden = hermanos.map((h) => h.id); orden.splice(j, 0, orden.splice(i, 1)[0]);
    await Promise.all(orden.map((hid, k) => q(sb.from(tabla).update({ orden: k + 1 }).eq('id', hid))));
    return true;
  }
};
