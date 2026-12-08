/* Mi camino · la cara de quien se mentorea: entrada, Inicio, Mi camino, sesión, video, tarea, práctica, devoluciones y Escribir. */
import { api, CONFIG, estado, RUTAS, TITULOS, ACT, FORM, app, avisar, mensajeError, barra, actualDe, enVentana, primerNombre, esPrueba, confirmar, textoConfirmar } from './comun.js';
import { esc, ico, PLAY, ESTRELLA, n2, cap, iniciales, DIAS, hoy0, mas, isoDia, hoyIso, fLarga, fCorta, fDia, fMes, hora, cuando, atras, ok, pill, vacio, nl2br } from './util.js';
import * as TA from './tareas.js';

const TABS = [['inicio', 'casa', 'Inicio'], ['camino', 'camino', 'Mi camino'], ['practica', 'brote', 'Práctica'], ['escribir', 'msg', 'Escribir']];
const tabs = (on) => barra(TABS, on);
const ui = () => estado.ui;

/* =====================================================================================
   Entrada
   ===================================================================================== */
const UA = navigator.userAgent;
const ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA);
const EN_OTRA_APP = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|; wv\)|GSA\//i.test(UA);
export const INSTALADA = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const inst = { prompt: null };
export function instalar(oscuro) {
  if (INSTALADA() || (!ANDROID && !IOS && !inst.prompt)) return '';
  const caja = (txt) => '<p class="msg"' + (oscuro ? ' style="background:#23244A"' : '') + '>' + txt + '</p>';
  if (inst.prompt) return '<button class="btn btn-full" type="button" data-act="instalar" style="background:#606C38">' + ico('descarga') + 'Instalar la app en este teléfono</button>';
  if (EN_OTRA_APP) return caja('<strong>Estás viéndola dentro de otra app.</strong> Para instalarla, copia el enlace y ábrelo en Chrome (Android) o Safari (iPhone).');
  if (IOS) return caja('<strong>Para instalarla:</strong> en Safari, toca Compartir (el cuadrado con la flecha) y elige «Agregar a pantalla de inicio».');
  return caja('<strong>Para instalarla:</strong> en Chrome, toca ⋮ y elige «Instalar app». En Samsung Internet, toca ≡ y elige «Agregar página a» → «Pantalla de inicio».');
}

RUTAS.entrar = async () => {
  const u = ui(), paso2 = !!u.correo;
  const prueba = esPrueba ? '<section class="card card-dark" style="gap:10px;background:#23244A"><p class="eb">Modo de prueba</p>' +
    '<p class="p small soft">Todo lo que ves es de ejemplo y queda en este aparato. Entra directo como:</p>' +
    '<div class="row wrap" style="gap:8px"><button class="btn btn-line btn-s" type="button" data-act="entrar-como" data-correo="margaret@ejemplo.test">Margaret (Panel)</button>' +
    '<button class="btn btn-line btn-s" type="button" data-act="entrar-como" data-correo="julian@ejemplo.test">Julián (mentorado)</button></div></section>' : '';
  const form = !paso2
    ? '<form data-form="pedir-codigo" class="stack" novalidate><div><label class="lbl" for="correo">Tu correo</label>' +
      '<input class="field" id="correo" name="correo" type="email" inputmode="email" autocomplete="email" required placeholder="El que le diste a Margaret" value="' + esc(u.correoTipeado || '') + '"></div>' +
      '<button class="btn btn-full" type="submit"' + (u.enviando ? ' disabled' : '') + '>' + (u.enviando ? 'Enviando…' : 'Recibir un código') + '</button>' +
      '<p class="p small soft">Te llega un código de 6 números a tu correo. No necesitas contraseña.</p></form>'
    : '<form data-form="verificar-codigo" class="stack" novalidate><p class="p">Te enviamos un código a <strong>' + esc(u.correo) + '</strong>.</p>' +
      (u.codigoPrueba ? '<p class="msg" style="background:#23244A">En la prueba no se envían correos. Tu código es <strong style="font-family:\'JetBrains Mono\',monospace;letter-spacing:.12em">' + esc(u.codigoPrueba) + '</strong></p>' : '') +
      '<div><label class="lbl" for="codigo">Código</label><input class="field field-code" id="codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="······"></div>' +
      '<button class="btn btn-full" type="submit"' + (u.enviando ? ' disabled' : '') + '>' + (u.enviando ? 'Entrando…' : 'Entrar') + '</button>' +
      '<div class="row between wrap"><button class="link" type="button" data-act="otro-correo">Usar otro correo</button><button class="link" type="button" data-act="reenviar-codigo">Enviar otro código</button></div>' +
      '<p class="p small soft">Si no aparece, revisa la carpeta de spam o de promociones.</p></form>';
  return '<main class="app dark"><div class="body body-entrar">' +
    '<div class="stack" style="gap:18px"><img src="icons/icon-192.png" alt="" width="64" height="64" style="border-radius:16px">' +
    '<p class="eb">Mi Mundo Interno</p><h1 class="h1" style="font-size:36px">Tu camino, <em style="color:#B4BE92">en un solo lugar.</em></h1>' +
    '<p class="p soft" style="font-size:16px">Tus sesiones, tus tareas y lo que te escribe Margaret, siempre a mano.</p></div>' +
    '<div class="stack" style="gap:16px">' + form + instalar(true) + prueba + '</div></div></main>';
};
TITULOS.entrar = 'Entrar';

