/* Mi camino — versión de prueba de la app de la mentoría de Mi Mundo Interno.
   Esta copia es PÚBLICA (GitHub Pages): todo es de ejemplo. No poner aquí las tareas reales, los títulos del
   programa ni el número de sesiones. Nada sale del aparato: se guarda en este navegador. */
(function () {
  'use strict';

  /* ---------- Ajustes ---------- */
  const WHATSAPP_NUMERO = ''; // con código de país y sin «+», por ejemplo 569XXXXXXXX
  const KEY = 'mmi.micamino.prueba.v2';

  /* ---------- Fechas (todas relativas a hoy, para que la prueba se sienta viva) ---------- */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const mas = (n) => { const d = hoy0(); d.setDate(d.getDate() + n); return d; };
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dIso = (s) => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const fLarga = (d) => cap(DIAS[d.getDay()]) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  const fCorta = (d) => d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3);
  const fDia = (d) => DIAS[d.getDay()] + ' ' + d.getDate();

  const SESION = mas(4), ABIERTA = mas(-4), TAREA1 = mas(-2), CLASE = mas(11);
  const DEV_SESION = mas(-10);

  /* ---------- Guardado ---------- */
  let memoria = null;
  const PERSISTE = (function () {
    try { localStorage.setItem(KEY + '.t', '1'); const ok = localStorage.getItem(KEY + '.t') === '1'; localStorage.removeItem(KEY + '.t'); return ok; }
    catch (e) { return false; }
  })();
  const leer = () => { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : memoria; } catch (e) { return memoria; } };
  const guardar = () => { memoria = S; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* queda en memoria */ } };

  const inicial = () => {
    const dias = {};
    dias[iso(mas(-3))] = { emo: 'Miedo', quien: 'Mañana' };
    dias[iso(mas(-2))] = { emo: 'Rabia', quien: 'Noche' };
    return {
      entro: false, rol: 'mentorado',
      tarea: { parte: 0, r: {}, enviada: null, leida: null },
      notas: [],
      practica: { dias: dias, recordar: true },
      clase: { recordar: false, preguntas: [] },
      devolucionLeida: false,
      panel: {}
    };
  };
  let S = Object.assign(inicial(), leer() || {});
  let ui = {};

  /* ---------- Utilidades ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = {
    casa: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    camino: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>',
    brote: '<path d="M12 20v-8"/><path d="M12 12c0-4 3-7 8-7 0 5-3 8-8 7z"/><path d="M12 14c0-3-2.5-5-7-5 0 4 2.5 6 7 5z"/>',
    grupo: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.5a3 3 0 0 1 0 5.5"/><path d="M18 14.5c1.8.9 3 2.9 3 5.5"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    candado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    flecha: '<path d="M9 6l6 6-6 6"/>',
    atras: '<path d="M15 6l-6 6 6 6"/>',
    descarga: '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
    nube: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/><path d="M9.5 13.5l2 2 3.5-3.5"/>',
    corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    campana: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
    audif: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    ojo: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/><path d="M4 4l16 16"/>',
    escudo: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    estrella: '<path d="M12 4l2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.8z"/>',
    bandeja: '<path d="M4 13l2.5-7h11L20 13v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>'
  };
  const ico = (n, st) => '<svg class="ico" ' + (st ? 'style="' + st + '" ' : '') + 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  const PLAY = '<svg class="ico" style="width:20px;height:20px;margin-left:3px" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';

  const TABS = [['inicio', 'casa', 'Inicio'], ['camino', 'camino', 'Mi camino'], ['practica', 'brote', 'Práctica'], ['clase', 'grupo', 'Clase grupal'], ['escribir', 'msg', 'Escribir']];
  const tabs = (on) => '<nav class="tabs" aria-label="Secciones">' + TABS.map((t) =>
    '<a class="tab' + (t[0] === on ? ' tab-on" aria-current="page' : '') + '" href="#' + t[0] + '">' + ico(t[1]) + t[2] + '</a>').join('') + '</nav>';
  const atras = (r, t) => '<a class="back" href="#' + r + '">' + ico('atras') + t + '</a>';
  const paso = (k, txt, fecha) => {
    const dot = k === 'ok' ? '<span class="dot dot-ok">' + ico('check') + '</span>'
      : k === 'now' ? '<span class="dot dot-now">' + ico('lapiz') + '</span>' : '<span class="dot dot-off"></span>';
    return '<div class="row" style="gap:10px">' + dot + '<span class="grow small' + (k === 'off' ? ' soft' : '') + '">' + txt + '</span>' +
      (fecha ? '<span class="small soft" style="white-space:nowrap">' + fecha + '</span>' : '') + '</div>';
  };
  const ok = (t) => '<span class="pill pill-arena">' + ico('check') + t + '</span>';

  /* ---------- Contenido ---------- */
  /* Temas de ejemplo: no son los del programa real. Tampoco se muestra cuántas sesiones son. */
  const PROGRAMA = ['Tu punto de partida', 'Tu historia', 'Tu día a día', 'Tu cuerpo', 'Tus vínculos', 'Lo que sientes',
    'Tus límites', 'Tus decisiones'];
  const TRABAJADAS = [[1, -66], [2, -52], [4, -38], [3, -24], [5, -10]];
  const POR_ABRIR = [7, 8];
  const n2 = (n) => String(n).padStart(2, '0');

  const EMOS = [['ale', 'Alegría'], ['tri', 'Tristeza'], ['mie', 'Miedo'], ['rab', 'Rabia'], ['ver', 'Vergüenza']];
  const PASOS = [
    'Elige un momento fijo del día: al despertar, en el auto o antes de dormir.',
    'Respira tres veces y pregúntate: ¿qué estoy sintiendo ahora?',
    'Busca una palabra. Si no aparece la exacta, la más cercana sirve.',
    'No tienes que cambiar nada. Basta con notarlo.'
  ];
  const T = (id, q, ayuda) => ({ tipo: 'texto', id: id, q: q, ayuda: ayuda || '' });
  /* Tarea de ejemplo para probar la app. Las tareas reales de la mentoría no van aquí: esta copia es pública. */
  const TAREA = [
    { nav: 'Tu foto', titulo: 'Cómo estás hoy',
      verso: ['Una foto rápida de cómo te llevas hoy con cinco emociones.', 'Responde sin pensarlo mucho.'],
      campos: [
        { tipo: 'escala', id: 'esp', q: '¿Qué tan fácil te resulta mostrar cada una?', ayuda: '1 = me cuesta mucho · 5 = me sale natural.' },
        { tipo: 'opcion', id: 'cuando', q: '¿Cómo te das cuenta, casi siempre, de lo que sientes?',
          opciones: ['Primero lo noto en el cuerpo', 'Por lo que termino haciendo', 'Cuando alguien me lo dice', 'Me cuesta darme cuenta'] },
        T('menos', '¿Cuál te costó más puntuar? ¿Por qué crees que fue esa?'),
        T('sequedo', '¿Hay alguna que aparezca casi todos los días? ¿Cuándo suele llegar?', 'Una o dos líneas bastan.')
      ] },
    { nav: 'Una por una', titulo: 'Una pregunta para cada emoción',
      verso: ['Cinco preguntas cortas. Responde las que quieras.'],
      campos: [
        { tipo: 'titulo', texto: 'Alegría', sub: 'Lo bueno también cuenta.' },
        T('ale_propia', '¿Qué te dio alegría esta semana, aunque haya sido algo pequeño?'),
        { tipo: 'titulo', texto: 'Tristeza', sub: 'Cuando algo se pierde o duele.' },
        T('tri_propia', '¿A quién buscas cuando estás triste?'),
        { tipo: 'titulo', texto: 'Miedo', sub: 'Cuando algo parece una amenaza.' },
        T('mie_propia', '¿Qué te preocupa en estos días?'),
        { tipo: 'titulo', texto: 'Vergüenza', sub: 'Cuando sientes que te miran.' },
        T('ver_propia', '¿En qué situación la sentiste por última vez?'),
        { tipo: 'titulo', texto: 'Rabia', sub: 'Cuando algo te parece injusto.' },
        T('rab_propia', '¿Qué haces con tu rabia cuando aparece?')
      ] },
    { nav: 'Tu origen', titulo: 'De dónde viene', contencion: true,
      verso: ['Una mirada hacia atrás, sin buscar culpables.'],
      campos: [
        T('casa', 'Cuando eras niño o niña, ¿cómo se celebraban las cosas buenas en tu casa?'),
        T('nombre', '¿Qué hacían los adultos de tu casa cuando lo pasaban mal?', 'Si no lo recuerdas, escríbelo igual.'),
        T('frase', '¿Qué te habría gustado escuchar más seguido cuando eras niño o niña?')
      ] },
    { nav: 'Tus vínculos', titulo: 'Con quienes quieres',
      verso: ['Ahora, hacia afuera.'],
      campos: [
        T('otros', '¿Con quién te resulta más fácil hablar de lo que sientes? ¿Y con quién más difícil?')
      ] },
    { nav: 'La práctica', titulo: 'Esta semana: un minuto para notar', herramienta: true,
      verso: ['Esta parte se vive durante la semana, hasta la sesión.', 'Anota abajo un solo momento: el que quieras traer.'],
      campos: [
        T('mom_sit', '¿Dónde estabas y qué estabas haciendo?', 'Una o dos líneas bastan.'),
        { tipo: 'corto', id: 'mom_emo', q: 'Lo que notaste, en una palabra' },
        T('mom_dije', '¿Cambió algo después de notarlo?')
      ] },
    { nav: 'Lo que te llevas', titulo: 'Lo que te llevas',
      verso: [],
      campos: [T('descubri', '¿Qué te llevas de esta actividad?')] }
  ];
  const PREGUNTAS = TAREA.reduce((a, p) => a.concat(p.campos.filter((c) => c.id)), []);
  const respondida = (c) => c.tipo === 'escala' ? EMOS.some((e) => S.tarea.r['esp_' + e[0]] != null)
    : String(S.tarea.r[c.id] || '').trim() !== '';

  /* ---------- Estado derivado ---------- */
  const hoyIso = () => iso(hoy0());
  const estadoTarea = () => {
    const t = S.tarea;
    if (t.enviada) return { dot: 'ok', txt: 'Tarea 2 · Lo que sientes', fecha: fCorta(dIso(t.enviada)), boton: 'Ver la sesión', r: 'sesion', corto: 'Enviada' };
    const algo = PREGUNTAS.some(respondida);
    if (t.parte === 0 && !algo) return { dot: 'now', txt: '<strong>Tarea 2 · Lo que sientes</strong>, sin empezar', fecha: '', boton: 'Empezar la tarea', r: 'tarea', corto: 'Sin empezar' };
    if (t.parte >= 7) return { dot: 'now', txt: '<strong>Tarea 2 · Lo que sientes</strong>, lista para enviar', fecha: '', boton: 'Enviar la tarea', r: 'tarea', corto: 'Lista para enviar' };
    const p = Math.min(Math.max(t.parte, 1), 6);
    return { dot: 'now', txt: '<strong>Tarea 2 · Lo que sientes</strong>, vas en la parte ' + p + ' de 6', fecha: '', boton: 'Seguir con la tarea', r: 'tarea', corto: 'Vas en la parte ' + p + ' de 6' };
  };
  const semana = () => { const out = []; for (let i = -3; i <= 3; i++) out.push(mas(i)); return out; };
  const diasHechos = () => semana().filter((d) => S.practica.dias[iso(d)]).length;
  const addNota = (texto, origen, id) => { S.notas.unshift({ id: id || ('n' + Date.now()), texto: texto, fecha: hoyIso(), origen: origen }); guardar(); };
  const ORIGEN = { devolucion: 'Desde la devolución', escribir: 'Desde Escribir', practica: 'Desde la práctica' };
  const waLink = () => 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent('Hola Margaret, soy Julián, de la mentoría. ');

  /* ---------- Instalar en el teléfono ---------- */
  const UA = navigator.userAgent;
  const ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA);
  const EN_OTRA_APP = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Line\/|; wv\)|GSA\//i.test(UA);
  const INSTALADA = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let promptInstalar = null;
  function instalar(oscuro) {
    if (INSTALADA() || (!ANDROID && !IOS && !promptInstalar)) return '';
    const caja = (txt) => '<p class="msg"' + (oscuro ? ' style="background:#2C2D55"' : '') + '>' + txt + '</p>';
    if (promptInstalar) return '<button class="btn btn-full" type="button" data-act="instalar" style="background:#606C38">' + ico('descarga') + 'Instalar la app en este teléfono</button>';
    if (EN_OTRA_APP) return caja('<strong>Estás viéndola dentro de otra app.</strong> Para instalarla, copia el enlace y ábrelo en Chrome (Android) o Safari (iPhone).');
    if (IOS) return caja('<strong>Para instalarla:</strong> en Safari, toca Compartir (el cuadrado con la flecha) y elige «Agregar a pantalla de inicio».');
    return caja('<strong>Para instalarla:</strong> en Chrome, toca ⋮ (arriba o abajo a la derecha) y elige «Instalar app». En Samsung Internet, toca ≡ abajo y elige «Agregar página a» → «Pantalla de inicio».');
  }

  /* ---------- Pantallas ---------- */
  function vEntrar() {
    return '<main class="app dark"><div class="body" style="justify-content:space-between;gap:28px;padding:calc(env(safe-area-inset-top) + 48px) 28px calc(env(safe-area-inset-bottom) + 28px)">' +
      '<div style="display:flex;flex-direction:column;gap:18px">' +
      '<img src="icons/icon-192.png" alt="" width="72" height="72" style="border-radius:18px">' +
      '<p class="eb">Mi Mundo Interno</p>' +
      '<h1 class="h1" style="font-size:38px">Tu camino, <em style="color:#B4BE92">en un solo lugar.</em></h1>' +
      '<p class="p soft" style="font-size:16px">Tus sesiones, tus tareas y lo que te escribe Margaret, siempre a mano.</p></div>' +
      '<form id="f-entrar" style="display:flex;flex-direction:column;gap:16px" novalidate>' +
      '<div><label class="lbl" for="correo">Correo</label><input class="field" id="correo" type="email" autocomplete="off" placeholder="El que usaste al inscribirte"></div>' +
      '<div><label class="lbl" for="codigo">Código de acceso</label><input class="field" id="codigo" inputmode="numeric" autocomplete="off" placeholder="El que recibiste al empezar"></div>' +
      '<button class="btn btn-full" type="submit">Entrar</button>' + instalar(true) +
      '<p class="p small soft">Versión de prueba: sirve cualquier correo y código, y no se guardan. Lo que escribas dentro no sale de este aparato.</p>' +
      '<button class="link" type="button" data-act="como-margaret" style="align-self:center">Entrar como Margaret</button>' +
      '</form></div></main>';
  }

  function vInicio() {
    const t = estadoTarea();
    const hecho = !!S.practica.dias[hoyIso()];
    const nNotas = S.notas.length;
    return '<div class="app"><header class="top dark" style="gap:12px">' +
      '<p class="eb">' + fLarga(hoy0()) + '</p><h1 class="h1">Hola, Julián</h1>' +
      '<div class="card card-dark" style="gap:6px"><div class="row" style="gap:8px;color:#B4BE92">' + ico('cal', 'width:18px;height:18px') + '<span class="eb">Próxima sesión</span></div>' +
      '<p class="h2" style="font-size:20px">' + fLarga(SESION) + ' · 19:00</p><p class="p soft small">Por Meet. El enlace aparece aquí 10 minutos antes.</p></div></header>' +
      '<div class="body">' +
      (PERSISTE ? '' : '<p class="msg">En esta vista, lo que escribes se borra al cerrarla. Instalada en el teléfono, queda guardado.</p>') +
      instalar(false) +
      '<p class="eb">Lo que toca ahora</p>' +
      '<section class="card" style="gap:12px"><div><p class="p soft small">Sesión 6</p><h2 class="h2">Lo que sientes</h2></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
      paso('ok', 'Margaret te abrió la sesión', fCorta(ABIERTA)) +
      paso('ok', 'Tarea 1 · Tu semana', fCorta(TAREA1)) +
      paso(t.dot, t.txt, t.fecha) +
      paso('off', 'Sesión del ' + DIAS[SESION.getDay()], '') + '</div>' +
      '<a class="btn btn-full" href="#' + t.r + '">' + t.boton + '</a></section>' +
      (nNotas ? '<a class="card" href="#escribir" style="flex-direction:row;align-items:center;gap:12px">' + ico('bandeja', 'color:#4C5629') +
        '<span class="grow"><span class="h3 block">Para tu sesión del ' + DIAS[SESION.getDay()] + '</span><span class="small soft block">' +
        (nNotas === 1 ? '1 cosa guardada' : nNotas + ' cosas guardadas') + '</span></span>' + ico('flecha') + '</a>' : '') +
      '<a class="card" href="#devolucion" style="flex-direction:row;align-items:center;gap:12px"><span class="avatar">MG</span>' +
      '<span class="grow"><span class="h3 block">Margaret te escribió</span><span class="small soft block">Devolución de la sesión del ' + fDia(DEV_SESION) + '</span></span>' +
      (S.devolucionLeida ? '' : '<span class="pill">Nueva</span>') + '</a>' +
      '<div class="grid2">' +
      '<a class="card" href="#practica" style="gap:8px">' + ico('brote', 'width:24px;height:24px;color:#4C5629') + '<span class="h3">Práctica de hoy</span><span class="small soft">' +
      (hecho ? 'Hecha hoy' : 'Un minuto') + ' · ' + diasHechos() + ' de 7 días</span></a>' +
      '<a class="card" href="#clase" style="gap:8px">' + ico('grupo', 'width:24px;height:24px;color:#4C5629') + '<span class="h3">Clase grupal</span><span class="small soft">' +
      cap(fDia(CLASE)) + ' · 19:00</span></a></div>' +
      pie() + '</div>' + tabs('inicio') + '</div>';
  }

  function pie() {
    return '<div class="foot"><button class="link" data-act="como-margaret">Ver como Margaret</button>' +
      '<button class="link" data-act="reiniciar">' + (ui.confirmar ? 'Toca otra vez para borrar todo' : 'Reiniciar la prueba') + '</button></div>';
  }

  function vCamino() {
    return '<div class="app"><header class="top" style="padding-bottom:14px"><p class="eb">Mi camino</p>' +
      '<h1 class="h1" style="font-size:27px">Tu camino, en el orden que necesitas</h1>' +
      '<p class="p soft small">Margaret abre cada sesión cuando es tu momento. Los temas de esta prueba son de ejemplo.</p>' +
      '<p class="p small"><strong>5 trabajadas</strong> · 1 abierta</p></header>' +
      '<div class="body" style="padding-top:4px;gap:10px">' +
      '<p class="eb">Abierta ahora</p>' +
      '<a class="card card-sage" href="#sesion" style="flex-direction:row;align-items:center;gap:12px;padding:14px 16px"><span class="dot dot-ok" style="width:32px;height:32px">06</span>' +
      '<span class="grow"><span class="h3 block">Lo que sientes</span><span class="small block" style="color:#2F3618">Sesión el ' + fDia(SESION) + '</span></span>' + ico('flecha') + '</a>' +
      '<p class="eb" style="margin-top:6px">Trabajadas</p><div class="card list">' +
      TRABAJADAS.map((s) => '<div class="li"><span class="dot dot-ok" style="width:24px;height:24px">' + ico('check', 'width:14px;height:14px') + '</span>' +
        '<span class="small soft" style="width:20px">' + n2(s[0]) + '</span><span class="grow small">' + PROGRAMA[s[0] - 1] + '</span><span class="small soft">' + fCorta(mas(s[1])) + '</span></div>').join('') +
      '</div><p class="eb" style="margin-top:6px">Por abrir</p><div class="card list">' +
      POR_ABRIR.map((n) => '<div class="li">' + ico('candado', 'width:16px;height:16px;color:#4A4C63') +
        '<span class="small soft" style="width:20px">' + n2(n) + '</span><span class="grow small soft">' + PROGRAMA[n - 1] + '</span></div>').join('') +
      '</div><p class="p small soft">Las que siguen se abren a su tiempo. Tus tareas y las devoluciones de Margaret quedan guardadas aquí, para releerlas cuando quieras.</p>' +
      '</div>' + tabs('camino') + '</div>';
  }

  function vSesion() {
    const t = S.tarea, e = estadoTarea();
    const enviadas = 1 + (t.enviada ? 1 : 0);
    const video = ui.video
      ? '<div class="video" style="flex-direction:column;gap:8px"><p class="h3">Aquí va el video de la lección</p><p class="small" style="color:#C6D3D9">Puede seguir alojado en GHL: la app solo lo muestra.</p></div>'
      : '<div class="video"><button class="play" data-act="video" aria-label="Ver la lección en video">' + PLAY + '</button><span class="small" style="position:absolute;left:14px;bottom:10px">Lección en video</span></div>';
    const t2 = t.enviada
      ? '<a class="card" href="#tarea" style="flex-direction:row;align-items:center;gap:12px"><span class="dot dot-ok">' + ico('check') + '</span><span class="grow"><span class="h3 block">Lo que sientes</span><span class="small soft block">Enviada el ' + fDia(dIso(t.enviada)) + ' · ' +
        (t.leida ? 'Margaret ya la leyó' : 'Margaret todavía no la lee') + '</span></span>' + ico('flecha') + '</a>'
      : '<a class="card card-sage" href="#tarea" style="flex-direction:row;align-items:center;gap:12px"><span class="dot dot-now" style="background:#ECE3CF">' + ico('lapiz') + '</span><span class="grow"><span class="h3 block">Lo que sientes</span><span class="small block" style="color:#2F3618">' + e.corto + '</span></span>' + ico('flecha') + '</a>';
    return '<div class="app"><header class="top slim" style="gap:6px">' + atras('camino', 'Mi camino') +
      '<p class="eb">Sesión 6 · abierta el ' + fDia(ABIERTA) + '</p><h1 class="h1" style="font-size:27px">Lo que sientes</h1></header>' +
      '<div class="body" style="padding-top:2px;gap:12px">' + video +
      '<div class="card list"><div class="li"><span class="small soft" style="width:76px">Video 1</span><span class="grow small">Qué es una emoción</span></div>' +
      '<div class="li"><span class="small soft" style="width:76px">Video 2</span><span class="grow small">Cómo aprendiste a sentir</span></div></div>' +
      '<div class="row between" style="margin-top:4px"><p class="eb">Tus tareas</p><span class="pill">' + enviadas + ' de 2 enviadas</span></div>' +
      '<div class="card" style="flex-direction:row;align-items:center;gap:12px"><span class="dot dot-ok">' + ico('check') + '</span><span class="grow"><span class="h3 block">Tu semana</span><span class="small soft block">Enviada el ' + fDia(TAREA1) + ' · Margaret ya la leyó</span></span></div>' +
      t2 +
      '<div class="card card-dark" style="gap:6px"><p class="eb">Para traer el ' + DIAS[SESION.getDay()] + '</p><p class="p">Uno de los momentos que anotaste en la práctica.</p></div>' +
      '</div>' + tabs('camino') + '</div>';
  }

  function campo(c) {
    const r = S.tarea.r;
    const ayuda = c.ayuda ? '<p class="hint">' + c.ayuda + '</p>' : '';
    if (c.tipo === 'titulo') return '<div style="margin-top:8px"><p class="h2" style="font-size:20px">' + c.texto + '</p><p class="p small soft">' + c.sub + '</p></div>';
    if (c.tipo === 'texto') return '<div><label class="lbl" for="c-' + c.id + '">' + c.q + '</label><textarea class="field area" id="c-' + c.id + '" data-campo="' + c.id + '">' + esc(r[c.id]) + '</textarea>' + ayuda + '</div>';
    if (c.tipo === 'corto') return '<div><label class="lbl" for="c-' + c.id + '">' + c.q + '</label><input class="field" id="c-' + c.id + '" data-campo="' + c.id + '" value="' + esc(r[c.id]) + '">' + ayuda + '</div>';
    if (c.tipo === 'opcion') return '<fieldset style="border:0;margin:0;padding:0"><legend class="lbl">' + c.q + '</legend><div class="opts">' +
      c.opciones.map((o) => '<label class="opt"><input type="radio" name="c-' + c.id + '" value="' + esc(o) + '" data-campo="' + c.id + '"' + (r[c.id] === o ? ' checked' : '') + '>' + o + '</label>').join('') + '</div></fieldset>';
    if (c.tipo === 'escala') return '<fieldset style="border:0;margin:0;padding:0"><legend class="lbl">' + c.q + '</legend><p class="hint" style="margin:0 0 6px">' + c.ayuda + '</p>' +
      EMOS.map((e) => { const v = r['esp_' + e[0]] != null ? r['esp_' + e[0]] : 3;
        return '<div class="rng"><label class="small" style="font-weight:600" for="c-esp_' + e[0] + '">' + e[1] + '</label><input type="range" min="1" max="5" step="1" id="c-esp_' + e[0] + '" data-campo="esp_' + e[0] + '" value="' + esc(v) + '"><output id="o-esp_' + e[0] + '">' + esc(v) + '/5</output></div>'; }).join('') + '</fieldset>';
    return '';
  }

  function respuestas() {
    const r = S.tarea.r;
    return TAREA.map((p, i) => '<section class="card" style="gap:12px"><p class="eb">Parte ' + (i + 1) + ' · ' + p.nav + '</p>' +
      p.campos.filter((c) => c.id).map((c) => {
        let a;
        if (c.tipo === 'escala') a = EMOS.some((e) => r['esp_' + e[0]] != null) ? EMOS.map((e) => e[1] + ' ' + (r['esp_' + e[0]] != null ? r['esp_' + e[0]] : '–') + '/5').join(' · ') : '';
        else a = String(r[c.id] || '').trim();
        return '<div class="qa"><p class="p small" style="font-weight:600">' + c.q + '</p>' + (a ? '<p class="a p">' + esc(a) + '</p>' : '<p class="empty p">Sin respuesta</p>') + '</div>';
      }).join('') + '</section>').join('');
  }

  function vTarea() {
    const t = S.tarea;
    if (t.enviada) {
      return '<div class="app"><header class="top slim" style="gap:8px">' + atras('sesion', 'Sesión 6') +
        '<p class="eb">Enviada el ' + fDia(dIso(t.enviada)) + '</p><h1 class="h1" style="font-size:27px">Tu tarea llegó a Margaret</h1>' +
        '<p class="p small soft">' + (t.leida ? 'Margaret ya la leyó. Lo conversan el ' + fDia(SESION) + '.' : 'La lee antes de la sesión del ' + fDia(SESION) + '.') + '</p></header>' +
        '<div class="body" style="padding-top:4px;gap:12px">' + respuestas() + '<a class="btn btn-full" href="#sesion">Volver a la sesión</a></div></div>';
    }
    const p = t.parte;
    const segs = Array.from({ length: 6 }, (_, i) => '<span class="' + (i + 1 < p ? 'ok' : i + 1 === p ? 'now' : '') + '"></span>').join('');
    const estado = '<span class="pill" id="estado" aria-live="polite">' + ico('nube') + '<span>' + (PERSISTE ? 'Guardado' : 'Guardado mientras esté abierta') + '</span></span>';
    const sub = p === 0 ? 'Antes de empezar' : p >= 7 ? 'Cierre' : 'Parte ' + p + ' de 6 · ' + TAREA[p - 1].nav;
    let cuerpo;
    if (p === 0) {
      cuerpo = '<h2 class="h2" style="font-size:25px">Antes de empezar</h2>' +
        '<p class="verso">Esta es una actividad de ejemplo, para probar cómo se responde una tarea en la app. Las preguntas reales de cada sesión las escribe Margaret.</p>' +
        '<p class="p small soft">Son seis partes. Puedes dejarla en cualquier momento: queda guardada y sigues donde quedaste.</p>' +
        '<p class="msg">En esta prueba lo que escribes queda en este aparato. En la app real se guarda en la nube: empiezas en el teléfono y sigues en el computador.</p>' +
        '<button class="btn btn-full" data-act="tarea-sig">Empezar</button>';
    } else if (p >= 7) {
      const n = PREGUNTAS.filter(respondida).length;
      cuerpo = '<h2 class="h2" style="font-size:25px">Cierre</h2>' +
        '<p class="verso">Gracias por darte este tiempo.</p>' +
        '<p class="verso">Margaret la lee antes de la sesión, y ahí la conversan.</p>' +
        '<div class="card"><p class="p">Respondiste <strong>' + n + ' de ' + PREGUNTAS.length + '</strong> preguntas.</p>' +
        (n < PREGUNTAS.length ? '<p class="p small soft">Puedes enviarla igual. Lo que quedó en blanco también se conversa.</p>' : '') + '</div>' +
        '<button class="btn btn-full" data-act="tarea-enviar">Enviar a Margaret</button>' +
        '<button class="btn btn-line btn-full" data-act="tarea-ir" data-p="1">Revisar mis respuestas</button>';
    } else {
      const parte = TAREA[p - 1];
      cuerpo = '<h2 class="h2" style="font-size:25px">' + parte.titulo + '</h2>' +
        (parte.verso.length ? '<p class="verso">' + parte.verso.join(' ') + '</p>' : '') +
        (parte.herramienta ? '<section class="card card-sage" style="gap:10px"><p class="eb">La práctica</p><p class="h2" style="font-size:19px">Un minuto para notar</p>' +
          '<p class="p">Desde hoy y hasta la sesión, detente un minuto al día y nota qué estás sintiendo. Con una palabra basta.</p>' +
          '<p class="h3">Cómo hacerlo</p><ol class="steps">' + PASOS.map((x) => '<li class="small">' + x + '</li>').join('') + '</ol>' +
          '<a class="link" href="#practica">Anotarla cada día en Práctica' + ico('flecha', 'width:16px;height:16px') + '</a></section>' : '') +
        parte.campos.map(campo).join('') +
        (parte.contencion ? '<div class="card" style="flex-direction:row;gap:12px;align-items:flex-start">' + ico('corazon', 'color:#4C5629;margin-top:1px') +
          '<p class="p small">Si algo de esto se pone pesado, puedes parar aquí. Queda guardado y lo retomas cuando quieras.</p></div>' : '') +
        '<div class="row" style="gap:10px"><button class="btn btn-line" style="flex:1 1 0" data-act="tarea-ant">Anterior</button>' +
        '<button class="btn" style="flex:1.5 1 0" data-act="tarea-sig">' + (p === 6 ? 'Terminar' : 'Siguiente parte') + '</button></div>';
    }
    return '<div class="app"><header class="top slim" style="gap:8px;border-bottom:1px solid #CFC4AA">' +
      '<div class="row between">' + atras('sesion', 'Sesión 6') + estado + '</div>' +
      '<p class="h3">Actividad de sesión · Lo que sientes</p>' +
      '<div class="seg" style="grid-template-columns:repeat(6,minmax(0,1fr))" role="img" aria-label="' + sub + '">' + segs + '</div>' +
      '<p class="p small soft">' + sub + '</p></header>' +
      '<div class="body" style="gap:16px">' + cuerpo + '</div></div>';
  }

  function listaNotas() {
    if (!S.notas.length) return '<p class="empty p">Todavía no guardas nada para la sesión.</p>';
    return '<div class="card list">' + S.notas.map((n) => '<div class="li" style="align-items:flex-start;padding:10px 0">' +
      '<span class="grow"><span class="p block" style="white-space:pre-wrap">' + esc(n.texto) + '</span><span class="small soft block">' + (ORIGEN[n.origen] || '') + ' · ' + fCorta(dIso(n.fecha)) + '</span></span>' +
      '<button class="link" style="font-size:13px" data-act="quitar" data-id="' + esc(n.id) + '">Quitar</button></div>').join('') + '</div>';
  }

  function vDevolucion() {
    return '<div class="app"><header class="top slim" style="gap:10px">' + atras('inicio', 'Inicio') +
      '<p class="eb">Devolución · sesión del ' + fDia(DEV_SESION) + '</p>' +
      '<div class="row"><span class="avatar">MG</span><div><p class="h3">Margaret Galarce</p><p class="p small soft">Sesión 5 · Tus vínculos</p></div></div></header>' +
      '<div class="body" style="padding-top:2px;gap:12px">' +
      '<article class="card" style="gap:14px">' +
      '<div style="display:flex;flex-direction:column;gap:6px"><p class="eb">Lo que vimos</p><p class="p">Miramos la discusión con tu hermano. Encontraste el momento exacto en que pasaste de querer ayudar a sentirte el que siempre pierde.</p></div>' +
      '<div class="line" style="display:flex;flex-direction:column;gap:6px;padding-top:12px"><p class="eb">Lo que me quedó</p><p class="p">Lo contaste sin justificarte. Eso es nuevo, y vale la pena que lo notes.</p></div>' +
      '<div class="line" style="display:flex;flex-direction:column;gap:6px;padding-top:12px"><p class="eb">Para estas dos semanas</p><p class="p">Te abrí la Sesión 6. Empieza por los videos y después la actividad.</p></div></article>' +
      '<section class="card card-sage" style="gap:10px"><label class="lbl" for="nota-dev" style="margin:0">Para la próxima sesión</label>' +
      '<p class="p small" style="color:#2F3618">¿Te quedó una pregunta o algo que conversar? Anótalo aquí y lo ven el ' + DIAS[SESION.getDay()] + '.</p>' +
      '<textarea class="field area" id="nota-dev" style="min-height:84px" placeholder="Escribe lo que quieras traer"></textarea>' +
      (ui.devOk ? ok('Guardado para la sesión') + '<a class="link" href="#escribir">Ver todo lo que llevas' + ico('flecha', 'width:16px;height:16px') + '</a>' : '') +
      '<button class="btn btn-full" data-act="nota" data-de="nota-dev" data-origen="devolucion" data-ok="devOk">Guardar para la sesión</button></section>' +
      '</div>' + tabs('inicio') + '</div>';
  }

  function vPractica() {
    const hoy = hoyIso(), reg = S.practica.dias[hoy];
    const celdas = semana().map((d) => {
      const k = iso(d), hecho = !!S.practica.dias[k];
      const cls = hecho ? 'dot dot-ok' : k === hoy ? 'dot dot-now' : k < hoy ? 'dot dot-miss' : 'dot dot-off';
      const txt = hecho ? 'hecha' : k === hoy ? 'hoy' : k < hoy ? 'sin práctica' : 'por venir';
      return '<div><span class="small soft">' + DIAS[d.getDay()].charAt(0).toUpperCase() + '</span><span class="' + cls + '" role="img" aria-label="' + fDia(d) + ': ' + txt + '">' +
        (hecho ? ico('check') : '') + '</span><span class="small">' + d.getDate() + '</span></div>';
    }).join('');
    const chip = (grupo, v, on) => '<button class="chip' + (on ? ' chip-on' : '') + '" aria-pressed="' + on + '" data-act="' + grupo + '" data-v="' + esc(v) + '">' + v + '</button>';
    const llevando = S.notas.some((n) => n.id === 'p-' + hoy);
    const form = reg
      ? '<section class="card" style="gap:10px"><p class="eb">Hoy</p><p class="p">Notaste <strong>' + esc(reg.emo.toLowerCase()) + '</strong>' + (reg.quien ? ', en la ' + esc(reg.quien.toLowerCase()) : '') + '.</p>' +
        '<div class="row between wrap" style="gap:8px"><button class="link" aria-pressed="' + llevando + '" data-act="llevar">' +
        '<svg class="ico" viewBox="0 0 24 24" fill="' + (llevando ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">' + P.estrella + '</svg>' +
        (llevando ? 'Lo llevas a la sesión' : 'Llevar a la sesión') + '</button><button class="link" style="color:#4A4C63;font-weight:500" data-act="cambiar">Cambiar</button></div></section>'
      : '<section class="card" style="gap:12px"><p class="h3" id="g-emo">¿Qué notaste hoy?</p><div class="chips" role="group" aria-labelledby="g-emo">' +
        EMOS.map((e) => chip('emo', e[1], ui.emo === e[1])).join('') + '</div>' +
        '<p class="h3" id="g-quien">¿En qué momento?</p><div class="chips" role="group" aria-labelledby="g-quien">' +
        ['Mañana', 'Tarde', 'Noche'].map((q) => chip('quien', q, ui.quien === q)).join('') + '</div>' +
        '<button class="btn btn-full" data-act="anotar"' + (ui.emo ? '' : ' disabled') + '>Anotar</button></section>';
    return '<div class="app"><header class="top" style="padding-bottom:12px"><p class="eb">Práctica de hoy · ' + fDia(hoy0()) + '</p>' +
      '<h1 class="h1" style="font-size:28px">Un minuto para notar</h1>' +
      '<p class="p soft">Una vez al día, detente un minuto y nota qué estás sintiendo. Con una palabra basta.</p></header>' +
      '<div class="body" style="padding-top:8px;gap:12px">' +
      '<section class="card" style="gap:12px"><div class="row between"><p class="eb">Esta semana</p><span class="small soft">' + diasHechos() + ' de 7 días</span></div><div class="week">' + celdas + '</div></section>' +
      form +
      '<details class="card"><summary>Cómo hacerlo</summary><ol class="steps">' + PASOS.map((x) => '<li class="small">' + x + '</li>').join('') + '</ol></details>' +
      '<section class="card" style="gap:8px"><div class="row">' + ico('campana', 'color:#4C5629') + '<div class="grow"><p class="h3">Recordatorio diario</p><p class="p small soft">Todos los días a las 21:00</p></div>' +
      '<button class="toggle" aria-label="Recordatorio diario" aria-pressed="' + !!S.practica.recordar + '" data-act="recordar"></button></div>' +
      '<p class="p small soft">En esta prueba no llegan avisos. Instalada desde internet, sí.</p></section>' +
      '</div>' + tabs('practica') + '</div>';
  }

  const GRABACIONES = [['Culpa y vergüenza: en qué se diferencian', -17], ['Cuando la emoción te inunda', -45]];
  function vClase() {
    const n = S.clase.preguntas.length;
    return '<div class="app"><header class="top dark" style="gap:10px"><p class="eb">Clase grupal en vivo · una vez al mes</p>' +
      '<h1 class="h1" style="font-size:25px">Fin de año en familia: por qué vuelves a sentirte de ocho años</h1>' +
      '<p class="p soft small">' + fLarga(CLASE) + ' · 19:00 · 45 minutos, con Margaret</p>' +
      (S.clase.recordar ? '<span class="pill pill-dark" style="min-height:44px;padding:0 16px">' + ico('check') + 'Te avisamos ese día a las 18:30</span>'
        : '<button class="btn" style="align-self:flex-start;background:#606C38" data-act="recordar-clase">' + ico('campana') + 'Recordármelo</button>') +
      '</header><div class="body" style="gap:12px">' +
      '<section class="card" style="gap:12px">' +
      '<div class="row" style="align-items:flex-start">' + ico('audif', 'color:#4C5629') + '<p class="p small"><strong>Solo escuchas.</strong> Nadie tiene que hablar ni prender la cámara.</p></div>' +
      '<div class="row" style="align-items:flex-start">' + ico('ojo', 'color:#4C5629') + '<p class="p small"><strong>Nadie ve quién más está.</strong> Solo se ve a Margaret.</p></div>' +
      '<div class="row" style="align-items:flex-start">' + ico('escudo', 'color:#4C5629') + '<p class="p small"><strong>Las preguntas llegan antes y sin nombre.</strong></p></div></section>' +
      '<section class="card card-sage" style="gap:10px"><label class="lbl" for="preg" style="margin:0">Tu pregunta, sin nombre</label>' +
      '<textarea class="field area" id="preg" style="min-height:76px" placeholder="Por ejemplo: ¿qué hago cuando en la cena familiar vuelvo a no decir nada?"></textarea>' +
      (ui.pregOk ? ok('Recibida. Margaret responde al final de la clase.') : '') +
      '<button class="btn btn-full" data-act="pregunta">Enviar pregunta</button>' +
      (n ? '<p class="p small" style="color:#2F3618">Enviaste ' + (n === 1 ? '1 pregunta' : n + ' preguntas') + ' para esta clase.</p>' : '') + '</section>' +
      '<p class="eb" style="margin-top:4px">Grabaciones</p><section class="card list">' +
      GRABACIONES.map((g, i) => '<div class="li" style="min-height:56px">' +
        (ui.grab === i ? '<p class="msg grow">Aquí se vería la grabación.</p>'
          : '<button class="play play-s" data-act="grab" data-i="' + i + '" aria-label="Ver ' + esc(g[0]) + '">' + PLAY + '</button><span class="grow small">' + g[0] + '</span><span class="small soft">' + fCorta(mas(g[1])) + '</span>') +
        '</div>').join('') + '</section>' +
      '</div>' + tabs('clase') + '</div>';
  }

  function vEscribir() {
    const tipo = ui.tipo;
    const opcion = (t, icono, titulo, sub) => '<button class="card' + (tipo === t ? ' card-sage' : '') + '" style="flex-direction:row;align-items:flex-start;gap:12px" aria-pressed="' + (tipo === t) + '" data-act="tipo" data-t="' + t + '">' +
      ico(icono, 'color:#4C5629;margin-top:2px') + '<span class="grow"><span class="h3 block">' + titulo + '</span><span class="small soft block">' + sub + '</span></span></button>';
    return '<div class="app"><header class="top" style="padding-bottom:12px"><p class="eb">Escribirle a Margaret</p><h1 class="h1" style="font-size:28px">¿Qué quieres contarle?</h1></header>' +
      '<div class="body" style="padding-top:6px;gap:12px">' +
      '<section class="card card-dark" style="gap:10px">' +
      '<div class="row" style="align-items:flex-start">' + ico('reloj', 'color:#B4BE92') + '<p class="p small">Margaret responde de <strong>lunes a viernes, en horario laboral</strong>.</p></div>' +
      '<div class="row" style="align-items:flex-start">' + ico('alerta', 'color:#B4BE92') + '<p class="p small">No es un canal de urgencias. Si estás en crisis, llama al <strong>*4141</strong> o al <strong>131</strong>.</p></div></section>' +
      '<p class="eb" style="margin-top:4px">Elige qué es</p>' +
      opcion('corto', 'msg', 'Un mensaje corto', 'Avisar que llegas tarde, cambiar una hora, una duda breve.') +
      (tipo === 'corto' ? '<a class="btn btn-full" href="' + waLink() + '" target="_blank" rel="noopener">Seguir por WhatsApp</a>' +
        '<p class="p small soft">Se abre WhatsApp con un saludo listo.' + (WHATSAPP_NUMERO ? '' : ' En esta prueba todavía no está el número: WhatsApp te pedirá elegir el contacto.') + '</p>' : '') +
      opcion('sesion', 'cal', 'Algo para ver en la sesión', 'Algo que te pasó, una pregunta de la tarea, algo que quieres trabajar.') +
      (tipo === 'sesion' ? '<section class="card card-sage" style="gap:10px"><label class="lbl" for="nota-esc" style="margin:0">Para tu sesión del ' + fDia(SESION) + '</label>' +
        '<textarea class="field area" id="nota-esc" style="min-height:84px" placeholder="Escribe lo que quieras traer"></textarea>' +
        (ui.escOk ? ok('Guardado. Margaret lo lee antes de la sesión.') : '') +
        '<button class="btn btn-full" data-act="nota" data-de="nota-esc" data-origen="escribir" data-ok="escOk">Guardar para la sesión</button></section>' : '') +
      '<p class="p small soft">Si dudas, guárdalo para la sesión: ahí hay tiempo para mirarlo bien.</p>' +
      '<p class="eb" style="margin-top:8px">Lo que llevas a tu sesión del ' + fDia(SESION) + '</p>' + listaNotas() +
      '</div>' + tabs('escribir') + '</div>';
  }

  /* ---------- Vista de Margaret ---------- */
  function vMargaret() {
    const t = S.tarea, h = S.panel;
    const item = (id, persona, cuando, que, accion, listo) => '<section class="card" style="gap:8px"><div class="row between"><p class="h3">' + persona + '</p><span class="small soft">' + cuando + '</span></div>' +
      '<p class="p small">' + que + '</p>' + (h[id] ? ok(listo) : '<button class="btn btn-line" style="align-self:flex-start;min-height:44px" data-act="panel" data-id="' + id + '">' + accion + '</button>') + '</section>';
    const items = [];
    if (t.enviada && !t.leida) items.push('<section class="card card-sage" style="gap:8px"><div class="row between"><p class="h3">Julián V.</p><span class="small" style="color:#2F3618">llegó el ' + fDia(dIso(t.enviada)) + '</span></div>' +
      '<p class="p small">Tarea nueva: Lo que sientes. Es la que acabas de enviar en la prueba.</p><a class="btn" style="align-self:flex-start;min-height:44px" href="#revisar">Leer la tarea</a></section>');
    items.push(item('a', 'Andrés M.', 'sesión del ' + fDia(mas(-2)), 'Falta enviarle la devolución.', 'Escribir devolución', 'Devolución enviada'));
    items.push(item('p', 'Pía R.', 'trabajó la 7 el ' + DIAS[mas(-4).getDay()], 'Abrirle la próxima sesión. Sugerida: 8 · Tus decisiones.', 'Abrir la sesión 8', 'Sesión 8 abierta. Pía ya la ve.'));
    items.push(item('s', 'Sofía L.', 'llegó ayer', 'Tarea nueva: Tu día a día.', 'Leer la tarea', 'Leída. Sofía ve que la leíste.'));
    const pend = (t.enviada && !t.leida ? 1 : 0) + ['a', 'p', 's'].filter((k) => !h[k]).length;
    const preguntas = ['¿Qué hago cuando en la cena familiar vuelvo a no decir nada?', '¿Por qué me cuesta tanto descansar en vacaciones?']
      .concat(S.clase.preguntas.map((q) => q.texto));
    const bandeja = S.notas.length
      ? '<details class="card"><summary>Julián V. · ' + (S.notas.length === 1 ? '1 cosa' : S.notas.length + ' cosas') + ' para el ' + fDia(SESION) + '</summary><div style="display:flex;flex-direction:column;gap:8px">' +
        S.notas.map((n) => '<div class="qa"><p class="a p">' + esc(n.texto) + '</p><p class="small soft p">' + (ORIGEN[n.origen] || '') + ' · ' + fCorta(dIso(n.fecha)) + '</p></div>').join('') + '</div></details>'
      : '<p class="empty p">Julián no ha dejado nada para su sesión. Pruébalo desde su vista, en Escribir.</p>';
    return '<div class="app"><header class="top dark" style="gap:10px"><div class="row between"><p class="eb">Para Margaret · ' + fDia(hoy0()) + '</p>' +
      '<button class="link" style="min-height:36px;font-size:13px" data-act="como-tomas">Ver como Julián</button></div>' +
      '<h1 class="h1">Hoy te toca</h1><div class="row wrap" style="gap:8px"><span class="pill pill-dark">' + (pend ? pend + (pend === 1 ? ' pendiente' : ' pendientes') : 'Todo al día') + '</span>' +
      '<span class="pill pill-dark">2 sesiones esta semana</span></div></header>' +
      '<div class="body" style="gap:12px">' + items.join('') +
      '<p class="eb" style="margin-top:4px">Para las próximas sesiones</p>' + bandeja +
      '<p class="eb" style="margin-top:4px">Esta semana</p><section class="card list">' +
      '<div class="li"><span class="small soft" style="width:92px">' + cap(fDia(mas(2))) + ' · 18:00</span><span class="grow small">Sofía L. · Sesión 3</span><span class="small soft">tareas 1/1</span></div>' +
      '<div class="li"><span class="small soft" style="width:92px">' + cap(fDia(SESION)) + ' · 19:00</span><span class="grow small">Julián V. · Sesión 6</span><span class="small soft">tareas ' + (1 + (t.enviada ? 1 : 0)) + '/2</span></div></section>' +
      '<p class="eb" style="margin-top:4px">Con ojo</p><section class="card" style="gap:4px"><p class="h3">Ignacio P.</p><p class="p small soft">12 días sin enviar tareas. Tiene la Sesión 4 abierta desde el ' + fCorta(mas(-12)) + '.</p></section>' +
      '<details class="card card-dark"><summary>Clase grupal · ' + fDia(CLASE) + ' · ' + preguntas.length + ' preguntas sin nombre</summary><ul class="steps">' +
      preguntas.map((q) => '<li class="small">' + esc(q) + '</li>').join('') + '</ul></details>' +
      pieMargaret() + '</div></div>';
  }
  function pieMargaret() {
    return '<div class="foot"><button class="link" data-act="como-tomas">Ver como Julián</button><button class="link" data-act="reiniciar">' +
      (ui.confirmar ? 'Toca otra vez para borrar todo' : 'Reiniciar la prueba') + '</button></div>';
  }

  function vRevisar() {
    const t = S.tarea;
    if (!t.enviada) return vMargaret();
    return '<div class="app"><header class="top slim dark" style="gap:8px">' + atras('margaret', 'Hoy te toca') +
      '<p class="eb">Julián V. · Sesión 6 · enviada el ' + fDia(dIso(t.enviada)) + '</p><h1 class="h1" style="font-size:27px">Actividad · Lo que sientes</h1></header>' +
      '<div class="body" style="gap:12px">' + respuestas() +
      (t.leida ? ok('Marcada como leída. Julián ya lo ve.') : '<button class="btn btn-full" data-act="leida">Marcar como leída</button>') + '</div></div>';
  }

  /* ---------- Rutas ---------- */
  const RUTAS = { entrar: vEntrar, inicio: vInicio, camino: vCamino, sesion: vSesion, tarea: vTarea, devolucion: vDevolucion,
    practica: vPractica, clase: vClase, escribir: vEscribir, margaret: vMargaret, revisar: vRevisar };
  const TITULOS = { entrar: 'Entrar', inicio: 'Inicio', camino: 'Mi camino', sesion: 'Sesión 6', tarea: 'Tarea', devolucion: 'Devolución',
    practica: 'Práctica', clase: 'Clase grupal', escribir: 'Escribir', margaret: 'Hoy te toca', revisar: 'Tarea de Julián' };
  const app = document.getElementById('app');
  const ruta = () => {
    const r = location.hash.slice(1);
    if (!S.entro) return 'entrar';
    if (RUTAS[r] && r !== 'entrar') return r;
    return S.rol === 'margaret' ? 'margaret' : 'inicio';
  };
  function render(arriba) {
    const r = ruta();
    if (r === 'devolucion' && !S.devolucionLeida) { S.devolucionLeida = true; guardar(); }
    const viejo = app.querySelector('.body');
    const y = viejo ? viejo.scrollTop : 0;
    app.innerHTML = RUTAS[r]();
    document.title = TITULOS[r] + ' · Mi camino';
    const b = app.querySelector('.body');
    if (b) b.scrollTop = arriba ? 0 : y;
  }
  const ir = (r) => { if (location.hash === '#' + r) render(true); else location.hash = r; };
  window.addEventListener('hashchange', () => { ui = {}; render(true); });
  const escribiendo = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalar = e; if (!escribiendo()) render(false); });
  window.addEventListener('appinstalled', () => { promptInstalar = null; if (!escribiendo()) render(false); });

  /* ---------- Acciones ---------- */
  let timerConfirmar = null, timerGuardar = null;
  const ACT = {
    'como-margaret': () => { S.entro = true; S.rol = 'margaret'; guardar(); ir('margaret'); },
    'como-tomas': () => { S.rol = 'mentorado'; guardar(); ir('inicio'); },
    reiniciar: () => {
      if (!ui.confirmar) { ui.confirmar = true; render(false); clearTimeout(timerConfirmar); timerConfirmar = setTimeout(() => { if (ui.confirmar) { ui.confirmar = false; render(false); } }, 5000); return; }
      S = inicial(); guardar(); ui = {}; ir('entrar');
    },
    instalar: () => {
      if (!promptInstalar) return;
      const p = promptInstalar; promptInstalar = null;
      p.prompt(); p.userChoice.finally(() => render(false));
    },
    video: () => { ui.video = true; render(false); },
    grab: (el) => { ui.grab = Number(el.dataset.i); render(false); },
    'tarea-sig': () => { S.tarea.parte = Math.min(S.tarea.parte + 1, 7); guardar(); render(true); },
    'tarea-ant': () => { S.tarea.parte = Math.max(S.tarea.parte - 1, 0); guardar(); render(true); },
    'tarea-ir': (el) => { S.tarea.parte = Number(el.dataset.p); guardar(); render(true); },
    'tarea-enviar': () => { S.tarea.enviada = hoyIso(); S.tarea.parte = 7; guardar(); render(true); },
    nota: (el) => {
      const ta = document.getElementById(el.dataset.de); const v = ta ? ta.value.trim() : '';
      if (!v) { if (ta) ta.focus(); return; }
      addNota(v, el.dataset.origen); ui[el.dataset.ok] = true; render(false);
    },
    quitar: (el) => { S.notas = S.notas.filter((n) => n.id !== el.dataset.id); guardar(); render(false); },
    tipo: (el) => { ui.tipo = ui.tipo === el.dataset.t ? null : el.dataset.t; ui.escOk = false; render(false); },
    emo: (el) => { ui.emo = el.dataset.v; render(false); },
    quien: (el) => { ui.quien = ui.quien === el.dataset.v ? null : el.dataset.v; render(false); },
    anotar: () => { if (!ui.emo) return; S.practica.dias[hoyIso()] = { emo: ui.emo, quien: ui.quien || '' }; guardar(); ui = {}; render(false); },
    cambiar: () => { const k = hoyIso(); delete S.practica.dias[k]; S.notas = S.notas.filter((n) => n.id !== 'p-' + k); guardar(); render(false); },
    llevar: () => {
      const k = hoyIso(), id = 'p-' + k, reg = S.practica.dias[k];
      if (S.notas.some((n) => n.id === id)) S.notas = S.notas.filter((n) => n.id !== id);
      else if (reg) addNota('Práctica del ' + fDia(hoy0()) + ': noté ' + reg.emo.toLowerCase() + (reg.quien ? ', en la ' + reg.quien.toLowerCase() : '') + '.', 'practica', id);
      guardar(); render(false);
    },
    recordar: () => { S.practica.recordar = !S.practica.recordar; guardar(); render(false); },
    'recordar-clase': () => { S.clase.recordar = true; guardar(); render(false); },
    pregunta: () => {
      const ta = document.getElementById('preg'); const v = ta ? ta.value.trim() : '';
      if (!v) { if (ta) ta.focus(); return; }
      S.clase.preguntas.push({ texto: v, fecha: hoyIso() }); guardar(); ui.pregOk = true; render(false);
    },
    panel: (el) => { S.panel[el.dataset.id] = true; guardar(); render(false); },
    leida: () => { S.tarea.leida = hoyIso(); guardar(); render(false); }
  };

  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || !app.contains(el)) return;
    const f = ACT[el.dataset.act];
    if (f) { e.preventDefault(); f(el); }
  });
  app.addEventListener('submit', (e) => {
    if (e.target.id !== 'f-entrar') return;
    e.preventDefault();
    S.entro = true; S.rol = 'mentorado'; guardar(); ir('inicio');
  });
  const alEscribir = (e) => {
    const el = e.target; const id = el.dataset && el.dataset.campo;
    if (!id) return;
    if (el.type === 'radio' && !el.checked) return;
    S.tarea.r[id] = el.type === 'range' ? Number(el.value) : el.value;
    if (el.type === 'range') { const o = document.getElementById('o-' + id); if (o) o.textContent = el.value + '/5'; }
    const est = document.querySelector('#estado span');
    if (est) est.textContent = 'Guardando…';
    clearTimeout(timerGuardar);
    timerGuardar = setTimeout(() => { guardar(); const s = document.querySelector('#estado span'); if (s) s.textContent = PERSISTE ? 'Guardado' : 'Guardado mientras esté abierta'; }, 600);
  };
  app.addEventListener('input', alEscribir);
  app.addEventListener('change', alEscribir);
  window.addEventListener('pagehide', guardar);

  render(true);

  /* Funciona sin conexión solo cuando la app se abre desde internet (https) y no dentro de otra página. */
  try {
    if ('serviceWorker' in navigator && window.self === window.top && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  } catch (e) { /* sin modo sin conexión */ }
})();
