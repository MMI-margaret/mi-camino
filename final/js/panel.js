/* Mi camino · el Panel de Margaret: Hoy, Personas (y el camino de cada una), Programa y Ajustes. */
import { api, CONFIG, estado, RUTAS, TITULOS, ACT, FORM, app, avisar, mensajeError, barra, actualDe, enVentana, primerNombre, esPrueba, confirmar, textoConfirmar } from './comun.js';
import { esc, ico, n2, cap, iniciales, hoy0, mas, isoDia, hoyIso, fLarga, fCorta, fDia, fMes, hora, cuando, diasDesde, aLocalInput, deLocalInput, atras, ok, pill, vacio, fila, nl2br } from './util.js';
import * as TA from './tareas.js';
import { vCuenta } from './mentorado.js';

const TABS = [['hoy', 'casa', 'Hoy'], ['personas', 'personas', 'Personas'], ['programa', 'libro', 'Programa'], ['ajustes', 'persona', 'Tu cuenta']];
const tabs = (on) => barra(TABS, on);
const ui = () => estado.ui;
const porOrden = (a, b) => (a.orden - b.orden) || String(a.id).localeCompare(String(b.id));
const URL_APP = () => location.origin + location.pathname;

/* =====================================================================================
   Lectura de todo lo que hay (con unas 10 personas, cabe entero en memoria)
   ===================================================================================== */
async function datos() {
  const db = await api.panel.todo();
  const idx = (lista) => { const m = {}; lista.forEach((x) => { m[x.id] = x; }); return m; };
  const P = idx(db.personas), S = idx(db.sesiones), T = idx(db.tareas), V = idx(db.videos);
  const de = (tabla, pid) => db[tabla].filter((x) => x.persona_id === pid);
  const sesionesPub = db.sesiones.slice().sort(porOrden);
  /** Lo que se sabe de una persona. */
  const persona = (pid) => {
    const p = P[pid]; if (!p) return null;
    const aps = de('aperturas', pid);
    const actual = actualDe(aps);
    const abiertas = new Set(aps.map((a) => a.sesion_id));
    const siguiente = sesionesPub.find((s) => s.publicada && !abiertas.has(s.id)) || null;
    const ultima = [].concat(de('vistos', pid).map((x) => x.visto_at), de('respuestas', pid).map((x) => x.actualizada_at),
      de('registros', pid).map((x) => x.fecha + 'T12:00:00'), de('notas', pid).map((x) => x.creada_at), de('bitacora', pid).map((x) => x.creada_at)).sort().pop() || null;
    return { p, aps, actual, siguiente, ultima, abiertas };
  };
  return { db, P, S, T, V, de, persona, sesionesPub };
}
const nombreSesion = (s) => s ? s.orden + ' · ' + s.titulo : 'Sesión borrada';
const mentorados = (D) => D.db.personas.filter((p) => p.rol === 'mentorado');

/* =====================================================================================
   Hoy
   ===================================================================================== */
RUTAS.hoy = async () => {
  const D = await datos(), db = D.db, pend = [];
  const tarjeta = (persona, cuandoTxt, que, accion, resaltar) => '<section class="card' + (resaltar ? ' card-sage' : '') + '" style="gap:8px"><div class="row between">' +
    '<a class="h3 link-plano" href="#persona/' + persona.id + '">' + esc(persona.nombre) + '</a><span class="small soft">' + esc(cuandoTxt) + '</span></div>' +
    '<p class="p small">' + que + '</p><div class="row wrap" style="gap:8px">' + accion + '</div></section>';
  const activos = mentorados(D).filter((p) => p.estado === 'activa');
  // 1. Tareas por leer
  db.respuestas.filter((r) => r.enviada_at && !r.leida_at && D.P[r.persona_id]).sort((a, b) => a.enviada_at.localeCompare(b.enviada_at)).forEach((r) => {
    const t = D.T[r.tarea_id];
    pend.push(tarjeta(D.P[r.persona_id], 'llegó ' + cuando(r.enviada_at), 'Tarea nueva: <strong>' + esc(t ? t.titulo : 'tarea') + '</strong>.',
      '<a class="btn btn-s" href="#leer/' + r.id + '">Leer la tarea</a>', true));
  });
  // 1b. Bitácora por responder (una sola tarjeta: la bandeja)
  const porResponder = bitacoraPendiente(db, D.P);
  if (porResponder.length) {
    const vieja = porResponder[0], nombres = [...new Set(porResponder.map((b) => primerNombre(D.P[b.persona_id].nombre)))];
    pend.push('<section class="card card-sage" style="gap:8px"><div class="row between"><span class="h3">Bitácora</span><span class="small soft">la más antigua, ' + esc(cuando(vieja.creada_at)) + '</span></div>' +
      '<p class="p small">' + (porResponder.length === 1 ? '1 entrada por responder' : porResponder.length + ' entradas por responder') + ': ' + esc(nombres.join(', ')) + '.</p>' +
      '<div class="row wrap" style="gap:8px"><a class="btn btn-s" href="#bitacora">Abrir la bandeja</a></div></section>');
  }
  // 2. Sesiones que ya pasaron y no están marcadas como hechas
  db.aperturas.filter((a) => !a.trabajada_at && a.fecha_sesion && new Date(a.fecha_sesion).getTime() + 2 * 3600e3 < Date.now() && D.P[a.persona_id]).forEach((a) => {
    pend.push(tarjeta(D.P[a.persona_id], 'sesión ' + cuando(a.fecha_sesion), '¿Ya fue la sesión ' + esc(nombreSesion(D.S[a.sesion_id])) + '?',
      '<button class="btn btn-s" data-act="trabajada" data-id="' + a.id + '">Sí, marcarla como hecha</button><a class="btn btn-line btn-s" href="#persona/' + a.persona_id + '">Cambiar la fecha</a>'));
  });
  // 3. Devoluciones por escribir o por publicar
  db.aperturas.filter((a) => a.trabajada_at && diasDesde(a.trabajada_at) <= 45 && D.P[a.persona_id]).forEach((a) => {
    const dv = db.devoluciones.filter((d) => d.apertura_id === a.id);
    if (dv.some((d) => d.publicada_at)) return;
    pend.push(tarjeta(D.P[a.persona_id], 'sesión ' + cuando(a.trabajada_at), (dv.length ? 'Tienes un borrador de la devolución de la sesión ' : 'Falta la devolución de la sesión ') + esc(nombreSesion(D.S[a.sesion_id])) + '.',
      '<a class="btn btn-s" href="#devolucion-editar/' + a.id + '">' + (dv.length ? 'Terminar la devolución' : 'Escribir la devolución') + '</a>'));
  });
  // 4. Personas sin sesión abierta
  activos.forEach((p) => {
    const x = D.persona(p.id);
    if (x.actual || !x.siguiente) return;
    const ult = x.aps.filter((a) => a.trabajada_at).sort((a, b) => b.trabajada_at.localeCompare(a.trabajada_at))[0];
    pend.push(tarjeta(p, ult ? 'trabajó la ' + (D.S[ult.sesion_id] || {}).orden + ' ' + cuando(ult.trabajada_at) : 'cuenta nueva',
      (ult ? 'Abrirle la próxima sesión.' : 'Abrirle su primera sesión.') + ' Sugerida: <strong>' + esc(nombreSesion(x.siguiente)) + '</strong>.',
      '<button class="btn btn-s" data-act="abrir" data-p="' + p.id + '" data-s="' + x.siguiente.id + '">Abrir la ' + x.siguiente.orden + '</button><a class="btn btn-line btn-s" href="#persona/' + p.id + '">Elegir otra</a>'));
  });
  // 5. Sesión abierta sin fecha
  activos.forEach((p) => {
    const x = D.persona(p.id);
    if (x.actual && !x.actual.fecha_sesion) pend.push(tarjeta(p, 'abierta ' + cuando(x.actual.abierta_at), 'La sesión ' + esc(nombreSesion(D.S[x.actual.sesion_id])) + ' no tiene fecha.',
      '<a class="btn btn-line btn-s" href="#persona/' + p.id + '">Poner la fecha</a>'));
  });
  // 6. Lo que dejaron para la sesión
  activos.forEach((p) => {
    const n = db.notas.filter((x) => x.persona_id === p.id && !x.vista_at);
    if (n.length) pend.push(tarjeta(p, cuando(n.map((x) => x.creada_at).sort().pop()), (n.length === 1 ? 'Dejó 1 cosa' : 'Dejó ' + n.length + ' cosas') + ' para ver en la sesión.',
      '<a class="btn btn-line btn-s" href="#persona/' + p.id + '#para-la-sesion">Ver lo que dejó</a>'));
  });
  const fin = Date.now() + 7 * 864e5;
  const agenda = db.aperturas.filter((a) => !a.trabajada_at && a.fecha_sesion && D.P[a.persona_id] && new Date(a.fecha_sesion).getTime() > Date.now() - 2 * 3600e3 && new Date(a.fecha_sesion).getTime() < fin)
    .sort((a, b) => a.fecha_sesion.localeCompare(b.fecha_sesion));
  const conOjo = activos.map((p) => D.persona(p.id)).filter((x) => x.actual && diasDesde(x.actual.abierta_at) > 10 && (!x.ultima || diasDesde(x.ultima) > 10));
  const sinEntrar = activos.filter((p) => !p.ultimo_acceso_at);
  return '<div class="app"><header class="top dark" style="gap:10px"><p class="eb">Panel · ' + fLarga(hoy0()) + '</p><h1 class="h1">Hoy te toca</h1>' +
    '<div class="row wrap" style="gap:8px"><span class="pill pill-dark">' + (pend.length ? pend.length + (pend.length === 1 ? ' pendiente' : ' pendientes') : 'Todo al día') + '</span>' +
    '<span class="pill pill-dark">' + (agenda.length === 1 ? '1 sesión' : agenda.length + ' sesiones') + ' en 7 días</span></div></header>' +
    '<div class="body" style="gap:12px">' + (pend.length ? pend.join('') : '<section class="card"><p class="p">No hay nada pendiente. Buen momento para mirar el Programa.</p></section>') +
    '<p class="eb" style="margin-top:6px">Próximos 7 días</p>' + (agenda.length ? '<section class="card list">' + agenda.map((a) => {
      const p = D.P[a.persona_id], tareas = db.tareas.filter((t) => t.sesion_id === a.sesion_id), env = tareas.filter((t) => db.respuestas.some((r) => r.persona_id === p.id && r.tarea_id === t.id && r.enviada_at)).length;
      return fila('persona/' + p.id, '<span class="small soft" style="width:86px">' + cap(fDia(a.fecha_sesion)) + '<br>' + hora(a.fecha_sesion) + '</span>', esc(p.nombre), 'Sesión ' + esc(nombreSesion(D.S[a.sesion_id])),
        tareas.length ? '<span class="small soft">tareas ' + env + '/' + tareas.length + '</span>' : '');
    }).join('') + '</section>' : vacio('No hay sesiones con fecha en los próximos 7 días.')) +
    (conOjo.length ? '<p class="eb" style="margin-top:6px">Con ojo</p>' + conOjo.map((x) => '<a class="card" href="#persona/' + x.p.id + '" style="gap:4px"><p class="h3">' + esc(x.p.nombre) + '</p>' +
      '<p class="p small soft">' + (x.ultima ? diasDesde(x.ultima) + ' días sin movimiento' : 'Sin movimiento') + '. Tiene la sesión ' + esc(nombreSesion(D.S[x.actual.sesion_id])) + ' abierta desde el ' + fCorta(x.actual.abierta_at) + '.</p></a>').join('') : '') +
    (sinEntrar.length ? '<p class="eb" style="margin-top:6px">Todavía no entran</p><section class="card list">' + sinEntrar.map((p) =>
      fila('persona/' + p.id, '<span class="avatar avatar-s">' + esc(iniciales(p.nombre)) + '</span>', esc(p.nombre), 'Cuenta creada ' + cuando(p.creada_at))).join('') + '</section>' : '') +
    '</div>' + tabs('hoy') + '</div>';
};
TITULOS.hoy = 'Hoy te toca';

