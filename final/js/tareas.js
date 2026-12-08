/* Mi camino · cómo se dibuja una tarea a partir de su contenido (tabla «tareas», campo «partes»).
   Tipos de campo: titulo · nota · texto · corto · opcion · escala.
   Ejemplo de parte: { nav, titulo, verso: [..], contencion: true, campos: [{ tipo: 'texto', id: 'p1', q: '¿…?', ayuda: '…' }] } */
import { esc, ico } from './util.js';

export const TIPOS = ['titulo', 'nota', 'texto', 'corto', 'opcion', 'escala'];
export const preguntas = (tarea) => (tarea.partes || []).reduce((a, p) => a.concat((p.campos || []).filter((c) => c.id)), []);
export const respondida = (c, datos) => {
  const v = datos ? datos[c.id] : null;
  if (c.tipo === 'escala') return !!v && typeof v === 'object' && Object.keys(v).length > 0;
  return String(v == null ? '' : v).trim() !== '';
};
export const cuantasRespondidas = (tarea, datos) => preguntas(tarea).filter((c) => respondida(c, datos)).length;

/** Estado de una tarea para quien se mentorea. */
export function estadoTarea(tarea, r) {
  const n = (tarea.partes || []).length;
  if (r && r.enviada_at) return { hecha: true, corto: r.leida_at ? 'Enviada · Margaret ya la leyó' : 'Enviada · Margaret todavía no la lee' };
  if (!r || (!r.parte && !cuantasRespondidas(tarea, r.datos))) return { hecha: false, corto: 'Sin empezar', boton: 'Empezar la tarea' };
  if (r.parte > n) return { hecha: false, corto: 'Lista para enviar', boton: 'Enviar la tarea' };
  return { hecha: false, corto: 'Vas en la parte ' + Math.max(1, r.parte) + ' de ' + n, boton: 'Seguir con la tarea' };
}

/** Un campo para responder. */
export function campo(c, datos, soloLectura) {
  const v = datos ? datos[c.id] : null;
  const ayuda = c.ayuda ? '<p class="hint">' + esc(c.ayuda) + '</p>' : '';
  const dis = soloLectura ? ' disabled' : '';
  if (c.tipo === 'titulo') return '<div style="margin-top:8px"><p class="h2" style="font-size:20px">' + esc(c.texto) + '</p>' + (c.sub ? '<p class="p small soft">' + esc(c.sub) + '</p>' : '') + '</div>';
  if (c.tipo === 'nota') return '<p class="msg">' + esc(c.texto) + '</p>';
  if (c.tipo === 'texto') return '<div><label class="lbl" for="c-' + esc(c.id) + '">' + esc(c.q) + '</label><textarea class="field area" id="c-' + esc(c.id) + '" data-campo="' + esc(c.id) + '"' + dis + '>' + esc(v) + '</textarea>' + ayuda + '</div>';
  if (c.tipo === 'corto') return '<div><label class="lbl" for="c-' + esc(c.id) + '">' + esc(c.q) + '</label><input class="field" id="c-' + esc(c.id) + '" data-campo="' + esc(c.id) + '" value="' + esc(v) + '"' + dis + '>' + ayuda + '</div>';
  if (c.tipo === 'opcion') return '<fieldset class="fs"><legend class="lbl">' + esc(c.q) + '</legend>' + ayuda + '<div class="opts">' +
    (c.opciones || []).map((o) => '<label class="opt"><input type="radio" name="c-' + esc(c.id) + '" value="' + esc(o) + '" data-campo="' + esc(c.id) + '"' + (v === o ? ' checked' : '') + dis + '>' + esc(o) + '</label>').join('') + '</div></fieldset>';
  if (c.tipo === 'escala') {
    const min = c.min || 1, max = c.max || 5, val = v && typeof v === 'object' ? v : {};
    return '<fieldset class="fs"><legend class="lbl">' + esc(c.q) + '</legend>' + (c.ayuda ? '<p class="hint" style="margin:0 0 6px">' + esc(c.ayuda) + '</p>' : '') +
      (c.items || []).map((it, i) => { const x = val[it] != null ? val[it] : Math.round((min + max) / 2);
        return '<div class="rng"><label class="small" style="font-weight:600" for="c-' + esc(c.id) + '-' + i + '">' + esc(it) + '</label>' +
          '<input type="range" min="' + min + '" max="' + max + '" step="1" id="c-' + esc(c.id) + '-' + i + '" data-campo="' + esc(c.id) + '" data-item="' + esc(it) + '" value="' + esc(x) + '"' + dis + '>' +
          '<output id="o-' + esc(c.id) + '-' + i + '">' + esc(x) + '/' + max + '</output></div>'; }).join('') + '</fieldset>';
  }
  return '';
}

