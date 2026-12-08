/* Mi camino · utilidades comunes: textos seguros, fechas, íconos y piezas de interfaz. */

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
export const n2 = (n) => String(n).padStart(2, '0');
export const iniciales = (nombre) => String(nombre || '?').trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');

/* ---------- Fechas ---------- */
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const mas = (n, base) => { const d = base ? new Date(base) : hoy0(); d.setDate(d.getDate() + n); return d; };
/** Fecha local AAAA-MM-DD (para la práctica diaria). */
export const isoDia = (d) => d.getFullYear() + '-' + n2(d.getMonth() + 1) + '-' + n2(d.getDate());
export const hoyIso = () => isoDia(new Date());
export const deDia = (s) => { const p = String(s).slice(0, 10).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
/** Acepta Date, marca de tiempo ISO o fecha AAAA-MM-DD. */
export const aFecha = (x) => x instanceof Date ? x : (/^\d{4}-\d{2}-\d{2}$/.test(String(x)) ? deDia(x) : new Date(x));
export const fLarga = (x) => { const d = aFecha(x); return cap(DIAS[d.getDay()]) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
export const fCorta = (x) => { const d = aFecha(x); return d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3); };
export const fDia = (x) => { const d = aFecha(x); return DIAS[d.getDay()] + ' ' + d.getDate(); };
export const fMes = (x) => { const d = aFecha(x); return d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); };
export const hora = (x) => { const d = aFecha(x); return n2(d.getHours()) + ':' + n2(d.getMinutes()); };
export const diasDesde = (x) => Math.floor((hoy0() - (() => { const d = aFecha(x); const c = new Date(d); c.setHours(0, 0, 0, 0); return c; })()) / 864e5);
/** Para <input type="datetime-local">. */
export const aLocalInput = (x) => { if (!x) return ''; const d = aFecha(x); return isoDia(d) + 'T' + n2(d.getHours()) + ':' + n2(d.getMinutes()); };
export const deLocalInput = (s) => s ? new Date(s).toISOString() : null;
export const cuando = (x) => {
  const n = diasDesde(x);
  if (n === 0) return 'hoy';
  if (n === 1) return 'ayer';
  if (n > 1 && n < 7) return 'el ' + DIAS[aFecha(x).getDay()];
  if (n === -1) return 'mañana';
  return 'el ' + fCorta(x);
};

/* ---------- Íconos (trazo de 1,8, en línea con la marca) ---------- */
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
  arriba: '<path d="M6 15l6-6 6 6"/>',
  abajo: '<path d="M6 9l6 6 6-6"/>',
  descarga: '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
  nube: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/><path d="M9.5 13.5l2 2 3.5-3.5"/>',
  corazon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  campana: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  estrella: '<path d="M12 4l2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.8z"/>',
  bandeja: '<path d="M4 13l2.5-7h11L20 13v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>',
  persona: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  personas: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.4 5 2.8 5 5.8"/>',
  libro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23"/><path d="M20 18v4H6.5"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
  tarea: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  basura: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  salir: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',
  llave: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  ojo: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/>',
  pausa: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>'
};
export const ico = (n, st) => '<svg class="ico" ' + (st ? 'style="' + st + '" ' : '') + 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
export const PLAY = '<svg class="ico" style="width:20px;height:20px;margin-left:3px" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
export const ESTRELLA = (llena) => '<svg class="ico" viewBox="0 0 24 24" fill="' + (llena ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">' + P.estrella + '</svg>';

/* ---------- Piezas de interfaz ---------- */
export const atras = (r, t, oscuro) => '<a class="back" href="#' + r + '">' + ico('atras') + esc(t) + '</a>';
export const ok = (t) => '<span class="pill pill-arena" role="status">' + ico('check') + esc(t) + '</span>';
export const pill = (t, cls) => '<span class="pill' + (cls ? ' ' + cls : '') + '">' + esc(t) + '</span>';
export const vacio = (t) => '<p class="empty p">' + esc(t) + '</p>';
/** Fila de lista que se toca y lleva a otra pantalla. */
export const fila = (href, izq, titulo, sub, der) => '<a class="li li-link" href="#' + href + '">' + (izq || '') +
  '<span class="grow"><span class="small block" style="font-weight:600">' + titulo + '</span>' + (sub ? '<span class="small soft block">' + sub + '</span>' : '') + '</span>' +
  (der || '') + ico('flecha', 'width:18px;height:18px;color:#4A4C63') + '</a>';
export const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
