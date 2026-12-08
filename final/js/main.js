/* Mi camino · arranque: elige la pantalla según quién entró y conecta los toques, formularios y el modo sin conexión. */
import { api, estado, RUTAS, TITULOS, ACT, FORM, app, avisar, mensajeError } from './comun.js';
import { vConsentimiento, vBloqueada, inst, RUTAS_MENTORADO, tareaEscribiendo } from './mentorado.js';
import { RUTAS_PANEL } from './panel.js';
import { esc, ico } from './util.js';

const raiz = document.getElementById('app');
let turno = 0, saltarReinicio = false;

function leerHash() {
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch (e) { /* queda como está */ }
  const [ruta, ancla] = h.split('#');
  const partes = ruta.split('/').filter(Boolean);
  return { nombre: partes[0] || '', params: partes.slice(1), ancla };
}

const vError = (e) => '<main class="app"><div class="body" style="padding-top:calc(env(safe-area-inset-top) + 40px)"><p class="eb">Mi camino</p>' +
  '<h1 class="h1" style="font-size:26px">No se pudo cargar esta pantalla</h1><p class="p soft">' + esc(mensajeError(e)) + '</p>' +
  '<button class="btn" data-act="reintentar">Intentar de nuevo</button><button class="link" data-act="salir">Salir</button></div></main>';
ACT.reintentar = async () => { await render(true); };

async function render(arriba) {
  const mio = ++turno, yo = estado.yo;
  let { nombre, params, ancla } = leerHash(), html, titulo;
  try {
    if (!yo) { nombre = 'entrar'; html = await RUTAS.entrar(); }
    else if (yo.estado !== 'activa') { html = await vBloqueada(); titulo = 'Mi camino'; }
    else if (!yo.consentimiento_at && yo.rol !== 'profesional') { html = await vConsentimiento(); titulo = 'Antes de empezar'; }
    else {
      const permitidas = yo.rol === 'profesional' ? RUTAS_PANEL : RUTAS_MENTORADO;
      if (!permitidas.includes(nombre)) { nombre = yo.rol === 'profesional' ? 'hoy' : 'inicio'; params = []; }
      html = await RUTAS[nombre](...params);
    }
  } catch (e) { console.error(e); html = vError(e); }
  if (mio !== turno) return; // llegó otra navegación mientras cargaba
  const viejo = raiz.querySelector('.body'), y = viejo ? viejo.scrollTop : 0;
  raiz.innerHTML = html;
  const t = titulo || TITULOS[nombre] || 'Mi camino';
  document.title = t === 'Mi camino' ? t : t + ' · Mi camino';
  const b = raiz.querySelector('.body');
  if (ancla) { const el = document.getElementById(ancla); if (el) { el.scrollIntoView({ block: 'start' }); return; } }
  if (b) b.scrollTop = arriba ? 0 : y;
  if (arriba) { const h1 = raiz.querySelector('h1'); if (h1 && document.activeElement === document.body) { h1.setAttribute('tabindex', '-1'); } }
}
app.render = render;
/** Ir a otra pantalla. conservar: no borrar el estado de la pantalla (lo que se estaba escribiendo). */
app.ir = (ruta, arriba, conservar) => {
  if (!conservar) estado.ui = {};
  const destino = ruta ? '#' + ruta : '';
  if (location.hash === destino || (!ruta && (location.hash === '' || location.hash === '#'))) { render(arriba !== false); return; }
  saltarReinicio = true;
  location.hash = ruta || '';
};
window.addEventListener('hashchange', () => { if (!saltarReinicio) estado.ui = {}; saltarReinicio = false; render(true); });

/* ---------- Toques ---------- */
raiz.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || !raiz.contains(el) || el.disabled) return;
  const f = ACT[el.dataset.act];
  if (!f) return;
  if (el.tagName !== 'INPUT') e.preventDefault();
  try { await f(el, e); } catch (err) { console.error(err); avisar(mensajeError(err), 'error'); }
});

/* ---------- Formularios ---------- */
raiz.addEventListener('submit', async (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const f = FORM[form.dataset.form];
  if (!f) return;
  const datos = Object.fromEntries(new FormData(form).entries());
  const accion = e.submitter ? e.submitter.value : '';
  form.classList.add('cargando');
  try { await f(datos, form, accion); } catch (err) { console.error(err); avisar(mensajeError(err), 'error'); }
  finally { form.classList.remove('cargando'); }
});

/* ---------- Escribir (tareas) y el código de 6 números ---------- */
const alEscribir = (e) => {
  const el = e.target;
  if (tareaEscribiendo(el)) return;
  if (el.id === 'codigo' && e.type === 'input') {
    const v = el.value.replace(/\D/g, '').slice(0, 6);
    if (v !== el.value) el.value = v;
    if (v.length === 6) el.form.requestSubmit();
  }
};
raiz.addEventListener('input', alEscribir);
raiz.addEventListener('change', alEscribir);

/* ---------- Instalar en el teléfono ---------- */
const escribiendo = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); inst.prompt = e; if (!escribiendo()) render(false); });
window.addEventListener('appinstalled', () => { inst.prompt = null; if (!escribiendo()) render(false); });

/* ---------- Arranque ---------- */
(async () => {
  try { estado.yo = await api.yoActual(); } catch (e) { estado.yo = null; }
  if (estado.yo && api.registrarAcceso) api.registrarAcceso().catch(() => {});
  if (api.alCambiarSesion) api.alCambiarSesion(async (yo) => { estado.yo = yo; estado.ui = {}; await render(true); });
  await render(true);
})();

/* Sin conexión: solo cuando se abre desde internet (https) o desde este computador. */
try {
  if ('serviceWorker' in navigator && window.self === window.top && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
} catch (e) { /* sin modo sin conexión */ }