ACT.abrir = async (el) => {
  try { await api.panel.abrirSesion(el.dataset.p, el.dataset.s); avisar('Sesión abierta. Ya la ve.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT.trabajada = async (el) => {
  try { await api.panel.cambiarApertura(el.dataset.id, { trabajada_at: new Date().toISOString() }); avisar('Sesión marcada como hecha.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};

/* =====================================================================================
   Personas
   ===================================================================================== */
const FILTROS = [['activa', 'Activas'], ['pausada', 'Pausadas'], ['cerrada', 'Cerradas'], ['todas', 'Todas']];
RUTAS.personas = async () => {
  const D = await datos(), f = ui().filtro || 'activa';
  const lista = D.db.personas.filter((p) => f === 'todas' || p.estado === f).sort((a, b) => (a.rol === 'profesional') - (b.rol === 'profesional') || a.nombre.localeCompare(b.nombre));
  return '<div class="app"><header class="top" style="padding-bottom:12px"><div class="row between"><p class="eb">Personas</p>' +
    '<a class="btn btn-s" href="#persona-nueva">' + ico('mas') + 'Nueva persona</a></div><h1 class="h1" style="font-size:28px">Quienes están en Mi camino</h1>' +
    '<div class="chips" role="group" aria-label="Filtrar">' + FILTROS.map((x) => '<button class="chip chip-s' + (f === x[0] ? ' chip-on' : '') + '" aria-pressed="' + (f === x[0]) + '" data-act="filtro" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></header>' +
    '<div class="body" style="padding-top:4px">' + (lista.length ? '<section class="card list">' + lista.map((p) => {
      const x = D.persona(p.id);
      const sub = p.rol === 'profesional' ? 'Profesional' : !p.ultimo_acceso_at ? 'Todavía no entra' :
        (x.actual ? 'Sesión ' + esc(nombreSesion(D.S[x.actual.sesion_id])) + ' abierta' : 'Sin sesión abierta') + (x.ultima ? ' · movimiento ' + cuando(x.ultima) : '');
      return fila('persona/' + p.id, '<span class="avatar avatar-s">' + esc(iniciales(p.nombre)) + '</span>', esc(p.nombre), sub, p.estado !== 'activa' ? pill(cap(p.estado), 'pill-arena') : '');
    }).join('') + '</section>' : vacio('No hay personas en esta lista.')) + '</div>' + tabs('personas') + '</div>';
};
TITULOS.personas = 'Personas';
ACT.filtro = async (el) => { ui().filtro = el.dataset.v; await app.render(false); };

/* ---------- Una persona ---------- */
RUTAS.persona = async (pid) => {
  const D = await datos(), x = D.persona(pid);
  if (!x) return '<div class="app"><header class="top slim">' + atras('personas', 'Personas') + '<h1 class="h1">Esta persona ya no existe</h1></header></div>';
  const p = x.p, db = D.db, yo = p.id === estado.yo.id;
  const apPor = {}; x.aps.forEach((a) => { apPor[a.sesion_id] = a; });
  const vistosDe = new Set(D.de('vistos', pid).map((v) => v.video_id));
  const respDe = {}; D.de('respuestas', pid).forEach((r) => { respDe[r.tarea_id] = r; });
  const regs = D.de('registros', pid);
  const notas = D.de('notas', pid).sort((a, b) => b.creada_at.localeCompare(a.creada_at));
  const notasNuevas = notas.filter((n) => !n.vista_at);

  /* Ahora: la sesión abierta. */
  let ahora = '';
  if (p.rol === 'mentorado') {
    if (x.actual) {
      const a = x.actual, s = D.S[a.sesion_id];
      const vids = db.videos.filter((v) => v.sesion_id === s.id).sort(porOrden);
      const tareas = db.tareas.filter((t) => t.sesion_id === s.id).sort(porOrden);
      const pr = db.practicas.find((q) => q.sesion_id === s.id);
      const diasPr = pr ? regs.filter((g) => g.practica_id === pr.id && diasDesde(g.fecha) <= 6).length : 0;
      ahora = '<p class="eb" style="margin-top:4px">Ahora</p><section class="card" style="gap:12px"><div><p class="p small soft">Abierta el ' + fDia(a.abierta_at) + '</p><h2 class="h2">Sesión ' + esc(nombreSesion(s)) + '</h2></div>' +
        '<div class="card list" style="background:#E1D6BF">' +
        (vids.length ? '<div class="li"><span class="small soft" style="width:74px">Videos</span><span class="grow small">' + vids.filter((v) => vistosDe.has(v.id)).length + ' de ' + vids.length + ' vistos</span></div>' : '') +
        tareas.map((t) => { const r = respDe[t.id];
          const est = !r ? 'sin empezar' : r.enviada_at ? (r.leida_at ? 'enviada · leída' : 'enviada ' + cuando(r.enviada_at)) : 'la está haciendo';
          return '<div class="li"><span class="small soft" style="width:74px">Tarea</span><span class="grow small">' + esc(t.titulo) + ' · ' + est + '</span>' +
            (r && r.enviada_at ? '<a class="btn btn-line btn-xs" href="#leer/' + r.id + '">' + (r.leida_at ? 'Releer' : 'Leer') + '</a>' : '') + '</div>'; }).join('') +
        (pr ? '<div class="li"><span class="small soft" style="width:74px">Práctica</span><span class="grow small">' + esc(pr.nombre) + ' · ' + diasPr + ' de 7 días</span></div>' : '') + '</div>' +
        '<form data-form="fecha-sesion" class="stack" style="gap:10px"><input type="hidden" name="id" value="' + a.id + '">' +
        '<div><label class="lbl" for="fs">Fecha y hora de la sesión</label><input class="field" id="fs" name="fecha" type="datetime-local" value="' + aLocalInput(a.fecha_sesion) + '"></div>' +
        '<div><label class="lbl" for="en">Enlace de Meet</label><input class="field" id="en" name="enlace" type="url" inputmode="url" placeholder="https://meet.google.com/…" value="' + esc(a.enlace || '') + '"></div>' +
        '<button class="btn btn-line" type="submit">Guardar fecha y enlace</button></form>' +
        '<div class="row wrap" style="gap:8px"><button class="btn btn-s" data-act="trabajada" data-id="' + a.id + '">Marcar la sesión como hecha</button>' +
        '<button class="btn btn-line btn-s" data-act="cerrar-apertura" data-id="' + a.id + '">' + textoConfirmar('ap' + a.id, 'Cerrarle esta sesión', 'Toca otra vez: deja de verla') + '</button></div></section>';
    } else if (p.estado === 'activa') {
      const opciones = D.sesionesPub.filter((s) => !x.abiertas.has(s.id));
      ahora = '<p class="eb" style="margin-top:4px">Ahora</p><section class="card" style="gap:10px"><p class="p">' + (x.aps.length ? 'No tiene una sesión abierta.' : 'Todavía no tiene sesiones abiertas.') + '</p>' +
        (opciones.length ? '<form data-form="abrir" class="row wrap" style="gap:8px"><input type="hidden" name="p" value="' + p.id + '"><label class="sr" for="sel-s">Sesión</label>' +
          '<select class="field grow" id="sel-s" name="s" style="flex:1 1 200px">' + opciones.map((s) => '<option value="' + s.id + '"' + (x.siguiente && s.id === x.siguiente.id ? ' selected' : '') + '>' + esc(nombreSesion(s)) + (s.publicada ? '' : ' (borrador)') + '</option>').join('') + '</select>' +
          '<button class="btn" type="submit">Abrir</button></form>' : '<p class="p small soft">Ya tiene abiertas todas las sesiones del programa.</p>') + '</section>';
    }
  }

  /* Para la sesión */
  const paraSesion = p.rol === 'mentorado' ? '<p class="eb" id="para-la-sesion" style="margin-top:4px">Lo que dejó para la sesión</p>' + (notas.length ? '<section class="card" style="gap:10px">' +
    notas.slice(0, 12).map((n) => '<div class="qa"><p class="a p"' + (n.vista_at ? '' : ' style="background:#D3D3B0"') + '>' + esc(n.texto) + '</p><p class="small soft p">' + fCorta(n.creada_at) + (n.vista_at ? ' · vista' : ' · nueva') + '</p></div>').join('') +
    (notasNuevas.length ? '<button class="btn btn-line btn-s" style="align-self:flex-start" data-act="notas-vistas" data-p="' + p.id + '">Marcar como vistas</button>' : '') + '</section>' : vacio('No ha dejado nada.')) : '';

  /* Su bitácora */
  const bits = D.de('bitacora', pid).sort((a, b) => b.creada_at.localeCompare(a.creada_at));
  const suBitacora = p.rol === 'mentorado' ? '<p class="eb" id="su-bitacora" style="margin-top:4px">Su bitácora</p>' + (bits.length ? '<section class="card list">' +
    bits.slice(0, 6).map((b) => fila('bitacora-responder/' + b.id, '<span class="small soft" style="width:54px">' + esc(fCorta(b.creada_at)) + '</span>',
      esc(recorte(b.texto, 70)), estadoBit(b).txt, estadoBit(b).pendiente ? pill('Por responder') : '')).join('') + '</section>' : vacio('Todavía no escribe en su bitácora.')) : '';

  /* Su camino completo */
  const camino = p.rol === 'mentorado' ? '<p class="eb" style="margin-top:4px">Su camino</p><section class="card list">' + D.sesionesPub.map((s) => {
    const a = apPor[s.id];
    if (!a) return '<div class="li"><span class="dot dot-off" style="width:26px;height:26px"></span><span class="grow small soft">' + esc(nombreSesion(s)) + '</span>' +
      (p.estado === 'activa' && !x.actual ? '<button class="btn btn-line btn-xs" data-act="abrir" data-p="' + p.id + '" data-s="' + s.id + '">Abrir</button>' : '<span class="small soft">por abrir</span>') + '</div>';
    if (!a.trabajada_at) return '<div class="li"><span class="dot dot-now" style="width:26px;height:26px">' + ico('lapiz', 'width:14px;height:14px') + '</span><span class="grow small"><strong>' + esc(nombreSesion(s)) + '</strong><span class="block soft">abierta el ' + fCorta(a.abierta_at) + '</span></span></div>';
    const dv = db.devoluciones.filter((d) => d.apertura_id === a.id)[0];
    const devTxt = !dv ? 'falta la devolución' : !dv.publicada_at ? 'devolución en borrador' : dv.leida_at ? 'devolución leída' : 'devolución sin leer';
    return '<div class="li"><span class="dot dot-ok" style="width:26px;height:26px">' + ico('check', 'width:14px;height:14px') + '</span><span class="grow small">' + esc(nombreSesion(s)) +
      '<span class="block soft">hecha el ' + fCorta(a.trabajada_at) + ' · ' + devTxt + '</span></span><a class="btn btn-line btn-xs" href="#devolucion-editar/' + a.id + '">' + (dv ? 'Devolución' : 'Escribir') + '</a></div>';
  }).join('') + '</section>' : '';

  /* Cuenta */
  const est = p.estado;
  const cuenta = '<p class="eb" style="margin-top:4px">Cuenta</p><section class="card list">' +
    '<div class="li"><span class="small soft" style="width:96px">Correo</span><span class="grow small">' + esc(p.correo) + '</span></div>' +
    (p.telefono ? '<div class="li"><span class="small soft" style="width:96px">Teléfono</span><span class="grow small">' + esc(p.telefono) + '</span></div>' : '') +
    '<div class="li"><span class="small soft" style="width:96px">Vigencia</span><span class="grow small">' + fCorta(p.inicio) + ' → ' + (p.termino ? fCorta(p.termino) : 'sin término') + '</span></div>' +
    '<div class="li"><span class="small soft" style="width:96px">Último acceso</span><span class="grow small">' + (p.ultimo_acceso_at ? cap(cuando(p.ultimo_acceso_at)) : 'Todavía no entra') + '</span></div>' +
    '<div class="li"><span class="small soft" style="width:96px">Datos</span><span class="grow small">' + (p.consentimiento_at ? 'Aceptó el ' + fCorta(p.consentimiento_at) : 'Falta que acepte al entrar') + '</span></div></section>' +
    '<div class="row wrap" style="gap:8px"><a class="btn btn-line btn-s" href="#persona-editar/' + p.id + '">' + ico('lapiz') + 'Editar datos</a>' +
    (yo ? '' : '<button class="btn btn-line btn-s" data-act="invitar" data-p="' + p.id + '">' + ico('enlace') + 'Invitación</button>' +
      '<button class="btn btn-line btn-s" data-act="enviar-acceso" data-p="' + p.id + '">' + ico('llave') + 'Enviar código</button>') +
    '<button class="btn btn-line btn-s" data-act="exportar" data-p="' + p.id + '">' + ico('descarga') + 'Descargar sus datos</button></div>' +
    (ui().invitacion === p.id ? cajaInvitacion(p) : '') +
    (yo ? '' : '<div class="row wrap" style="gap:8px">' +
      (est === 'activa' ? '<button class="btn btn-line btn-s" data-act="estado" data-p="' + p.id + '" data-v="pausada">' + ico('pausa') + 'Pausar</button>' :
        '<button class="btn btn-line btn-s" data-act="estado" data-p="' + p.id + '" data-v="activa">' + ico('play') + 'Reactivar</button>') +
      (est !== 'cerrada' ? '<button class="btn btn-line btn-s" data-act="estado" data-p="' + p.id + '" data-v="cerrada">' + textoConfirmar('cerrar' + p.id, 'Cerrar la cuenta', 'Toca otra vez para cerrarla') + '</button>' : '') +
      '<button class="btn btn-peligro btn-s" data-act="borrar-persona" data-p="' + p.id + '">' + ico('basura') + textoConfirmar('borrar' + p.id, 'Borrar todo', 'Toca otra vez: se borra todo y no se recupera') + '</button></div>' +
      '<p class="p small soft">Pausar: deja de ver el programa hasta que la reactives. Cerrar: termina su proceso. Borrar: elimina sus tareas, práctica, devoluciones y notas. Descarga sus datos antes de borrar.</p>');

  return '<div class="app"><header class="top slim" style="gap:8px">' + atras('personas', 'Personas') +
    '<div class="row"><span class="avatar">' + esc(iniciales(p.nombre)) + '</span><div class="grow"><h1 class="h1" style="font-size:26px">' + esc(p.nombre) + '</h1>' +
    '<p class="p small soft">' + (p.rol === 'profesional' ? 'Profesional' : 'Mentoría') + ' · desde el ' + fCorta(p.inicio) + '</p></div>' + (est !== 'activa' ? pill(cap(est), 'pill-arena') : '') + '</div></header>' +
    '<div class="body" style="padding-top:4px;gap:12px">' + ahora + suBitacora + paraSesion + camino + cuenta + '</div>' + tabs('personas') + '</div>';
};
TITULOS.persona = 'Persona';

const textoInvitacion = (p) => 'Hola ' + primerNombre(p.nombre) + ': ya tienes acceso a Mi camino, la app de tu mentoría. Entra en ' + URL_APP() +
  ' con este correo: ' + p.correo + '. Te llegará un código de 6 números para entrar. Desde el teléfono puedes instalarla como una app.';
const cajaInvitacion = (p) => '<section class="card card-sage" style="gap:10px"><p class="eb">Invitación para enviarle tú</p>' +
  '<p class="p small" style="white-space:pre-wrap">' + esc(textoInvitacion(p)) + '</p><div class="row wrap" style="gap:8px">' +
  '<button class="btn btn-s" data-act="copiar-invitacion" data-p="' + p.id + '">Copiar</button>' +
  '<a class="btn btn-line btn-s" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(p.telefono || '').replace(/\D/g, '')) + '?text=' + encodeURIComponent(textoInvitacion(p)) + '">Abrir en WhatsApp</a></div></section>';

FORM['fecha-sesion'] = async (d) => {
  if (d.enlace && !/^https:\/\//.test(d.enlace)) { avisar('El enlace tiene que empezar con https://', 'error'); return; }
  try { await api.panel.cambiarApertura(d.id, { fecha_sesion: deLocalInput(d.fecha), enlace: d.enlace || null }); avisar('Guardado. Ya lo ve en su Inicio.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
FORM.abrir = async (d) => { await ACT.abrir({ dataset: { p: d.p, s: d.s } }); };
ACT['cerrar-apertura'] = async (el) => {
  if (!confirmar('ap' + el.dataset.id)) return;
  try { await api.panel.quitarApertura(el.dataset.id); avisar('Sesión cerrada para esta persona.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT['notas-vistas'] = async (el) => { try { await api.panel.marcarNotasVistas(el.dataset.p); } catch (e) { avisar(mensajeError(e), 'error'); } await app.render(false); };
ACT.invitar = async (el) => { ui().invitacion = ui().invitacion === el.dataset.p ? null : el.dataset.p; await app.render(false); };
ACT['copiar-invitacion'] = async (el) => {
  const D = await datos(), p = D.P[el.dataset.p];
  try { await navigator.clipboard.writeText(textoInvitacion(p)); avisar('Invitación copiada.'); } catch (e) { avisar('No se pudo copiar: selecciónala y cópiala a mano.', 'error'); }
};
ACT['enviar-acceso'] = async (el) => {
  const D = await datos(), p = D.P[el.dataset.p];
  try { const r = await api.panel.enviarAcceso(p.correo); avisar(r && r.prueba ? 'En la prueba no se envían correos. El código es ' + r.prueba + '.' : 'Le enviamos un código a ' + p.correo + '.'); }
  catch (e) { avisar(mensajeError(e), 'error'); }
};
ACT.estado = async (el) => {
  const v = el.dataset.v;
  if (v === 'cerrada' && !confirmar('cerrar' + el.dataset.p)) return;
  try { await api.panel.cambiarPersona(el.dataset.p, { estado: v }); avisar(v === 'activa' ? 'Cuenta reactivada.' : v === 'pausada' ? 'Cuenta pausada.' : 'Cuenta cerrada.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT['borrar-persona'] = async (el) => {
  if (!confirmar('borrar' + el.dataset.p)) return;
  try { await api.panel.borrarPersona(el.dataset.p); avisar('Se borró la persona y todo lo suyo.'); app.ir('personas', true); } catch (e) { avisar(mensajeError(e), 'error'); }
};
ACT.exportar = async (el) => {
  try {
    const x = await api.panel.exportar(el.dataset.p);
    const blob = new Blob([JSON.stringify(x, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'mi-camino_' + String(x.persona.nombre).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-') + '_' + hoyIso() + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    avisar('Descargado.');
  } catch (e) { avisar(mensajeError(e), 'error'); }
};

/* ---------- Crear y editar una persona ---------- */
function formPersona(p) {
  const nueva = !p; p = p || { nombre: '', correo: '', telefono: '', inicio: hoyIso(), termino: isoDia(mas(180)), rol: 'mentorado' };
  const yo = !nueva && p.id === estado.yo.id;
  return '<div class="app"><header class="top slim" style="gap:8px">' + atras(nueva ? 'personas' : 'persona/' + p.id, nueva ? 'Personas' : p.nombre) +
    '<h1 class="h1" style="font-size:27px">' + (nueva ? 'Nueva persona' : 'Editar datos') + '</h1>' +
    (nueva ? '<p class="p small soft">Solo pueden entrar los correos que crees aquí. Después le envías la invitación.</p>' : '') + '</header>' +
    '<div class="body" style="padding-top:4px"><form data-form="persona" class="stack" style="gap:14px" novalidate>' + (nueva ? '' : '<input type="hidden" name="id" value="' + p.id + '">') +
    '<div><label class="lbl" for="f-nombre">Nombre</label><input class="field" id="f-nombre" name="nombre" required value="' + esc(p.nombre) + '" placeholder="Como quieres verlo en el Panel"></div>' +
    '<div><label class="lbl" for="f-correo">Correo</label><input class="field" id="f-correo" name="correo" type="email" inputmode="email" required value="' + esc(p.correo) + '"' + (yo ? ' readonly' : '') + '>' +
    '<p class="hint">Es el correo con el que va a entrar.</p></div>' +
    '<div><label class="lbl" for="f-tel">Teléfono (opcional)</label><input class="field" id="f-tel" name="telefono" type="tel" inputmode="tel" value="' + esc(p.telefono || '') + '" placeholder="Para abrir WhatsApp con la invitación"></div>' +
    '<div class="grid2"><div><label class="lbl" for="f-ini">Desde</label><input class="field" id="f-ini" name="inicio" type="date" value="' + esc(p.inicio || '') + '"></div>' +
    '<div><label class="lbl" for="f-ter">Acceso hasta</label><input class="field" id="f-ter" name="termino" type="date" value="' + esc(p.termino || '') + '"></div></div>' +
    '<p class="hint" style="margin-top:-6px">Después de esa fecha puede releer todo, pero ya no escribir. Déjala vacía si no tiene término.</p>' +
    (yo ? '' : '<div><label class="lbl" for="f-rol">Rol</label><select class="field" id="f-rol" name="rol"><option value="mentorado"' + (p.rol === 'mentorado' ? ' selected' : '') + '>Mentoría</option>' +
      '<option value="profesional"' + (p.rol === 'profesional' ? ' selected' : '') + '>Profesional (ve todo el Panel)</option></select></div>') +
    '<button class="btn btn-full" type="submit">' + (nueva ? 'Crear' : 'Guardar') + '</button></form></div>' + tabs('personas') + '</div>';
}
RUTAS['persona-nueva'] = async () => formPersona(null);
TITULOS['persona-nueva'] = 'Nueva persona';
RUTAS['persona-editar'] = async (pid) => { const D = await datos(); return formPersona(D.P[pid]); };
TITULOS['persona-editar'] = 'Editar persona';
FORM.persona = async (d) => {
  if (!String(d.nombre || '').trim()) { avisar('Falta el nombre.', 'error'); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.correo || '').trim())) { avisar('Revisa el correo.', 'error'); return; }
  if (d.termino && d.inicio && d.termino < d.inicio) { avisar('El término es anterior al inicio.', 'error'); return; }
  const c = { nombre: d.nombre.trim(), correo: d.correo.trim(), telefono: d.telefono || null, inicio: d.inicio || hoyIso(), termino: d.termino || null };
  if (d.rol) c.rol = d.rol;
  try {
    if (d.id) { await api.panel.cambiarPersona(d.id, c); avisar('Guardado.'); app.ir('persona/' + d.id, true); }
    else { const p = await api.panel.crearPersona(c); estado.ui = { invitacion: p.id }; avisar('Persona creada. Ahora envíale la invitación.'); app.ir('persona/' + p.id, true, true); }
  } catch (e) { avisar(mensajeError(e), 'error'); }
};

/* ---------- Leer una tarea ---------- */
/* =====================================================================================
   Bitácora: la bandeja (lo que falta responder, del más antiguo al más nuevo) y la respuesta
   ===================================================================================== */
const recorte = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
function bitacoraPendiente(db, P) {
  return (db.bitacora || []).filter((b) => !b.vista_at && !b.respuesta && !b.para_sesion && P[b.persona_id] && P[b.persona_id].estado !== 'cerrada')
    .sort((a, b) => a.creada_at.localeCompare(b.creada_at));
}
function estadoBit(b) {
  if (b.respuesta) return { txt: 'Respondida el ' + fCorta(b.respondida_at) + (b.respuesta_leida_at ? ' · la leyó' : ' · sin leer') + (b.para_sesion ? ' · y para la sesión' : '') };
  if (b.para_sesion) return { txt: 'Para la sesión' };
  if (b.vista_at) return { txt: 'Leída, sin responder' };
  return { txt: 'Escrita ' + cuando(b.creada_at), pendiente: true };
}
RUTAS.bitacora = async () => {
  const D = await datos(), db = D.db, pend = bitacoraPendiente(db, D.P);
  const recientes = (db.bitacora || []).filter((b) => (b.respuesta || b.para_sesion) && D.P[b.persona_id]).sort((a, b) => (b.respondida_at || b.vista_at || '').localeCompare(a.respondida_at || a.vista_at || '')).slice(0, 10);
  const tarjeta = (b) => { const p = D.P[b.persona_id];
    return '<section class="card" style="gap:8px"><div class="row between"><a class="h3 link-plano" href="#persona/' + p.id + '#su-bitacora">' + esc(p.nombre) + '</a><span class="small soft">' + esc(cuando(b.creada_at)) + '</span></div>' +
      '<p class="p" style="white-space:pre-wrap">' + esc(recorte(b.texto, 400)) + '</p>' +
      '<div class="row wrap" style="gap:8px"><a class="btn btn-s" href="#bitacora-responder/' + b.id + '">Responder</a>' +
      '<button class="btn btn-line btn-s" data-act="bit" data-a="sesion" data-id="' + b.id + '">Lo vemos en la sesión</button>' +
      '<button class="btn btn-line btn-s" data-act="bit" data-a="vista" data-id="' + b.id + '">Leída</button></div></section>'; };
  return '<div class="app"><header class="top slim" style="gap:8px">' + atras('hoy', 'Hoy') + '<p class="eb">Bitácora</p><h1 class="h1" style="font-size:28px">' +
    (pend.length ? (pend.length === 1 ? '1 por responder' : pend.length + ' por responder') : 'Todo respondido') + '</h1>' +
    '<p class="p small soft">De la más antigua a la más nueva. Responde por escrito o deja la entrada para la sesión: la persona ve las dos cosas.</p></header>' +
    '<div class="body" style="padding-top:4px;gap:12px">' + (pend.length ? pend.map(tarjeta).join('') : vacio('No queda nada por responder.')) +
    (recientes.length ? '<p class="eb" style="margin-top:6px">Respondidas hace poco</p><section class="card list">' + recientes.map((b) =>
      fila('bitacora-responder/' + b.id, '<span class="avatar avatar-s">' + esc(iniciales(D.P[b.persona_id].nombre)) + '</span>', esc(recorte(b.texto, 60)), esc(D.P[b.persona_id].nombre) + ' · ' + estadoBit(b).txt)).join('') + '</section>' : '') +
    '</div>' + tabs('hoy') + '</div>';
};
TITULOS.bitacora = 'Bitácora';
ACT.bit = async (el) => {
  const a = el.dataset.a;
  try { await api.panel.bitacora(el.dataset.id, a); avisar(a === 'sesion' ? 'Queda para la sesión. La persona lo ve en su bitácora.' : a === 'quitar-sesion' ? 'Ya no queda marcada para la sesión.' : 'Marcada como leída.'); }
  catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
RUTAS['bitacora-responder'] = async (id) => {
  const D = await datos(), b = (D.db.bitacora || []).find((x) => x.id === id);
  if (!b || !D.P[b.persona_id]) return '<div class="app"><header class="top slim">' + atras('bitacora', 'Bitácora') + '<h1 class="h1">Esta entrada ya no existe</h1></header></div>';
  const p = D.P[b.persona_id];
  const antes = D.de('bitacora', p.id).filter((x) => x.creada_at < b.creada_at).sort((x, y) => y.creada_at.localeCompare(x.creada_at)).slice(0, 5);
  return '<div class="app"><header class="top slim" style="gap:8px">' + atras('bitacora', 'Bitácora') + '<p class="eb">Bitácora · ' + esc(p.nombre) + '</p>' +
    '<p class="small soft">' + esc(cap(fLarga(b.creada_at))) + ' · ' + hora(b.creada_at) + '</p></header>' +
    '<div class="body" style="padding-top:4px;gap:12px"><article class="card" style="gap:8px"><p class="p" style="white-space:pre-wrap">' + esc(b.texto) + '</p>' +
    '<p class="small soft">' + estadoBit(b).txt + '</p></article>' +
    '<form data-form="bitacora" class="card" style="gap:10px"><input type="hidden" name="id" value="' + b.id + '"><input type="hidden" name="tenia" value="' + (b.respuesta ? '1' : '') + '">' +
    '<label class="lbl" for="b-resp" style="margin:0">' + (b.respuesta ? 'Tu respuesta (puedes cambiarla)' : 'Tu respuesta') + '</label>' +
    '<textarea class="field area" id="b-resp" name="respuesta" style="min-height:130px" maxlength="4000" placeholder="Lo que le quieres decir">' + esc(b.respuesta || '') + '</textarea>' +
    '<button class="btn btn-full" type="submit" value="responder">' + (b.respuesta ? 'Guardar el cambio' : 'Responder') + '</button>' +
    '<p class="p small soft">La persona la ve en su bitácora y en Inicio. Nadie más la ve.</p></form>' +
    '<section class="card" style="gap:8px"><div class="row wrap" style="gap:8px">' +
    (b.para_sesion ? '<button class="btn btn-line btn-s" data-act="bit" data-a="quitar-sesion" data-id="' + b.id + '">Quitar «para la sesión»</button>'
      : '<button class="btn btn-line btn-s" data-act="bit" data-a="sesion" data-id="' + b.id + '">Lo vemos en la sesión</button>') +
    (!b.vista_at ? '<button class="btn btn-line btn-s" data-act="bit" data-a="vista" data-id="' + b.id + '">Leída, sin responder</button>' : '') + '</div></section>' +
    (antes.length ? '<details class="card"><summary>Lo anterior de su bitácora</summary><div class="stack" style="gap:10px">' + antes.map((x) =>
      '<div class="qa"><p class="small soft p">' + fCorta(x.creada_at) + '</p><p class="a p">' + esc(x.texto) + '</p>' + (x.respuesta ? '<p class="p small" style="white-space:pre-wrap"><strong>Tú:</strong> ' + esc(x.respuesta) + '</p>' : '') + '</div>').join('') +
      '</div></details>' : '') +
    '<a class="link" href="#persona/' + p.id + '">Ver el camino de ' + esc(primerNombre(p.nombre)) + ico('flecha', 'width:16px;height:16px') + '</a>' +
    '</div>' + tabs('hoy') + '</div>';
};
TITULOS['bitacora-responder'] = 'Responder en la bitácora';
FORM.bitacora = async (d) => {
  if (!String(d.respuesta || '').trim() && !d.tenia) { avisar('Escribe la respuesta antes de enviarla.', 'error'); return; }
  try {
    const x = await api.panel.bitacora(d.id, 'responder', d.respuesta);
    avisar(x && x.respuesta ? 'Respuesta guardada. Ya la puede leer.' : 'Respuesta borrada.');
    app.ir('bitacora', true);
  } catch (e) { avisar(mensajeError(e), 'error'); }
};

RUTAS.leer = async (rid) => {
  const D = await datos(), r = D.db.respuestas.find((x) => x.id === rid);
  if (!r) return RUTAS.hoy();
  const t = D.T[r.tarea_id], p = D.P[r.persona_id], s = t && D.S[t.sesion_id];
  return '<div class="app"><header class="top slim dark" style="gap:8px">' + atras('persona/' + p.id, p.nombre) +
    '<p class="eb">' + esc(p.nombre) + ' · Sesión ' + esc(nombreSesion(s)) + '</p><h1 class="h1" style="font-size:27px">' + esc(t ? t.titulo : 'Tarea') + '</h1>' +
    '<p class="p small soft">' + (r.enviada_at ? 'Enviada el ' + fLarga(r.enviada_at).toLowerCase() + ' · ' + hora(r.enviada_at) : 'Todavía no la envía') + '</p></header>' +
    '<div class="body" style="gap:12px">' + (t ? TA.respuestas(t, r.datos) : '') +
    (r.enviada_at ? (r.leida_at ? ok('Leída el ' + fCorta(r.leida_at) + '. ' + primerNombre(p.nombre) + ' lo ve.') : '<button class="btn btn-full" data-act="leida" data-id="' + r.id + '">Marcar como leída</button>') : '') +
    '</div></div>';
};
TITULOS.leer = 'Leer tarea';
ACT.leida = async (el) => { try { await api.panel.marcarLeida(el.dataset.id); avisar('Marcada como leída. Ya lo ve.'); } catch (e) { avisar(mensajeError(e), 'error'); } await app.render(false); };

/* ---------- Escribir una devolución ---------- */
RUTAS['devolucion-editar'] = async (aid) => {
  const D = await datos(), a = D.db.aperturas.find((x) => x.id === aid);
  if (!a) return RUTAS.hoy();
  const p = D.P[a.persona_id], s = D.S[a.sesion_id];
  const d = D.db.devoluciones.filter((x) => x.apertura_id === aid)[0] || { lo_que_vimos: '', lo_que_me_quedo: '', para_adelante: '' };
  const notas = D.de('notas', p.id).filter((n) => !a.fecha_sesion || n.creada_at <= a.trabajada_at);
  const campoD = (k, label, ayuda) => '<div><label class="lbl" for="d-' + k + '">' + label + '</label><textarea class="field area" id="d-' + k + '" name="' + k + '" style="min-height:110px">' + esc(d[k]) + '</textarea>' +
    (ayuda ? '<p class="hint">' + ayuda + '</p>' : '') + '</div>';
  return '<div class="app"><header class="top slim" style="gap:8px">' + atras('persona/' + p.id, p.nombre) +
    '<p class="eb">Devolución · ' + esc(p.nombre) + '</p><h1 class="h1" style="font-size:26px">Sesión ' + esc(nombreSesion(s)) + '</h1>' +
    '<p class="p small soft">' + (a.trabajada_at ? 'Sesión del ' + fLarga(a.trabajada_at).toLowerCase() : 'La sesión todavía no está marcada como hecha') +
    (d.publicada_at ? ' · publicada el ' + fCorta(d.publicada_at) + (d.leida_at ? ' · leída' : ' · sin leer') : d.id ? ' · borrador' : '') + '</p></header>' +
    '<div class="body" style="padding-top:4px"><form data-form="devolucion" class="stack" style="gap:14px"><input type="hidden" name="apertura_id" value="' + a.id + '"><input type="hidden" name="persona_id" value="' + p.id + '">' +
    (d.id ? '<input type="hidden" name="id" value="' + d.id + '">' : '') +
    campoD('lo_que_vimos', 'Lo que vimos', 'Lo que conversaron, en dos o tres líneas.') + campoD('lo_que_me_quedo', 'Lo que me quedó', 'Lo que notaste tú: un avance, algo que se repite.') +
    campoD('para_adelante', 'Para estas semanas', 'Qué hacer hasta la próxima sesión.') +
    (d.publicada_at ? '<button class="btn btn-full" type="submit" name="accion" value="publicar">Guardar cambios</button>'
      : '<button class="btn btn-full" type="submit" name="accion" value="publicar">Publicar: ' + esc(primerNombre(p.nombre)) + ' la ve</button><button class="btn btn-line btn-full" type="submit" name="accion" value="borrador">Guardar borrador</button>') +
    '</form>' + (notas.length ? '<details class="card"><summary>Lo que dejó para esta sesión</summary><div class="stack" style="gap:8px">' + notas.slice(0, 8).map((n) => '<div class="qa"><p class="a p">' + esc(n.texto) + '</p><p class="small soft p">' + fCorta(n.creada_at) + '</p></div>').join('') + '</div></details>' : '') +
    '</div>' + tabs('personas') + '</div>';
};
TITULOS['devolucion-editar'] = 'Devolución';
FORM.devolucion = async (d, form, accion) => {
  if (!String(d.lo_que_vimos + d.lo_que_me_quedo + d.para_adelante).trim()) { avisar('Escribe algo antes de guardar.', 'error'); return; }
  try {
    const x = await api.panel.guardarDevolucion(d, accion === 'publicar');
    avisar(accion === 'publicar' ? (d.id && x.publicada_at ? 'Cambios guardados.' : 'Publicada. Ya la puede leer.') : 'Borrador guardado.');
    app.ir('persona/' + d.persona_id, true);
  } catch (e) { avisar(mensajeError(e), 'error'); }
};

/* =====================================================================================
   Programa
   ===================================================================================== */
RUTAS.programa = async () => {
  const D = await datos(), db = D.db;
  return '<div class="app"><header class="top" style="padding-bottom:12px"><div class="row between"><p class="eb">Programa</p>' +
    '<button class="btn btn-s" data-act="nueva-sesion">' + ico('mas') + 'Nueva sesión</button></div><h1 class="h1" style="font-size:28px">Las sesiones de la mentoría</h1>' +
    '<p class="p small soft">' + (esPrueba ? 'Contenido de ejemplo: no es el programa real. ' : '') + 'Es igual para todas las personas. Lo que cambia es el orden en que tú las abres.</p></header>' +
    '<div class="body" style="padding-top:4px;gap:10px"><section class="card list">' + D.sesionesPub.map((s, i, arr) => {
      const nv = db.videos.filter((v) => v.sesion_id === s.id).length, nt = db.tareas.filter((t) => t.sesion_id === s.id).length, pr = db.practicas.some((q) => q.sesion_id === s.id);
      return '<div class="li"><div class="col-orden"><button class="icon-btn" aria-label="Subir" data-act="mover" data-t="sesiones" data-id="' + s.id + '" data-d="-1"' + (i ? '' : ' disabled') + '>' + ico('arriba') + '</button>' +
        '<button class="icon-btn" aria-label="Bajar" data-act="mover" data-t="sesiones" data-id="' + s.id + '" data-d="1"' + (i < arr.length - 1 ? '' : ' disabled') + '>' + ico('abajo') + '</button></div>' +
        '<a class="grow link-plano" href="#programa-sesion/' + s.id + '"><span class="small block" style="font-weight:600">' + n2(s.orden) + ' · ' + esc(s.titulo) + '</span>' +
        '<span class="small soft block">' + nv + (nv === 1 ? ' video' : ' videos') + ' · ' + nt + (nt === 1 ? ' tarea' : ' tareas') + (pr ? ' · práctica' : '') + '</span></a>' +
        (s.publicada ? '' : pill('Borrador', 'pill-arena')) + ico('flecha', 'width:16px;height:16px;color:#4A4C63') + '</div>';
    }).join('') + '</section></div>' + tabs('programa') + '</div>';
};
TITULOS.programa = 'Programa';
ACT['nueva-sesion'] = async () => {
  try { const s = await api.panel.guardar('sesiones', { titulo: 'Sesión nueva', descripcion: '', traer: '', publicada: false }); app.ir('programa-sesion/' + s.id, true); } catch (e) { avisar(mensajeError(e), 'error'); }
};
ACT.mover = async (el) => { try { await api.panel.mover(el.dataset.t, el.dataset.id, Number(el.dataset.d)); } catch (e) { avisar(mensajeError(e), 'error'); } await app.render(false); };

const lineas = (arr) => (arr || []).join('\n');
const deLineas = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
RUTAS['programa-sesion'] = async (sid) => {
  const D = await datos(), s = D.S[sid], db = D.db;
  if (!s) return RUTAS.programa();
  const vids = db.videos.filter((v) => v.sesion_id === sid).sort(porOrden);
  const tareas = db.tareas.filter((t) => t.sesion_id === sid).sort(porOrden);
  const pr = db.practicas.find((q) => q.sesion_id === sid);
  const abiertas = db.aperturas.filter((a) => a.sesion_id === sid).length;
  const orden = (t, x, i, arr) => '<div class="col-orden"><button class="icon-btn" aria-label="Subir" data-act="mover" data-t="' + t + '" data-id="' + x.id + '" data-d="-1"' + (i ? '' : ' disabled') + '>' + ico('arriba') + '</button>' +
    '<button class="icon-btn" aria-label="Bajar" data-act="mover" data-t="' + t + '" data-id="' + x.id + '" data-d="1"' + (i < arr.length - 1 ? '' : ' disabled') + '>' + ico('abajo') + '</button></div>';
  return '<div class="app"><header class="top slim" style="gap:6px">' + atras('programa', 'Programa') + '<p class="eb">Sesión ' + s.orden + (abiertas ? ' · abierta para ' + abiertas + (abiertas === 1 ? ' persona' : ' personas') : '') + '</p>' +
    '<h1 class="h1" style="font-size:26px">' + esc(s.titulo) + '</h1></header><div class="body" style="padding-top:4px;gap:12px">' +
    '<form data-form="sesion" class="card stack" style="gap:12px"><input type="hidden" name="id" value="' + s.id + '">' +
    '<div><label class="lbl" for="s-t">Título</label><input class="field" id="s-t" name="titulo" required value="' + esc(s.titulo) + '"></div>' +
    '<div><label class="lbl" for="s-d">Descripción</label><textarea class="field area" id="s-d" name="descripcion" style="min-height:70px">' + esc(s.descripcion) + '</textarea></div>' +
    '<div><label class="lbl" for="s-tr">Para traer a la sesión</label><input class="field" id="s-tr" name="traer" value="' + esc(s.traer) + '"></div>' +
    '<label class="opt"><input type="checkbox" name="publicada"' + (s.publicada ? ' checked' : '') + '>Publicada (si no, es un borrador que solo ves tú)</label>' +
    '<button class="btn" type="submit">Guardar</button></form>' +

    '<p class="eb" style="margin-top:4px">Videos</p><section class="card" style="gap:10px">' + (vids.length ? '<div class="list" style="padding:0">' + vids.map((v, i, arr) =>
      '<div class="li">' + orden('videos', v, i, arr) + '<span class="grow small"><strong>' + esc(v.titulo) + '</strong><span class="block soft">' + esc(nombreProveedor(v)) + (v.minutos ? ' · ' + v.minutos + ' min' : '') + '</span></span>' +
      '<button class="icon-btn" aria-label="Borrar el video" data-act="borrar-fila" data-t="videos" data-id="' + v.id + '">' + (ui().confirmar === 'f' + v.id ? '<span class="small" style="color:#8A2E1F">¿Borrar?</span>' : ico('basura')) + '</button></div>').join('') + '</div>' : vacio('Sin videos.')) +
    '<details' + (vids.length ? '' : ' open') + '><summary class="link">Agregar un video</summary><form data-form="video" class="stack" style="gap:10px;margin-top:10px"><input type="hidden" name="sesion_id" value="' + sid + '">' +
    '<div><label class="lbl" for="v-t">Título</label><input class="field" id="v-t" name="titulo" required></div>' +
    '<div class="grid2"><div><label class="lbl" for="v-p">Dónde está</label><select class="field" id="v-p" name="proveedor"><option value="bunny">Bunny Stream</option><option value="vimeo">Vimeo</option>' + (esPrueba ? '<option value="demo" selected>Ejemplo</option>' : '') + '</select></div>' +
    '<div><label class="lbl" for="v-m">Minutos</label><input class="field" id="v-m" name="minutos" type="number" min="1" max="300" inputmode="numeric"></div></div>' +
    '<div><label class="lbl" for="v-r">Código del video</label><input class="field" id="v-r" name="ref" placeholder="En Bunny: el «Video ID». En Vimeo: el número del enlace">' +
    '<p class="hint">El video se sube en Bunny (o Vimeo) y aquí se pega su código. Subir desde el Panel llega en una etapa siguiente.</p></div>' +
    '<button class="btn btn-line" type="submit">Agregar video</button></form></details></section>' +

    '<p class="eb" style="margin-top:4px">Tareas</p><section class="card" style="gap:10px">' + (tareas.length ? '<div class="list" style="padding:0">' + tareas.map((t, i, arr) =>
      '<div class="li">' + orden('tareas', t, i, arr) + '<a class="grow link-plano" href="#tarea-ver/' + t.id + '"><span class="small block" style="font-weight:600">' + esc(t.titulo) + '</span>' +
      '<span class="small soft block">' + (t.partes || []).length + ((t.partes || []).length === 1 ? ' parte' : ' partes') + ' · ' + TA.preguntas(t).length + (TA.preguntas(t).length === 1 ? ' pregunta' : ' preguntas') + '</span></a>' +
      '<a class="btn btn-line btn-xs" href="#tarea-editar/' + t.id + '">Editar</a></div>').join('') + '</div>' : vacio('Sin tareas.')) +
    '<button class="btn btn-line btn-s" style="align-self:flex-start" data-act="nueva-tarea" data-s="' + sid + '">' + ico('mas') + 'Nueva tarea</button></section>' +

    '<p class="eb" style="margin-top:4px">Práctica diaria</p>' + formPractica(sid, pr) +
    '<button class="btn btn-peligro btn-s" style="align-self:flex-start;margin-top:8px" data-act="borrar-sesion" data-id="' + sid + '">' + ico('basura') +
    textoConfirmar('s' + sid, 'Borrar esta sesión', abiertas ? 'Ojo: está abierta para ' + abiertas + '. Toca otra vez para borrarla con todo' : 'Toca otra vez para borrarla') + '</button>' +
    '</div>' + tabs('programa') + '</div>';
};
TITULOS['programa-sesion'] = 'Sesión del programa';
const nombreProveedor = (v) => ({ bunny: 'Bunny Stream', vimeo: 'Vimeo', demo: 'Ejemplo' }[v.proveedor] || v.proveedor) + (v.ref ? ' · ' + v.ref : v.proveedor === 'demo' ? '' : ' · falta el código');
const formPractica = (sid, pr) => '<details class="card"' + (pr ? '' : '') + '><summary>' + (pr ? esc(pr.nombre) : 'Agregar una práctica diaria') + '</summary>' +
  '<form data-form="practica" class="stack" style="gap:12px;margin-top:10px"><input type="hidden" name="sesion_id" value="' + sid + '">' + (pr ? '<input type="hidden" name="id" value="' + pr.id + '">' : '') +
  '<div><label class="lbl" for="p-n">Nombre</label><input class="field" id="p-n" name="nombre" required value="' + esc(pr ? pr.nombre : '') + '"></div>' +
  '<div><label class="lbl" for="p-d">En una frase</label><input class="field" id="p-d" name="descripcion" value="' + esc(pr ? pr.descripcion : '') + '"></div>' +
  '<div><label class="lbl" for="p-p">Cómo hacerla (un paso por línea)</label><textarea class="field area" id="p-p" name="pasos">' + esc(lineas(pr && pr.pasos)) + '</textarea></div>' +
  '<div><label class="lbl" for="p-o">Lo que se anota cada día (una opción por línea)</label><textarea class="field area" id="p-o" name="opciones" style="min-height:90px">' + esc(lineas(pr && pr.opciones)) + '</textarea></div>' +
  '<div><label class="lbl" for="p-m">Momentos del día (opcional, uno por línea)</label><textarea class="field area" id="p-m" name="momentos" style="min-height:76px">' + esc(lineas(pr ? pr.momentos : ['Mañana', 'Tarde', 'Noche'])) + '</textarea></div>' +
  '<div class="row wrap" style="gap:8px"><button class="btn" type="submit">Guardar práctica</button>' + (pr ? '<button class="btn btn-line" type="button" data-act="borrar-fila" data-t="practicas" data-id="' + pr.id + '">' + textoConfirmar('f' + pr.id, 'Quitar la práctica', 'Toca otra vez para quitarla') + '</button>' : '') + '</div></form></details>';

FORM.sesion = async (d) => {
  if (!String(d.titulo || '').trim()) { avisar('Falta el título.', 'error'); return; }
  try { await api.panel.guardar('sesiones', { id: d.id, titulo: d.titulo.trim(), descripcion: d.descripcion || '', traer: d.traer || '', publicada: !!d.publicada }); avisar('Guardado.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
FORM.video = async (d) => {
  if (!String(d.titulo || '').trim()) { avisar('Falta el título del video.', 'error'); return; }
  try { await api.panel.guardar('videos', { sesion_id: d.sesion_id, titulo: d.titulo.trim(), proveedor: d.proveedor, ref: String(d.ref || '').trim(), minutos: d.minutos ? Number(d.minutos) : null }); avisar('Video agregado.'); }
  catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
FORM.practica = async (d) => {
  const opciones = deLineas(d.opciones);
  if (!String(d.nombre || '').trim() || !opciones.length) { avisar('Falta el nombre o las opciones para anotar.', 'error'); return; }
  try { await api.panel.guardar('practicas', { id: d.id || undefined, sesion_id: d.sesion_id, nombre: d.nombre.trim(), descripcion: d.descripcion || '', pasos: deLineas(d.pasos), opciones, momentos: deLineas(d.momentos), dias: 7 }); avisar('Práctica guardada.'); }
  catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT['borrar-fila'] = async (el) => {
  if (!confirmar('f' + el.dataset.id)) return;
  try { await api.panel.borrar(el.dataset.t, el.dataset.id); avisar('Borrado.'); } catch (e) { avisar(mensajeError(e), 'error'); }
  await app.render(false);
};
ACT['borrar-sesion'] = async (el) => {
  if (!confirmar('s' + el.dataset.id)) return;
  try { await api.panel.borrar('sesiones', el.dataset.id); avisar('Sesión borrada.'); app.ir('programa', true); } catch (e) { avisar(mensajeError(e), 'error'); }
};
ACT['nueva-tarea'] = async (el) => {
  const base = [{ nav: 'Tus respuestas', titulo: 'Tus respuestas', verso: [], campos: [{ tipo: 'texto', id: 'p1', q: 'Escribe aquí la primera pregunta' }] }];
  try { const t = await api.panel.guardar('tareas', { sesion_id: el.dataset.s, titulo: 'Tarea nueva', intro: '', partes: base }); app.ir('tarea-editar/' + t.id, true); } catch (e) { avisar(mensajeError(e), 'error'); }
};

/* ---------- Ver y editar una tarea ---------- */
RUTAS['tarea-ver'] = async (tid) => {
  const D = await datos(), t = D.T[tid]; if (!t) return RUTAS.programa();
  return '<div class="app"><header class="top slim" style="gap:6px">' + atras('programa-sesion/' + t.sesion_id, 'Sesión ' + (D.S[t.sesion_id] || {}).orden) +
    '<p class="eb">Así la ve quien se mentorea</p><h1 class="h1" style="font-size:26px">' + esc(t.titulo) + '</h1></header>' +
    '<div class="body" style="padding-top:4px;gap:12px">' + TA.vistaPrevia(t) + '<a class="btn btn-line btn-full" href="#tarea-editar/' + t.id + '">Editar</a></div>' + tabs('programa') + '</div>';
};
TITULOS['tarea-ver'] = 'Tarea';
RUTAS['tarea-editar'] = async (tid) => {
  const D = await datos(), t = D.T[tid]; if (!t) return RUTAS.programa();
  const u = ui(), texto = u.json != null && u.jsonDe === tid ? u.json : JSON.stringify(t.partes || [], null, 2);
  const respondidas = D.db.respuestas.filter((r) => r.tarea_id === tid).length;
  return '<div class="app"><header class="top slim" style="gap:6px">' + atras('programa-sesion/' + t.sesion_id, 'Sesión ' + (D.S[t.sesion_id] || {}).orden) +
    '<p class="eb">Editar tarea</p><h1 class="h1" style="font-size:26px">' + esc(t.titulo) + '</h1></header>' +
    '<div class="body" style="padding-top:4px;gap:12px">' +
    (respondidas ? '<p class="msg">Ya hay ' + respondidas + (respondidas === 1 ? ' persona que la respondió' : ' personas que la respondieron') + '. Si cambias el «id» de una pregunta, su respuesta deja de verse.</p>' : '') +
    '<form data-form="tarea" class="stack" style="gap:14px"><input type="hidden" name="id" value="' + t.id + '">' +
    '<div><label class="lbl" for="t-t">Título</label><input class="field" id="t-t" name="titulo" required value="' + esc(t.titulo) + '"></div>' +
    '<div><label class="lbl" for="t-i">Antes de empezar</label><textarea class="field area" id="t-i" name="intro" style="min-height:80px">' + esc(t.intro) + '</textarea></div>' +
    '<div><label class="lbl" for="t-j">Partes y preguntas</label><textarea class="field area code" id="t-j" name="partes" spellcheck="false" style="min-height:320px">' + esc(texto) + '</textarea>' +
    '<p class="hint">Por ahora, las tareas reales las carga Claude desde el generador que ya existe. El editor visual llega en la etapa 3. Tipos de campo: ' + TA.TIPOS.join(', ') + '.</p></div>' +
    (u.errores ? '<div class="msg" role="alert"><strong>Hay que corregir:</strong><ul class="steps">' + u.errores.map((x) => '<li class="small">' + esc(x) + '</li>').join('') + '</ul></div>' : '') +
    '<button class="btn" type="submit">Guardar</button></form>' +
    '<button class="btn btn-peligro btn-s" style="align-self:flex-start" data-act="borrar-tarea" data-id="' + t.id + '" data-s="' + t.sesion_id + '">' + ico('basura') +
    textoConfirmar('f' + t.id, 'Borrar la tarea', respondidas ? 'Ojo: se borran también ' + respondidas + ' respuestas. Toca otra vez' : 'Toca otra vez para borrarla') + '</button>' +
    '</div>' + tabs('programa') + '</div>';
};
TITULOS['tarea-editar'] = 'Editar tarea';
FORM.tarea = async (d) => {
  let partes;
  try { partes = JSON.parse(d.partes); } catch (e) { Object.assign(ui(), { json: d.partes, jsonDe: d.id, errores: ['El texto no tiene el formato correcto (revisa comas, comillas y corchetes). Detalle: ' + e.message] }); await app.render(false); return; }
  const errores = TA.validar(partes);
  if (errores.length) { Object.assign(ui(), { json: d.partes, jsonDe: d.id, errores }); await app.render(false); return; }
  try { await api.panel.guardar('tareas', { id: d.id, titulo: d.titulo.trim() || 'Tarea', intro: d.intro || '', partes }); estado.ui = {}; avisar('Tarea guardada.'); app.ir('tarea-ver/' + d.id, true); }
  catch (e) { avisar(mensajeError(e), 'error'); }
};
ACT['borrar-tarea'] = async (el) => {
  if (!confirmar('f' + el.dataset.id)) return;
  try { await api.panel.borrar('tareas', el.dataset.id); avisar('Tarea borrada.'); app.ir('programa-sesion/' + el.dataset.s, true); } catch (e) { avisar(mensajeError(e), 'error'); }
};

/* =====================================================================================
   Ajustes (cuenta de Margaret)
   ===================================================================================== */
RUTAS.ajustes = async () => vCuenta(tabs('ajustes'));
TITULOS.ajustes = 'Tu cuenta';

export const RUTAS_PANEL = ['hoy', 'bitacora', 'bitacora-responder', 'personas', 'persona', 'persona-nueva', 'persona-editar', 'leer', 'devolucion-editar', 'programa', 'programa-sesion', 'tarea-ver', 'tarea-editar', 'ajustes'];