/** Todas las respuestas, parte por parte (para releer o para que Margaret las lea). */
export function respuestas(tarea, datos) {
  return (tarea.partes || []).map((p, i) => '<section class="card" style="gap:12px"><p class="eb">Parte ' + (i + 1) + ' · ' + esc(p.nav || p.titulo || '') + '</p>' +
    ((p.campos || []).filter((c) => c.id).map((c) => {
      let a = '';
      if (c.tipo === 'escala') { const v = (datos || {})[c.id]; a = v && typeof v === 'object' ? (c.items || []).map((it) => it + ' ' + (v[it] != null ? v[it] : '–') + '/' + (c.max || 5)).join(' · ') : ''; }
      else a = String((datos || {})[c.id] == null ? '' : datos[c.id]).trim();
      return '<div class="qa"><p class="p small" style="font-weight:600">' + esc(c.q) + '</p>' + (a ? '<p class="a p">' + esc(a) + '</p>' : '<p class="empty p">Sin respuesta</p>') + '</div>';
    }).join('') || '<p class="empty p">Esta parte no tiene preguntas.</p>') + '</section>').join('');
}

/** Vista previa de la tarea completa, sin responder (para el Panel). */
export function vistaPrevia(tarea) {
  return '<section class="card" style="gap:10px"><p class="eb">Antes de empezar</p><p class="verso">' + esc(tarea.intro || '') + '</p></section>' +
    (tarea.partes || []).map((p, i) => '<section class="card" style="gap:14px"><p class="eb">Parte ' + (i + 1) + ' de ' + tarea.partes.length + ' · ' + esc(p.nav || '') + '</p>' +
      '<h2 class="h2">' + esc(p.titulo || '') + '</h2>' + ((p.verso || []).length ? '<p class="verso">' + esc(p.verso.join(' ')) + '</p>' : '') +
      (p.campos || []).map((c) => campo(c, {}, true)).join('') +
      (p.contencion ? contencion() : '') + '</section>').join('');
}
export const contencion = () => '<div class="card" style="flex-direction:row;gap:12px;align-items:flex-start">' + ico('corazon', 'color:#4C5629;margin-top:1px') +
  '<p class="p small">Si algo de esto se pone pesado, puedes parar aquí. Queda guardado y lo retomas cuando quieras.</p></div>';

/** Revisa que el contenido de una tarea tenga la forma correcta. Devuelve una lista de problemas (vacía si está bien). */
export function validar(partes) {
  const err = [];
  if (!Array.isArray(partes)) return ['El contenido tiene que ser una lista de partes: [ {…}, {…} ]'];
  const ids = new Set();
  partes.forEach((p, i) => {
    const P = 'Parte ' + (i + 1) + ': ';
    if (!p || typeof p !== 'object') { err.push(P + 'no es un bloque {…}'); return; }
    if (!p.titulo) err.push(P + 'falta «titulo»');
    if (!Array.isArray(p.campos)) { err.push(P + 'falta la lista «campos»'); return; }
    p.campos.forEach((c, j) => {
      const C = P + 'campo ' + (j + 1) + ': ';
      if (!TIPOS.includes(c.tipo)) err.push(C + 'el tipo tiene que ser uno de: ' + TIPOS.join(', '));
      if (['texto', 'corto', 'opcion', 'escala'].includes(c.tipo)) {
        if (!c.id) err.push(C + 'falta «id»'); else if (ids.has(c.id)) err.push(C + 'el id «' + c.id + '» está repetido'); else ids.add(c.id);
        if (!c.q) err.push(C + 'falta la pregunta «q»');
      }
      if (c.tipo === 'opcion' && !(Array.isArray(c.opciones) && c.opciones.length)) err.push(C + 'faltan las «opciones»');
      if (c.tipo === 'escala' && !(Array.isArray(c.items) && c.items.length)) err.push(C + 'faltan los «items»');
      if ((c.tipo === 'titulo' || c.tipo === 'nota') && !c.texto) err.push(C + 'falta «texto»');
    });
  });
  return err;
}