FORM['pedir-codigo'] = async (d) => {
  const correo = String(d.correo || '').trim().toLowerCase();
  ui().correoTipeado = correo;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) { avisar('Revisa el correo: falta algo.', 'error'); return; }
  ui().enviando = true; await app.render(false);
  try { const r = await api.pedirCodigo(correo); Object.assign(ui(), { correo, codigoPrueba: r && r.prueba, enviando: false }); }
  catch (e) { ui().enviando = false; avisar(mensajeError(e), 'error'); }
  await app.render(false);
  const c = document.getElementById('codigo'); if (c) c.focus();
};
FORM['verificar-codigo'] = async (d) => {
  const codigo = String(d.codigo || '').replace(/\D/g, '');
  if (codigo.length !== 6) { avisar('El código tiene 6 números.', 'error'); return; }
  ui().enviando = true; await app.render(false);
  try { estado.yo = await api.verificarCodigo(ui().correo, codigo); estado.ui = {}; app.ir('', true); }
  catch (e) { ui().enviando = false; avisar(mensajeError(e), 'error'); await app.render(false); }
};
ACT['otro-correo'] = async () => { estado.ui = { correoTipeado: ui().correo }; await app.render(true); };
ACT['reenviar-codigo'] = async () => {
  try { const r = await api.pedirCodigo(ui().correo); ui().codigoPrueba = r && r.prueba; avisar('Te enviamos otro código.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT['entrar-como'] = async (el) => {
  try { estado.yo = await api.entrarComo(el.dataset.correo); estado.ui = {}; app.ir('', true); } catch (e) { avisar(mensajeError(e), 'error'); }
};
ACT.salir = async () => { await api.salir(); estado.yo = null; estado.ui = {}; app.ir('entrar', true); };

/* Primera vez: consentimiento. BORRADOR: el texto final lo revisa Margaret. */
export async function vConsentimiento() {
  const u = ui();
  return '<main class="app"><div class="body" style="padding-top:calc(env(safe-area-inset-top) + 32px);gap:16px">' +
    '<p class="eb">Antes de empezar</p><h1 class="h1">Lo que escribes aquí es tuyo</h1>' +
    '<section class="card" style="gap:12px">' +
    '<div class="row" style="align-items:flex-start">' + ico('candado', 'color:#4C5629;margin-top:2px') + '<p class="p small">Tus tareas, tu práctica y lo que guardas para la sesión los lee <strong>solo Margaret</strong>. Quedan guardados en un servidor protegido, no en redes sociales.</p></div>' +
    '<div class="row" style="align-items:flex-start">' + ico('descarga', 'color:#4C5629;margin-top:2px') + '<p class="p small">Puedes pedir una copia de todo lo tuyo, o que se borre, cuando quieras.</p></div>' +
    '<div class="row" style="align-items:flex-start">' + ico('alerta', 'color:#4C5629;margin-top:2px') + '<p class="p small">Esta app no es un canal de urgencias. Si estás en crisis, llama al <strong>*4141</strong> o al <strong>131</strong>.</p></div></section>' +
    '<label class="opt"><input type="checkbox" id="acepto" data-act="acepto"' + (u.acepto ? ' checked' : '') + '>Entiendo y acepto cómo se cuidan mis datos</label>' +
    '<button class="btn btn-full" data-act="consentir"' + (u.acepto ? '' : ' disabled') + '>Empezar</button>' +
    '<button class="link" data-act="salir" style="align-self:center">Salir</button></div></main>';
}
ACT.acepto = async (el) => { ui().acepto = el.checked; await app.render(false); };
ACT.consentir = async () => { await api.aceptarConsentimiento(); estado.yo = await api.yoActual(); await app.render(true); };

/* Cuenta pausada o cerrada. */
export async function vBloqueada() {
  const p = estado.yo, cerrada = p.estado === 'cerrada';
  return '<main class="app dark"><div class="body body-entrar"><div class="stack" style="gap:16px">' +
    '<p class="eb">Mi camino</p><h1 class="h1">' + (cerrada ? 'Tu proceso en Mi camino terminó' : 'Tu acceso está en pausa') + '</h1>' +
    '<p class="p soft">' + (cerrada ? 'Gracias por el camino recorrido. Si quieres una copia de lo que escribiste, pídesela a Margaret.' : 'Si crees que es un error, escríbele a Margaret.') + '</p></div>' +
    '<button class="btn btn-line btn-full" data-act="salir">Salir</button></div></main>';
}

/* =====================================================================================
   Datos comunes de la cara del mentorado
   ===================================================================================== */
async function cargarActual() {
  const camino = await api.miCamino();
  const actual = actualDe(camino.aperturas);
  const sesion = actual ? camino.sesiones.find((s) => s.id === actual.sesion_id) : null;
  const contenido = actual ? await api.contenidoSesion(actual.sesion_id) : null;
  return { camino, actual, sesion, contenido };
}
const numSesion = (camino, sid) => { const s = camino.sesiones.find((x) => x.id === sid); return s ? s.orden : ''; };
const puedeEscribir = () => { const p = estado.yo; return p && p.estado === 'activa' && (!p.termino || p.termino >= hoyIso()); };
const aviso = () => puedeEscribir() ? '' : '<p class="msg">Tu acceso terminó el ' + fMes(estado.yo.termino) + '. Puedes releer todo, pero ya no escribir.</p>';
const waLink = () => 'https://wa.me/' + (CONFIG.whatsapp || '') + '?text=' + encodeURIComponent('Hola Margaret, soy ' + primerNombre(estado.yo.nombre) + ', de la mentoría. ');

/** Los cuatro pasos de «lo que toca ahora». */
function pasosDe(c, actual, regs) {
  const vids = c.videos, vistos = vids.filter((v) => v.visto).length;
  const sigVideo = vids.find((v) => !v.visto) || vids[0];
  const tareas = c.tareas, pend = tareas.find((t) => !(t.respuesta && t.respuesta.enviada_at));
  const pasos = [];
  if (vids.length) pasos.push({ hecho: vistos === vids.length, titulo: vids.length === 1 ? 'Ver el video' : 'Ver los videos',
    sub: vistos === vids.length ? 'Listo' : vistos + ' de ' + vids.length + ' vistos · sigue «' + sigVideo.titulo + '»', href: 'video/' + c.sesion.id + '/' + sigVideo.id });
  if (tareas.length) {
    const env = tareas.filter((t) => t.respuesta && t.respuesta.enviada_at).length;
    pasos.push({ hecho: !pend, titulo: tareas.length === 1 ? 'Hacer la tarea' : 'Hacer las tareas',
      sub: pend ? (tareas.length > 1 ? 'Tarea ' + (tareas.indexOf(pend) + 1) + ' de ' + tareas.length + ' · ' : '') + '«' + pend.titulo + '» · ' + TA.estadoTarea(pend, pend.respuesta).corto.toLowerCase()
        : (env === 1 ? 'Enviada' : 'Enviadas') + (tareas.every((t) => t.respuesta.leida_at) ? ' · Margaret ya las leyó' : ''),
      href: 'tarea/' + c.sesion.id + '/' + (pend || tareas[tareas.length - 1]).id });
  }
  if (c.practica) {
    const dias = diasSemana().filter((d) => regs.some((g) => g.fecha === d)).length;
    pasos.push({ hecho: regs.some((g) => g.fecha === hoyIso()), titulo: 'Practicar: ' + c.practica.nombre.toLowerCase(),
      sub: (regs.some((g) => g.fecha === hoyIso()) ? 'Hecha hoy' : 'Hoy, un minuto') + ' · ' + dias + ' de 7 días', href: 'practica', diaria: true });
  }
  pasos.push({ hecho: false, titulo: 'Ir a la sesión', sub: actual.fecha_sesion ? fLarga(actual.fecha_sesion) + ' · ' + hora(actual.fecha_sesion) : 'Margaret te confirma la fecha', href: 'sesion/' + c.sesion.id, final: true });
  return pasos;
}
const diasSemana = () => { const out = []; for (let i = -6; i <= 0; i++) out.push(isoDia(mas(i))); return out; };

function listaPasos(pasos) {
  const ahora = pasos.findIndex((p) => !p.hecho && !p.diaria);
  return '<ol class="pasos">' + pasos.map((p, i) => {
    const cls = p.hecho ? 'num num-ok' : i === ahora ? 'num num-now' : 'num';
    return '<li><a class="paso' + (i === ahora ? ' paso-now' : '') + '" href="#' + p.href + '"><span class="' + cls + '">' + (p.hecho ? ico('check') : (i + 1)) + '</span>' +
      '<span class="grow"><span class="h3 block">' + esc(p.titulo) + '</span><span class="small soft block">' + esc(p.sub) + '</span></span>' + ico('flecha', 'width:18px;height:18px') + '</a></li>';
  }).join('') + '</ol>';
}

/* =====================================================================================
   Inicio
   ===================================================================================== */
RUTAS.inicio = async () => {
  const { camino, actual, sesion, contenido } = await cargarActual();
  const [devs, notas, bit] = await Promise.all([api.misDevoluciones(), api.misNotas(), api.miBitacora()]);
  const regs = contenido && contenido.practica ? await api.registros(contenido.practica.id) : [];
  const respuestasNuevas = bit.filter((b) => b.respondida_at && !b.respuesta_leida_at).length;
  const nueva = devs.find((d) => !d.leida_at);
  const pendientesSesion = notas.filter((x) => !x.vista_at).length;
  const yo = estado.yo;

  let proxima;
  if (actual && actual.fecha_sesion) {
    const vivo = enVentana(actual.fecha_sesion) && actual.enlace;
    proxima = '<div class="card card-dark" style="gap:6px"><div class="row" style="gap:8px;color:#B4BE92">' + ico('cal', 'width:18px;height:18px') + '<span class="eb">Próxima sesión</span></div>' +
      '<p class="h2" style="font-size:20px">' + fLarga(actual.fecha_sesion) + ' · ' + hora(actual.fecha_sesion) + '</p>' +
      (vivo ? '<a class="btn" style="background:#606C38;align-self:flex-start" href="' + esc(actual.enlace) + '" target="_blank" rel="noopener">' + ico('video') + 'Entrar a la sesión</a>'
        : '<p class="p soft small">Por Meet. El enlace aparece aquí 10 minutos antes.</p>') + '</div>';
  } else if (actual) {
    proxima = '<div class="card card-dark" style="gap:6px"><div class="row" style="gap:8px;color:#B4BE92">' + ico('cal', 'width:18px;height:18px') + '<span class="eb">Próxima sesión</span></div><p class="p soft small">Margaret te confirma la fecha.</p></div>';
  } else proxima = '';

  let ahora;
  if (actual && contenido) {
    ahora = '<p class="eb">Lo que toca ahora</p><section class="card" style="gap:12px"><div><p class="p soft small">Sesión ' + sesion.orden + '</p><h2 class="h2">' + esc(sesion.titulo) + '</h2></div>' +
      listaPasos(pasosDe(contenido, actual, regs)) +
      '<a class="link" href="#sesion/' + sesion.id + '">Ver todo lo de esta sesión' + ico('flecha', 'width:16px;height:16px') + '</a></section>';
  } else {
    ahora = '<section class="card card-sage" style="gap:8px"><p class="eb">Lo que toca ahora</p><h2 class="h2">Tu próxima sesión se abre pronto</h2>' +
      '<p class="p small" style="color:#2F3618">Margaret la abre cuando es tu momento. Cuando la abra, aparece aquí.</p></section>';
  }

  return '<div class="app"><header class="top dark" style="gap:12px"><div class="row between"><p class="eb">' + fLarga(hoy0()) + '</p>' +
    '<a class="avatar avatar-s" href="#cuenta" aria-label="Tu cuenta">' + esc(iniciales(yo.nombre)) + '</a></div>' +
    '<h1 class="h1">Hola, ' + esc(primerNombre(yo.nombre)) + '</h1>' + proxima + '</header>' +
    '<div class="body">' + aviso() + instalar(false) + ahora +
    (nueva ? '<a class="card" href="#devolucion/' + nueva.id + '" style="flex-direction:row;align-items:center;gap:12px"><span class="avatar">MG</span>' +
      '<span class="grow"><span class="h3 block">Margaret te escribió</span><span class="small soft block">Devolución de la sesión ' + esc(sesionDeDev(camino, nueva)) + '</span></span>' + pill('Nueva') + '</a>' : '') +
    (respuestasNuevas ? '<a class="card" href="#escribir" style="flex-direction:row;align-items:center;gap:12px"><span class="avatar">MG</span>' +
      '<span class="grow"><span class="h3 block">Margaret respondió en tu bitácora</span><span class="small soft block">' + (respuestasNuevas === 1 ? '1 respuesta nueva' : respuestasNuevas + ' respuestas nuevas') + '</span></span>' + pill('Nueva') + '</a>' : '') +
    (pendientesSesion ? '<a class="card" href="#escribir" style="flex-direction:row;align-items:center;gap:12px">' + ico('bandeja', 'color:#4C5629') +
      '<span class="grow"><span class="h3 block">Para tu próxima sesión</span><span class="small soft block">' + (pendientesSesion === 1 ? '1 cosa guardada' : pendientesSesion + ' cosas guardadas') + '</span></span>' + ico('flecha') + '</a>' : '') +
    (devs.length && !nueva ? '<a class="card" href="#devoluciones" style="flex-direction:row;align-items:center;gap:12px">' + ico('libro', 'color:#4C5629') +
      '<span class="grow"><span class="h3 block">Tus devoluciones</span><span class="small soft block">' + (devs.length === 1 ? '1 devolución' : devs.length + ' devoluciones') + ' de Margaret</span></span>' + ico('flecha') + '</a>' : '') +
    piePrueba() + '</div>' + tabs('inicio') + '</div>';
};
TITULOS.inicio = 'Inicio';
const sesionDeDev = (camino, d) => {
  const a = camino.aperturas.find((x) => x.id === d.apertura_id);
  const s = a && camino.sesiones.find((x) => x.id === a.sesion_id);
  return s ? s.orden + ' · ' + s.titulo : 'del ' + fDia(d.publicada_at);
};
export const piePrueba = () => esPrueba ? '<p class="p small soft" style="text-align:center;margin-top:6px">Modo de prueba · los datos son de ejemplo y quedan en este aparato. <a class="link" style="min-height:0;font-size:13px" href="#cuenta">Cambiar de persona</a></p>' : '';

/* =====================================================================================
   Mi camino
   ===================================================================================== */
RUTAS.camino = async () => {
  const camino = await api.miCamino();
  const porSesion = {}; camino.aperturas.forEach((a) => { porSesion[a.sesion_id] = a; });
  const abiertas = camino.sesiones.filter((s) => porSesion[s.id] && !porSesion[s.id].trabajada_at);
  const trabajadas = camino.sesiones.filter((s) => porSesion[s.id] && porSesion[s.id].trabajada_at)
    .sort((a, b) => porSesion[a.id].trabajada_at.localeCompare(porSesion[b.id].trabajada_at));
  const porAbrir = camino.sesiones.filter((s) => !porSesion[s.id]);
  const devs = await api.misDevoluciones();
  return '<div class="app"><header class="top" style="padding-bottom:14px"><p class="eb">Mi camino</p>' +
    '<h1 class="h1" style="font-size:27px">Tu camino, en el orden que necesitas</h1>' +
    '<p class="p soft small">Margaret abre cada sesión cuando es tu momento. Todo lo que trabajas queda aquí para releerlo.' + (esPrueba ? ' Los temas de esta prueba son de ejemplo.' : '') + '</p></header>' +
    '<div class="body" style="padding-top:4px;gap:10px">' +
    (abiertas.length ? '<p class="eb">Abierta ahora</p>' + abiertas.map((s) => '<a class="card card-sage" href="#sesion/' + s.id + '" style="flex-direction:row;align-items:center;gap:12px;padding:14px 16px">' +
      '<span class="dot dot-ok" style="width:32px;height:32px">' + n2(s.orden) + '</span><span class="grow"><span class="h3 block">' + esc(s.titulo) + '</span>' +
      '<span class="small block" style="color:#2F3618">' + (porSesion[s.id].fecha_sesion ? 'Sesión el ' + fDia(porSesion[s.id].fecha_sesion) : 'Abierta el ' + fDia(porSesion[s.id].abierta_at)) + '</span></span>' + ico('flecha') + '</a>').join('') : '') +
    (trabajadas.length ? '<p class="eb" style="margin-top:6px">Trabajadas</p><div class="card list">' + trabajadas.map((s) =>
      '<a class="li li-link" href="#sesion/' + s.id + '"><span class="dot dot-ok" style="width:24px;height:24px">' + ico('check', 'width:14px;height:14px') + '</span>' +
      '<span class="small soft" style="width:20px">' + n2(s.orden) + '</span><span class="grow small">' + esc(s.titulo) + '</span><span class="small soft">' + fCorta(porSesion[s.id].trabajada_at) + '</span>' +
      ico('flecha', 'width:16px;height:16px;color:#4A4C63') + '</a>').join('') + '</div>' : '') +
    (porAbrir.length ? '<p class="eb" style="margin-top:6px">Por abrir</p><div class="card list">' + porAbrir.map((s) => '<div class="li">' + ico('candado', 'width:16px;height:16px;color:#4A4C63') +
      '<span class="small soft" style="width:20px">' + n2(s.orden) + '</span><span class="grow small soft">' + esc(s.titulo) + '</span></div>').join('') + '</div>' : '') +
    (devs.length ? '<a class="card" href="#devoluciones" style="flex-direction:row;align-items:center;gap:12px;margin-top:6px">' + ico('libro', 'color:#4C5629') +
      '<span class="grow"><span class="h3 block">Tus devoluciones</span><span class="small soft block">Lo que Margaret te escribió después de cada sesión</span></span>' + ico('flecha') + '</a>' : '') +
    '</div>' + tabs('camino') + '</div>';
};
TITULOS.camino = 'Mi camino';

/* =====================================================================================
   Sesión
   ===================================================================================== */
RUTAS.sesion = async (sid) => {
  const c = await api.contenidoSesion(sid);
  if (!c) return noDisponible();
  const a = c.apertura;
  const regs = c.practica ? await api.registros(c.practica.id) : [];
  const vistos = c.videos.filter((v) => v.visto).length;
  const vivo = enVentana(a.fecha_sesion) && a.enlace;
  return '<div class="app"><header class="top slim" style="gap:6px">' + atras(a.trabajada_at ? 'camino' : 'inicio', a.trabajada_at ? 'Mi camino' : 'Inicio') +
    '<p class="eb">Sesión ' + c.sesion.orden + ' · ' + (a.trabajada_at ? 'trabajada el ' + fDia(a.trabajada_at) : 'abierta el ' + fDia(a.abierta_at)) + '</p>' +
    '<h1 class="h1" style="font-size:27px">' + esc(c.sesion.titulo) + '</h1>' + (c.sesion.descripcion ? '<p class="p soft">' + esc(c.sesion.descripcion) + '</p>' : '') + '</header>' +
    '<div class="body" style="padding-top:4px;gap:12px">' + aviso() +
    (c.videos.length ? '<div class="row between"><p class="eb">1 · Videos</p>' + pill(vistos + ' de ' + c.videos.length + ' vistos') + '</div><div class="card list">' +
      c.videos.map((v, i) => '<a class="li li-link" href="#video/' + sid + '/' + v.id + '">' +
        (v.visto ? '<span class="dot dot-ok">' + ico('check') + '</span>' : '<span class="play play-xs">' + PLAY + '</span>') +
        '<span class="grow"><span class="small block" style="font-weight:600">Video ' + (i + 1) + ' · ' + esc(v.titulo) + '</span><span class="small soft block">' +
        (v.minutos ? v.minutos + ' min' : '') + (v.visto ? (v.minutos ? ' · ' : '') + 'visto' : '') + '</span></span>' + ico('flecha', 'width:16px;height:16px;color:#4A4C63') + '</a>').join('') + '</div>' : '') +
    (c.tareas.length ? '<p class="eb" style="margin-top:4px">' + (c.videos.length ? '2' : '1') + ' · ' + (c.tareas.length === 1 ? 'Tarea' : 'Tareas') + '</p><div class="card list">' +
      c.tareas.map((t) => { const e = TA.estadoTarea(t, t.respuesta);
        return '<a class="li li-link" href="#tarea/' + sid + '/' + t.id + '">' + (e.hecha ? '<span class="dot dot-ok">' + ico('check') + '</span>' : '<span class="dot dot-now">' + ico('lapiz') + '</span>') +
          '<span class="grow"><span class="small block" style="font-weight:600">' + esc(t.titulo) + '</span><span class="small soft block">' + esc(e.corto) + '</span></span>' + ico('flecha', 'width:16px;height:16px;color:#4A4C63') + '</a>'; }).join('') + '</div>' : '') +
    (c.practica ? '<a class="card" href="#practica" style="flex-direction:row;align-items:center;gap:12px">' + ico('brote', 'color:#4C5629') +
      '<span class="grow"><span class="h3 block">Práctica: ' + esc(c.practica.nombre) + '</span><span class="small soft block">' + diasSemana().filter((d) => regs.some((g) => g.fecha === d)).length + ' de 7 días esta semana</span></span>' + ico('flecha') + '</a>' : '') +
    (!a.trabajada_at ? '<section class="card card-dark" style="gap:8px"><p class="eb">La sesión</p>' +
      '<p class="h3">' + (a.fecha_sesion ? fLarga(a.fecha_sesion) + ' · ' + hora(a.fecha_sesion) : 'Margaret te confirma la fecha') + '</p>' +
      (vivo ? '<a class="btn" style="background:#606C38;align-self:flex-start" href="' + esc(a.enlace) + '" target="_blank" rel="noopener">' + ico('video') + 'Entrar a la sesión</a>' : (a.fecha_sesion ? '<p class="p small soft">El enlace aparece aquí 10 minutos antes.</p>' : '')) +
      (c.sesion.traer ? '<p class="p small" style="margin-top:4px"><strong>Para traer:</strong> ' + esc(c.sesion.traer) + '</p>' : '') +
      '<a class="link" href="#escribir">Guardar algo para conversar' + ico('flecha', 'width:16px;height:16px') + '</a></section>' : '') +
    '</div>' + tabs(a.trabajada_at ? 'camino' : 'inicio') + '</div>';
};
TITULOS.sesion = 'Sesión';
const noDisponible = () => '<div class="app"><header class="top slim">' + atras('inicio', 'Inicio') + '<h1 class="h1" style="font-size:26px">Esta sesión todavía no está abierta</h1></header>' +
  '<div class="body"><p class="p soft">Margaret la abre cuando es tu momento.</p></div>' + tabs('camino') + '</div>';

/* =====================================================================================
   Video
   ===================================================================================== */
RUTAS.video = async (sid, vid) => {
  const c = await api.contenidoSesion(sid);
  if (!c) return noDisponible();
  const i = c.videos.findIndex((v) => v.id === vid);
  if (i < 0) return noDisponible();
  const v = c.videos[i], sig = c.videos[i + 1];
  const pend = c.tareas.find((t) => !(t.respuesta && t.respuesta.enviada_at));
  const url = await api.urlVideo(v);
  const player = url
    ? '<div class="video video-frame"><iframe src="' + esc(url) + '" title="' + esc(v.titulo) + '" loading="lazy" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'
    : '<div class="video" style="flex-direction:column;gap:10px"><span class="play">' + PLAY + '</span><p class="small" style="color:#C6D3D9">' + (esPrueba ? 'En la prueba no hay videos reales. Aquí se ve el video de la lección.' : 'Este video todavía no está disponible.') + '</p></div>';
  const despues = sig ? { href: 'video/' + sid + '/' + sig.id, txt: 'Siguiente: ' + sig.titulo }
    : pend ? { href: 'tarea/' + sid + '/' + pend.id, txt: 'Seguir con la tarea' } : { href: 'sesion/' + sid, txt: 'Volver a la sesión' };
  return '<div class="app"><header class="top slim" style="gap:6px">' + atras('sesion/' + sid, 'Sesión ' + c.sesion.orden) +
    '<p class="eb">Video ' + (i + 1) + ' de ' + c.videos.length + (v.minutos ? ' · ' + v.minutos + ' min' : '') + '</p><h1 class="h1" style="font-size:26px">' + esc(v.titulo) + '</h1></header>' +
    '<div class="body" style="padding-top:4px;gap:14px">' + player +
    (v.visto ? '<div class="row between wrap">' + ok('Lo viste') + '<button class="link" style="color:#4A4C63;font-weight:500;font-size:13px" data-act="visto" data-v="' + v.id + '" data-no="1">Desmarcar</button></div>'
      + '<a class="btn btn-full" href="#' + despues.href + '">' + esc(despues.txt) + '</a>'
      : '<button class="btn btn-full" data-act="visto" data-v="' + v.id + '" data-sig="' + esc(despues.href) + '"' + (puedeEscribir() ? '' : ' disabled') + '>Ya lo vi · ' + esc(sig ? 'siguiente video' : pend ? 'seguir con la tarea' : 'volver a la sesión') + '</button>' +
        '<a class="btn btn-line btn-full" href="#sesion/' + sid + '">Volver a la sesión</a>') +
    '</div></div>';
};
TITULOS.video = 'Video';
ACT.visto = async (el) => {
  try { await api.marcarVisto(el.dataset.v, !el.dataset.no); } catch (e) { avisar(mensajeError(e), 'error'); return; }
  if (el.dataset.sig) app.ir(el.dataset.sig, true); else await app.render(false);
};

/* =====================================================================================
   Tarea
   ===================================================================================== */
let timerGuardar = null;
async function guardarTarea(ahora) {
  const t = ui().tarea; if (!t || t.enviada) return;
  clearTimeout(timerGuardar);
  const hacer = async () => {
    const est = document.querySelector('#estado span');
    try { await api.guardarRespuesta(t.id, t.datos, t.parte); if (est) est.textContent = 'Guardado'; }
    catch (e) { if (est) est.textContent = 'Sin guardar'; avisar(mensajeError(e), 'error'); }
  };
  if (ahora) return hacer();
  timerGuardar = setTimeout(hacer, 700);
}
export const tareaEscribiendo = (el) => {
  const t = ui().tarea; const id = el.dataset && el.dataset.campo;
  if (!t || !id || t.enviada) return false;
  if (el.type === 'radio' && !el.checked) return true;
  if (el.type === 'range') {
    // Al mover una, se guardan todas las de esa escala (las que no se tocaron quedan en el valor que se ve).
    const todas = {}; el.closest('fieldset').querySelectorAll('input[type=range]').forEach((r) => { todas[r.dataset.item] = Number(r.value); });
    t.datos[id] = todas;
    const o = el.parentElement.querySelector('output'); if (o) o.textContent = el.value + '/' + el.max;
  } else t.datos[id] = el.value;
  const est = document.querySelector('#estado span'); if (est) est.textContent = 'Guardando…';
  guardarTarea(false);
  return true;
};

RUTAS.tarea = async (sid, tid) => {
  const c = await api.contenidoSesion(sid);
  const tarea = c && c.tareas.find((t) => t.id === tid);
  if (!tarea) return noDisponible();
  const r = tarea.respuesta;
  let t = ui().tarea;
  if (!t || t.id !== tid) t = ui().tarea = { id: tid, datos: Object.assign({}, (r && r.datos) || {}), parte: (r && r.parte) || 0, enviada: !!(r && r.enviada_at) };
  const N = (tarea.partes || []).length;
  const volver = atras('sesion/' + sid, 'Sesión ' + c.sesion.orden);
  if (t.enviada || !puedeEscribir()) {
    const envio = r && r.enviada_at;
    return '<div class="app"><header class="top slim" style="gap:8px">' + volver +
      '<p class="eb">' + (envio ? 'Enviada el ' + fDia(r.enviada_at) : 'Sin enviar') + '</p><h1 class="h1" style="font-size:27px">' + esc(tarea.titulo) + '</h1>' +
      (envio ? '<p class="p small soft">' + (r.leida_at ? 'Margaret ya la leyó.' : 'Margaret la lee antes de la sesión.') + '</p>' : '') + '</header>' +
      '<div class="body" style="padding-top:4px;gap:12px">' + aviso() + TA.respuestas(tarea, t.datos) + '<a class="btn btn-full" href="#sesion/' + sid + '">Volver a la sesión</a></div></div>';
  }
  const p = Math.min(t.parte, N + 1);
  const segs = Array.from({ length: N }, (_, i) => '<span class="' + (i + 1 < p ? 'ok' : i + 1 === p ? 'now' : '') + '"></span>').join('');
  const estadoG = '<span class="pill" id="estado" aria-live="polite">' + ico('nube') + '<span>Guardado</span></span>';
  const sub = p === 0 ? (N === 1 ? 'Una parte' : N + ' partes') : p > N ? 'Lista para enviar' : 'Parte ' + p + ' de ' + N + ' · ' + (tarea.partes[p - 1].nav || '');
  let cuerpo;
  if (p === 0) {
    cuerpo = '<h2 class="h2" style="font-size:25px">Antes de empezar</h2>' + (tarea.intro ? '<p class="verso">' + esc(tarea.intro) + '</p>' : '') +
      '<p class="p small soft">' + (N === 1 ? 'Es una sola parte.' : 'Son ' + N + ' partes.') + ' Puedes dejarla en cualquier momento: queda guardada y sigues donde quedaste, en este teléfono o en el computador.</p>' +
      '<button class="btn btn-full" data-act="tarea-ir" data-p="1">Empezar</button>';
  } else if (p > N) {
    const n = TA.cuantasRespondidas(tarea, t.datos), total = TA.preguntas(tarea).length;
    cuerpo = '<h2 class="h2" style="font-size:25px">Cierre</h2><p class="verso">Gracias por darte este tiempo.</p><p class="verso">Margaret la lee antes de la sesión, y ahí la conversan.</p>' +
      '<div class="card"><p class="p">Respondiste <strong>' + n + ' de ' + total + '</strong> preguntas.</p>' + (n < total ? '<p class="p small soft">Puedes enviarla igual. Lo que quedó en blanco también se conversa.</p>' : '') + '</div>' +
      '<button class="btn btn-full" data-act="tarea-enviar">' + textoConfirmar('enviar', 'Enviar a Margaret', 'Toca otra vez para enviarla: después ya no se cambia') + '</button>' +
      '<button class="btn btn-line btn-full" data-act="tarea-ir" data-p="1">Revisar mis respuestas</button>';
  } else {
    const parte = tarea.partes[p - 1];
    cuerpo = '<h2 class="h2" style="font-size:25px">' + esc(parte.titulo || '') + '</h2>' + ((parte.verso || []).length ? '<p class="verso">' + esc(parte.verso.join(' ')) + '</p>' : '') +
      (parte.campos || []).map((cc) => TA.campo(cc, t.datos)).join('') + (parte.contencion ? TA.contencion() : '') +
      '<div class="row" style="gap:10px"><button class="btn btn-line" style="flex:1 1 0" data-act="tarea-ir" data-p="' + (p - 1) + '">Anterior</button>' +
      '<button class="btn" style="flex:1.5 1 0" data-act="tarea-ir" data-p="' + (p + 1) + '">' + (p === N ? 'Terminar' : 'Siguiente parte') + '</button></div>';
  }
  return '<div class="app"><header class="top slim" style="gap:8px;border-bottom:1px solid #CFC4AA"><div class="row between">' + volver + estadoG + '</div>' +
    '<p class="h3">' + esc(tarea.titulo) + '</p>' + (N > 1 ? '<div class="seg" style="grid-template-columns:repeat(' + N + ',minmax(0,1fr))" role="img" aria-label="' + esc(sub) + '">' + segs + '</div>' : '') +
    '<p class="p small soft">' + esc(sub) + '</p></header><div class="body" style="gap:16px">' + cuerpo + '</div></div>';
};
TITULOS.tarea = 'Tarea';
ACT['tarea-ir'] = async (el) => { const t = ui().tarea; if (!t) return; t.parte = Math.max(0, Number(el.dataset.p)); await guardarTarea(true); await app.render(true); };
ACT['tarea-enviar'] = async () => {
  const t = ui().tarea; if (!t) return;
  if (!confirmar('enviar')) return;
  try { await guardarTarea(true); await api.enviarRespuesta(t.id); t.enviada = true; avisar('Tu tarea llegó a Margaret.'); }
  catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(true);
};

/* =====================================================================================
   Práctica
   ===================================================================================== */
RUTAS.practica = async () => {
  const { actual, contenido } = await cargarActual();
  if (!contenido || !contenido.practica) {
    return '<div class="app"><header class="top"><p class="eb">Práctica</p><h1 class="h1" style="font-size:28px">Esta sesión no trae práctica diaria</h1></header>' +
      '<div class="body"><p class="p soft">Cuando una sesión tenga práctica, aparece aquí para anotarla cada día.</p></div>' + tabs('practica') + '</div>';
  }
  const pr = contenido.practica, regs = await api.registros(pr.id), u = ui();
  const hoy = hoyIso(), reg = regs.find((g) => g.fecha === hoy);
  const notas = await api.misNotas();
  const llevando = reg && notas.some((x) => x.origen === 'practica' && x.texto.indexOf(fDia(hoy0())) >= 0);
  const celdas = diasSemana().map((k) => {
    const d = new Date(k + 'T12:00:00'), hecho = regs.some((g) => g.fecha === k);
    const cls = hecho ? 'dot dot-ok' : k === hoy ? 'dot dot-now' : 'dot dot-miss';
    return '<div><span class="small soft">' + 'DLMXJVS'.charAt(d.getDay()) + '</span><span class="' + cls + '" role="img" aria-label="' + fDia(d) + ': ' + (hecho ? 'hecha' : k === hoy ? 'hoy' : 'sin práctica') + '">' +
      (hecho ? ico('check') : '') + '</span><span class="small">' + d.getDate() + '</span></div>';
  }).join('');
  const chip = (g, v, on) => '<button class="chip' + (on ? ' chip-on' : '') + '" aria-pressed="' + on + '" data-act="' + g + '" data-v="' + esc(v) + '">' + esc(v) + '</button>';
  const form = reg
    ? '<section class="card" style="gap:10px"><p class="eb">Hoy</p><p class="p">Anotaste <strong>' + esc(reg.valor.toLowerCase()) + '</strong>' + (reg.momento ? ', en la ' + esc(reg.momento.toLowerCase()) : '') + '.</p>' +
      '<div class="row between wrap" style="gap:8px"><button class="link" aria-pressed="' + !!llevando + '" data-act="llevar"' + (llevando ? ' disabled' : '') + '>' + ESTRELLA(llevando) + (llevando ? 'Lo llevas a la sesión' : 'Llevar a la sesión') + '</button>' +
      '<button class="link" style="color:#4A4C63;font-weight:500" data-act="cambiar-practica">Cambiar</button></div></section>'
    : '<section class="card" style="gap:12px"><p class="h3" id="g-valor">¿Qué notaste hoy?</p><div class="chips" role="group" aria-labelledby="g-valor">' +
      (pr.opciones || []).map((o) => chip('valor', o, u.valor === o)).join('') + '</div>' +
      ((pr.momentos || []).length ? '<p class="h3" id="g-mom">¿En qué momento?</p><div class="chips" role="group" aria-labelledby="g-mom">' + pr.momentos.map((m) => chip('momento', m, u.momento === m)).join('') + '</div>' : '') +
      '<button class="btn btn-full" data-act="anotar"' + (u.valor && puedeEscribir() ? '' : ' disabled') + '>Anotar</button></section>';
  return '<div class="app"><header class="top" style="padding-bottom:12px"><p class="eb">Práctica de hoy · ' + fDia(hoy0()) + '</p>' +
    '<h1 class="h1" style="font-size:28px">' + esc(pr.nombre) + '</h1>' + (pr.descripcion ? '<p class="p soft">' + esc(pr.descripcion) + '</p>' : '') + '</header>' +
    '<div class="body" style="padding-top:8px;gap:12px">' + aviso() +
    '<section class="card" style="gap:12px"><div class="row between"><p class="eb">Últimos 7 días</p><span class="small soft">' + diasSemana().filter((d) => regs.some((g) => g.fecha === d)).length + ' de 7</span></div><div class="week">' + celdas + '</div></section>' +
    form +
    ((pr.pasos || []).length ? '<details class="card"><summary>Cómo hacerlo</summary><ol class="steps">' + pr.pasos.map((x) => '<li class="small">' + esc(x) + '</li>').join('') + '</ol></details>' : '') +
    '<section class="card" style="gap:6px"><div class="row">' + ico('campana', 'color:#4C5629') + '<div class="grow"><p class="h3">Recordatorio diario</p><p class="p small soft">Los avisos al teléfono llegan en la próxima etapa de la app.</p></div></div></section>' +
    '</div>' + tabs('practica') + '</div>';
};
TITULOS.practica = 'Práctica';
ACT.valor = async (el) => { ui().valor = el.dataset.v; await app.render(false); };
ACT.momento = async (el) => { ui().momento = ui().momento === el.dataset.v ? null : el.dataset.v; await app.render(false); };
ACT.anotar = async () => {
  const { contenido } = await cargarActual(); const u = ui();
  if (!contenido || !contenido.practica || !u.valor) return;
  try { await api.anotar(contenido.practica.id, hoyIso(), u.valor, u.momento || ''); estado.ui = {}; avisar('Anotado.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT['cambiar-practica'] = async () => {
  const { contenido } = await cargarActual(); if (!contenido || !contenido.practica) return;
  try { await api.borrarRegistro(contenido.practica.id, hoyIso()); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT.llevar = async () => {
  const { contenido } = await cargarActual(); if (!contenido || !contenido.practica) return;
  const regs = await api.registros(contenido.practica.id); const reg = regs.find((g) => g.fecha === hoyIso()); if (!reg) return;
  try { await api.agregarNota('Práctica del ' + fDia(hoy0()) + ': anoté ' + reg.valor.toLowerCase() + (reg.momento ? ', en la ' + reg.momento.toLowerCase() : '') + '.', 'practica'); avisar('Guardado para la sesión.'); }
  catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};

/* =====================================================================================
   Devoluciones
   ===================================================================================== */
RUTAS.devoluciones = async () => {
  const [devs, camino] = await Promise.all([api.misDevoluciones(), api.miCamino()]);
  return '<div class="app"><header class="top slim" style="gap:6px">' + atras('camino', 'Mi camino') + '<p class="eb">De Margaret</p><h1 class="h1" style="font-size:27px">Tus devoluciones</h1></header>' +
    '<div class="body" style="padding-top:4px">' + (devs.length ? '<div class="card list">' + devs.map((d) =>
      '<a class="li li-link" href="#devolucion/' + d.id + '"><span class="avatar avatar-s">MG</span><span class="grow"><span class="small block" style="font-weight:600">Sesión ' + esc(sesionDeDev(camino, d)) + '</span>' +
      '<span class="small soft block">' + fMes(d.publicada_at) + '</span></span>' + (d.leida_at ? '' : pill('Nueva')) + ico('flecha', 'width:16px;height:16px;color:#4A4C63') + '</a>').join('') + '</div>'
      : vacio('Todavía no hay devoluciones. Margaret te escribe después de cada sesión.')) + '</div>' + tabs('camino') + '</div>';
};
TITULOS.devoluciones = 'Devoluciones';
RUTAS.devolucion = async (id) => {
  const [devs, camino] = await Promise.all([api.misDevoluciones(), api.miCamino()]);
  const d = devs.find((x) => x.id === id);
  if (!d) return RUTAS.devoluciones();
  if (!d.leida_at) api.marcarDevolucionLeida(d.id).catch(() => {});
  const bloque = (eb, txt, primero) => txt ? '<div class="' + (primero ? '' : 'line ') + 'stack" style="gap:6px' + (primero ? '' : ';padding-top:12px') + '"><p class="eb">' + eb + '</p><p class="p">' + nl2br(txt) + '</p></div>' : '';
  return '<div class="app"><header class="top slim" style="gap:10px">' + atras('devoluciones', 'Tus devoluciones') +
    '<p class="eb">Devolución · ' + fMes(d.publicada_at) + '</p><div class="row"><span class="avatar">MG</span><div><p class="h3">Margaret Galarce</p><p class="p small soft">Sesión ' + esc(sesionDeDev(camino, d)) + '</p></div></div></header>' +
    '<div class="body" style="padding-top:2px;gap:12px"><article class="card" style="gap:14px">' +
    bloque('Lo que vimos', d.lo_que_vimos, true) + bloque('Lo que me quedó', d.lo_que_me_quedo) + bloque('Para estas semanas', d.para_adelante) + '</article>' +
    (puedeEscribir() ? cajaNota('nota-dev', 'devolucion', 'Para la próxima sesión', '¿Te quedó una pregunta o algo que conversar? Anótalo aquí y lo ven en la sesión.') : '') +
    '</div>' + tabs('camino') + '</div>';
};
TITULOS.devolucion = 'Devolución';
const cajaNota = (id, origen, titulo, txt) => '<section class="card card-sage" style="gap:10px"><label class="lbl" for="' + id + '" style="margin:0">' + titulo + '</label>' +
  (txt ? '<p class="p small" style="color:#2F3618">' + txt + '</p>' : '') +
  '<textarea class="field area" id="' + id + '" style="min-height:84px" maxlength="4000" placeholder="Escribe lo que quieras traer"></textarea>' +
  '<button class="btn btn-full" data-act="nota" data-de="' + id + '" data-origen="' + origen + '">Guardar para la sesión</button></section>';
ACT.nota = async (el) => {
  const ta = document.getElementById(el.dataset.de); const v = ta ? ta.value.trim() : '';
  if (!v) { if (ta) ta.focus(); return; }
  try { await api.agregarNota(v, el.dataset.origen); avisar('Guardado. Margaret lo lee antes de la sesión.'); ta.value = ''; } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};

/* =====================================================================================
   Escribir: la bitácora (lo que la persona escribe cuando quiere) y lo que guardó para la sesión
   ===================================================================================== */
const diasBitacora = () => CONFIG.bitacoraDias || 'durante la semana';
const entradaMuro = (e, nuevas) => {
  const x = e.x;
  if (e.t === 'n') {
    return '<article class="card" style="gap:8px"><p class="small soft">' + fCorta(x.creada_at) + ' · ' + hora(x.creada_at) + ' · Para la sesión</p>' +
      '<p class="p" style="white-space:pre-wrap">' + esc(x.texto) + '</p>' +
      (x.vista_at ? '<p class="small soft">Margaret la leyó. La ven en la sesión.</p>'
        : '<div class="row between"><span class="small soft">Guardada para la sesión</span><button class="link" style="font-size:13px" data-act="quitar-nota" data-id="' + esc(x.id) + '">Quitar</button></div>') + '</article>';
  }
  let pie;
  if (x.respuesta) {
    pie = '<div class="stack" style="gap:6px;padding-top:4px"><div class="row" style="gap:8px"><span class="avatar avatar-s" aria-hidden="true">MG</span>' +
      '<span class="small grow"><strong>Margaret</strong> · ' + fCorta(x.respondida_at) + '</span>' + (nuevas.has(x.id) ? pill('Nueva') : '') + '</div>' +
      '<p class="p resp-bit">' + esc(x.respuesta) + '</p></div>' + (x.para_sesion ? pill('Y lo ven en la sesión') : '');
  } else if (x.para_sesion) pie = pill('Lo ven en la sesión');
  else if (x.vista_at) pie = '<p class="small soft">Margaret la leyó.</p>';
  else pie = '<div class="row between"><span class="small soft">Margaret todavía no la lee</span><button class="link" style="font-size:13px" data-act="quitar-bit" data-id="' + esc(x.id) + '">' + textoConfirmar('bit-' + x.id, 'Quitar', '¿Quitar? Toca otra vez') + '</button></div>';
  return '<article class="card" style="gap:8px"><p class="small soft">' + fCorta(x.creada_at) + ' · ' + hora(x.creada_at) + '</p>' +
    '<p class="p" style="white-space:pre-wrap">' + esc(x.texto) + '</p>' + pie + '</article>';
};
RUTAS.escribir = async () => {
  const [bit, notas] = await Promise.all([api.miBitacora(), api.misNotas()]);
  const u = ui(); if (!u.destino) u.destino = 'bitacora';
  const nuevas = new Set(bit.filter((b) => b.respondida_at && !b.respuesta_leida_at).map((b) => b.id));
  if (nuevas.size) api.leerRespuestasBitacora().catch(() => {});
  const muro = bit.map((x) => ({ t: 'b', f: x.creada_at, x })).concat(notas.map((x) => ({ t: 'n', f: x.creada_at, x }))).sort((a, b) => b.f.localeCompare(a.f));
  const dest = (v, txt) => '<button class="chip chip-s' + (u.destino === v ? ' chip-on' : '') + '" aria-pressed="' + (u.destino === v) + '" data-act="destino" data-v="' + v + '">' + txt + '</button>';
  const caja = puedeEscribir()
    ? '<section class="card" style="gap:12px"><label class="h3" for="bit-texto">Escribe lo que quieras</label>' +
      '<p class="p small soft" style="margin-top:-6px">Un pensamiento, una duda, algo que notaste. Queda con fecha.</p>' +
      '<textarea class="field area" id="bit-texto" style="min-height:110px" maxlength="4000" placeholder="Lo que quieras contarle"></textarea>' +
      '<p class="small" id="g-dest" style="font-weight:600">¿Cómo prefieres verlo?</p><div class="chips" role="group" aria-labelledby="g-dest">' +
      dest('bitacora', 'Que me responda por escrito') + dest('sesion', 'Lo vemos en la sesión') + '</div>' +
      '<button class="btn btn-full" data-act="guardar-bit">Guardar</button></section>'
    : aviso();
  return '<div class="app"><header class="top" style="padding-bottom:12px"><p class="eb">Escribirle a Margaret</p><h1 class="h1" style="font-size:28px">Tu bitácora</h1>' +
    '<p class="p small soft">Solo la ven tú y Margaret.</p></header>' +
    '<div class="body" style="padding-top:6px;gap:12px">' +
    '<section class="card card-dark" style="gap:10px"><div class="row" style="align-items:flex-start">' + ico('reloj', 'color:#B4BE92') +
    '<p class="p small">Margaret lee tu bitácora y responde <strong>' + esc(diasBitacora()) + '</strong>: por escrito, o te dice que lo ven en la sesión.</p></div>' +
    '<div class="row" style="align-items:flex-start">' + ico('alerta', 'color:#B4BE92') + '<p class="p small">No es un canal de urgencias. Si estás en crisis, llama al <strong>*4141</strong> o al <strong>131</strong>.</p></div>' +
    '<div class="row" style="align-items:flex-start">' + ico('msg', 'color:#B4BE92') + '<p class="p small">Para cambiar una hora o avisar que llegas tarde: <a href="' + waLink() + '" target="_blank" rel="noopener" style="color:#EFE6D6">WhatsApp</a>.</p></div></section>' +
    caja +
    '<p class="eb" style="margin-top:8px">Lo que has escrito</p>' +
    (muro.length ? muro.slice(0, 40).map((e) => entradaMuro(e, nuevas)).join('') : vacio('Todavía no escribes nada. Lo que escribas aparece aquí, con la fecha.')) +
    '</div>' + tabs('escribir') + '</div>';
};
TITULOS.escribir = 'Tu bitácora';
ACT.destino = async (el) => {
  ui().destino = el.dataset.v;
  el.parentNode.querySelectorAll('.chip').forEach((c) => { const on = c === el; c.classList.toggle('chip-on', on); c.setAttribute('aria-pressed', String(on)); });
};
ACT['guardar-bit'] = async () => {
  const ta = document.getElementById('bit-texto'); const v = ta ? ta.value.trim() : '';
  if (!v) { if (ta) ta.focus(); return; }
  try {
    if (ui().destino === 'sesion') { await api.agregarNota(v, 'escribir'); avisar('Guardado para la sesión.'); }
    else { await api.escribirBitacora(v); avisar('Guardado en tu bitácora.'); }
  } catch (e) { avisar(mensajeError(e), 'error'); return; }
  await app.render(false);
};
ACT['quitar-nota'] = async (el) => { try { await api.quitarNota(el.dataset.id); } catch (e) { avisar(mensajeError(e), 'error'); } await app.render(false); };
ACT['quitar-bit'] = async (el) => {
  if (!confirmar('bit-' + el.dataset.id)) return;
  try { await api.quitarBitacora(el.dataset.id); avisar('Quitada.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};

/* =====================================================================================
   Cuenta (las dos caras)
   ===================================================================================== */
export async function vCuenta(tabsHTML) {
  const p = estado.yo;
  let prueba = '';
  if (esPrueba) {
    const lista = [['margaret', 'Margaret (Panel)'], ['julian', 'Julián'], ['sofia', 'Sofía'], ['ignacio', 'Ignacio'], ['diego', 'Diego (cuenta nueva)']];
    prueba = '<p class="eb" style="margin-top:6px">Modo de prueba</p><section class="card" style="gap:10px"><p class="p small soft">Entra como otra persona para ver la app desde su lado. Todo es de ejemplo.</p>' +
      '<div class="row wrap" style="gap:8px">' + lista.filter((c) => c[0] + '@ejemplo.test' !== p.correo).map((c) => '<button class="btn btn-line btn-s" data-act="entrar-como" data-correo="' + c[0] + '@ejemplo.test">' + c[1] + '</button>').join('') + '</div>' +
      '<button class="link" data-act="reiniciar-prueba">' + textoConfirmar('reiniciar', 'Reiniciar la prueba (vuelve a los datos de ejemplo)', 'Toca otra vez para borrar lo que hiciste en la prueba') + '</button></section>';
  }
  return '<div class="app"><header class="top" style="padding-bottom:12px"><p class="eb">Tu cuenta</p><h1 class="h1" style="font-size:28px">' + esc(p.nombre) + '</h1>' +
    '<p class="p soft small">' + esc(p.correo) + '</p></header><div class="body" style="padding-top:6px;gap:12px">' +
    '<section class="card list">' +
    '<div class="li"><span class="small soft" style="width:110px">Desde</span><span class="grow small">' + fMes(p.inicio) + '</span></div>' +
    (p.termino ? '<div class="li"><span class="small soft" style="width:110px">Acceso hasta</span><span class="grow small">' + fMes(p.termino) + '</span></div>' : '') +
    '<div class="li"><span class="small soft" style="width:110px">Cómo entras</span><span class="grow small">Con un código que llega a tu correo</span></div></section>' +
    '<details class="card"><summary>Cómo se cuidan tus datos</summary><p class="p small">Lo que escribes lo lee solo Margaret. Se guarda en un servidor protegido y cada persona ve solo lo suyo. Puedes pedirle a Margaret una copia de todo lo tuyo, o que se borre.</p></details>' +
    instalar(false) +
    '<button class="btn btn-line btn-full" data-act="salir">' + ico('salir') + 'Salir</button>' + prueba +
    '</div>' + tabsHTML + '</div>';
}
RUTAS.cuenta = async () => vCuenta(tabs(''));
TITULOS.cuenta = 'Tu cuenta';
ACT['reiniciar-prueba'] = async () => {
  if (!confirmar('reiniciar')) return;
  api.reiniciarPrueba(); estado.yo = null; estado.ui = {}; app.ir('entrar', true);
};
ACT.instalar = async () => {
  if (!inst.prompt) return;
  const p = inst.prompt; inst.prompt = null;
  p.prompt(); p.userChoice.finally(() => app.render(false));
};

export const RUTAS_MENTORADO = ['inicio', 'camino', 'sesion', 'video', 'tarea', 'practica', 'devoluciones', 'devolucion', 'escribir', 'cuenta'];
