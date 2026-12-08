/* Mi camino · lo que comparten la cara del mentorado y el Panel: estado, registro de pantallas y acciones. */
import api from './api.js';
import CONFIG from '../config.js';
import { esc, ico } from './util.js';
export { api, CONFIG };

export const estado = { yo: null, ui: {}, cargando: false };
export const RUTAS = {};   // nombre de la pantalla → async (parámetros) => html
export const TITULOS = {}; // nombre de la pantalla → título de la pestaña
export const ACT = {};     // data-act="…" → async (elemento) => void
export const FORM = {};    // <form data-form="…"> → async (datos, formulario) => void
export const app = { render: async () => {}, ir: () => {} };
export const ui = () => estado.ui;
export const esPrueba = api.modo === 'prueba';

/* Aviso breve arriba de la pantalla (guardado, error…). */
let timerAviso = null;
export function avisar(texto, tipo) {
  const el = document.getElementById('aviso');
  if (!el) return;
  el.className = 'aviso' + (tipo === 'error' ? ' aviso-error' : '') + ' aviso-on';
  el.innerHTML = (tipo === 'error' ? ico('alerta') : ico('check')) + '<span>' + esc(texto) + '</span>';
  clearTimeout(timerAviso);
  timerAviso = setTimeout(() => { el.className = 'aviso'; }, tipo === 'error' ? 5000 : 2600);
}
export const mensajeError = (e) => {
  const m = (e && e.message) || String(e || '');
  if (m === 'no_habilitado') return 'Ese correo no está habilitado. Revisa que sea el mismo que le diste a Margaret.';
  if (m === 'codigo_malo') return 'El código no coincide. Revísalo o pide uno nuevo.';
  if (/fetch|network|Failed to/i.test(m)) return 'No hay conexión. Revisa internet e inténtalo de nuevo.';
  return m || 'Algo falló. Inténtalo de nuevo.';
};

/** Barra de pestañas. lista: [[ruta, icono, texto], …] */
export const barra = (lista, on) => '<nav class="tabs" style="grid-template-columns:repeat(' + lista.length + ',minmax(0,1fr))" aria-label="Secciones">' +
  lista.map((t) => '<a class="tab' + (t[0] === on ? ' tab-on" aria-current="page' : '') + '" href="#' + t[0] + '">' + ico(t[1]) + t[2] + '</a>').join('') + '</nav>';

/** Confirmación en dos toques para acciones que no se deshacen. */
export function confirmar(clave, el) {
  const u = estado.ui;
  if (u.confirmar === clave) { u.confirmar = null; return true; }
  u.confirmar = clave;
  setTimeout(() => { if (estado.ui.confirmar === clave) { estado.ui.confirmar = null; app.render(false); } }, 5000);
  app.render(false);
  return false;
}
export const textoConfirmar = (clave, normal, otra) => estado.ui.confirmar === clave ? (otra || 'Toca otra vez para confirmar') : normal;

/* ---------- Estado del camino (se usa en las dos caras) ---------- */
/** La sesión abierta más reciente que todavía no se trabaja. */
export const actualDe = (aperturas) => aperturas.filter((a) => !a.trabajada_at).sort((a, b) => b.abierta_at.localeCompare(a.abierta_at))[0] || null;
/** ¿Se puede entrar ya a la sesión en vivo? Desde 10 minutos antes hasta 2 horas después. */
export const enVentana = (fecha) => { if (!fecha) return false; const t = new Date(fecha).getTime(), a = Date.now(); return a >= t - 10 * 60e3 && a <= t + 120 * 60e3; };
export const primerNombre = (n) => String(n || '').trim().split(/\s+/)[0] || '';
