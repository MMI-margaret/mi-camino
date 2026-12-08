/* Mi camino · contenido de EJEMPLO para el modo de prueba.
   Esta carpeta puede quedar pública: aquí no van las tareas reales, los títulos del programa ni el número de sesiones.
   El contenido real vive en la base de datos (Supabase), nunca en el código. */

const T = (id, q, ayuda) => ({ tipo: 'texto', id, q, ayuda: ayuda || '' });
const tareaCorta = (titulo, intro, preguntas) => ({
  titulo, intro,
  partes: [{ nav: 'Tus respuestas', titulo, verso: [intro], campos: preguntas.map((q, i) => T('p' + (i + 1), q)) }]
});

export const EMOCIONES = ['Alegría', 'Tristeza', 'Miedo', 'Rabia', 'Vergüenza'];
export const MOMENTOS = ['Mañana', 'Tarde', 'Noche'];

/* Programa de ejemplo. Cada sesión: título, descripción, qué traer, videos, tareas y práctica. */
export const PROGRAMA = [
  { titulo: 'Tu punto de partida', descripcion: 'Dónde estás hoy y qué te trajo hasta aquí.',
    traer: 'Una situación reciente que te gustaría entender mejor.',
    videos: [['Bienvenida', 6], ['Cómo trabajar entre sesiones', 9]],
    tareas: [tareaCorta('Tu punto de partida', 'Unas preguntas para empezar. Responde con lo primero que aparezca.',
      ['¿Qué te hizo buscar este proceso ahora?', '¿Qué te gustaría que fuera distinto en tres meses?'])] },
  { titulo: 'Tu historia', descripcion: 'Una mirada a la casa donde creciste, sin buscar culpables.',
    traer: 'Un recuerdo de tu infancia que vuelve seguido.',
    videos: [['La casa donde creciste', 11], ['Lo que aprendiste sin que nadie te lo dijera', 10]],
    tareas: [tareaCorta('Tu historia', 'Una mirada hacia atrás. Si algo pesa, puedes parar y seguir después.',
      ['¿Cómo era un día común en tu casa cuando eras niño o niña?', '¿Qué se esperaba de ti?'])] },
  { titulo: 'Tu día a día', descripcion: 'Los momentos del día en que más te cuesta.',
    traer: 'El momento del día que más se repitió en tu práctica.',
    videos: [['Tus momentos difíciles', 8], ['Pequeños cambios', 7]],
    tareas: [tareaCorta('Tu día a día', 'Mira una semana común, sin juzgarla.',
      ['¿En qué momento del día te sientes con menos energía?', '¿Qué haces cuando llega ese momento?'])],
    practica: { nombre: 'Tu momento del día', descripcion: 'Cada noche, anota cómo llegaste al final del día.',
      pasos: ['Antes de dormir, piensa en el momento más pesado del día.', 'Elige la palabra que mejor lo describe.', 'No hace falta explicarlo.'],
      opciones: ['Tranquilidad', 'Cansancio', 'Prisa', 'Tensión'], momentos: MOMENTOS } },
  { titulo: 'Tu cuerpo', descripcion: 'Cómo avisa el cuerpo antes de que lo notes.',
    traer: 'Una señal del cuerpo que hayas notado esta semana.',
    videos: [['El cuerpo avisa', 12], ['Volver al cuerpo', 9]],
    tareas: [tareaCorta('Tu cuerpo', 'Tres preguntas sobre lo que sientes en el cuerpo.',
      ['¿Dónde sientes la tensión cuando algo te preocupa?', '¿Qué te ayuda a soltarla?', '¿Cuándo fue la última vez que te sentiste en calma?'])] },
  { titulo: 'Tus vínculos', descripcion: 'Lo que se repite con las personas que quieres.',
    traer: 'Una conversación que te dejó pensando.',
    videos: [['Lo que se repite', 10], ['Mirar sin culparte', 8]],
    tareas: [tareaCorta('Tus vínculos', 'Ahora, hacia afuera.',
      ['¿Con quién te resulta más fácil ser como eres?', '¿Qué se repite en tus discusiones?'])] },
  { titulo: 'Lo que sientes', descripcion: 'Qué hace cada emoción y qué haces tú con ella.',
    traer: 'Uno de los momentos que anotaste en la práctica.',
    videos: [['Qué es una emoción', 12], ['Cómo aprendiste a sentir', 14]],
    tareas: [
      tareaCorta('Tu semana', 'Una mirada rápida a tu semana antes de empezar con los videos.', ['¿Qué fue lo más importante de tu semana?']),
      { titulo: 'Lo que sientes', intro: 'Una actividad de ejemplo, para probar cómo se responde una tarea en la app. Las preguntas reales de cada sesión las escribe Margaret.',
        partes: [
          { nav: 'Tu foto', titulo: 'Cómo estás hoy', verso: ['Una foto rápida de cómo te llevas hoy con cinco emociones.', 'Responde sin pensarlo mucho.'],
            campos: [
              { tipo: 'escala', id: 'facil', q: '¿Qué tan fácil te resulta mostrar cada una?', ayuda: '1 = me cuesta mucho · 5 = me sale natural.', items: EMOCIONES, min: 1, max: 5 },
              { tipo: 'opcion', id: 'cuando', q: '¿Cómo te das cuenta, casi siempre, de lo que sientes?',
                opciones: ['Primero lo noto en el cuerpo', 'Por lo que termino haciendo', 'Cuando alguien me lo dice', 'Me cuesta darme cuenta'] },
              T('menos', '¿Cuál te costó más puntuar? ¿Por qué crees que fue esa?')
            ] },
          { nav: 'Una por una', titulo: 'Una pregunta para cada emoción', verso: ['Cinco preguntas cortas. Responde las que quieras.'],
            campos: [
              { tipo: 'titulo', texto: 'Alegría', sub: 'Lo bueno también cuenta.' }, T('ale', '¿Qué te dio alegría esta semana, aunque haya sido algo pequeño?'),
              { tipo: 'titulo', texto: 'Tristeza', sub: 'Cuando algo se pierde o duele.' }, T('tri', '¿A quién buscas cuando estás triste?'),
              { tipo: 'titulo', texto: 'Miedo', sub: 'Cuando algo parece una amenaza.' }, T('mie', '¿Qué te preocupa en estos días?'),
              { tipo: 'titulo', texto: 'Vergüenza', sub: 'Cuando sientes que te miran.' }, T('ver', '¿En qué situación la sentiste por última vez?'),
              { tipo: 'titulo', texto: 'Rabia', sub: 'Cuando algo te parece injusto.' }, T('rab', '¿Qué haces con tu rabia cuando aparece?')
            ] },
          { nav: 'Tu origen', titulo: 'De dónde viene', contencion: true, verso: ['Una mirada hacia atrás, sin buscar culpables.'],
            campos: [
              T('casa', 'Cuando eras niño o niña, ¿cómo se celebraban las cosas buenas en tu casa?'),
              T('adultos', '¿Qué hacían los adultos de tu casa cuando lo pasaban mal?', 'Si no lo recuerdas, escríbelo igual.')
            ] },
          { nav: 'La práctica', titulo: 'Esta semana: un minuto para notar', verso: ['Anota un solo momento: el que quieras traer a la sesión.'],
            campos: [
              { tipo: 'nota', texto: 'La práctica de esta sesión se anota cada día en la pestaña Práctica.' },
              T('mom', '¿Dónde estabas y qué estabas haciendo?', 'Una o dos líneas bastan.'),
              { tipo: 'corto', id: 'palabra', q: 'Lo que notaste, en una palabra' }
            ] },
          { nav: 'Lo que te llevas', titulo: 'Lo que te llevas', verso: [], campos: [T('llevas', '¿Qué te llevas de esta actividad?')] }
        ] }
    ],
    practica: { nombre: 'Un minuto para notar', descripcion: 'Una vez al día, detente un minuto y nota qué estás sintiendo. Con una palabra basta.',
      pasos: ['Elige un momento fijo del día: al despertar, en el auto o antes de dormir.', 'Respira tres veces y pregúntate: ¿qué estoy sintiendo ahora?',
        'Busca una palabra. Si no aparece la exacta, la más cercana sirve.', 'No tienes que cambiar nada. Basta con notarlo.'],
      opciones: EMOCIONES, momentos: MOMENTOS } },
  { titulo: 'Tus límites', descripcion: 'Un límite habla de lo que tú vas a hacer, no de lo que el otro debe cambiar.',
    traer: 'Una situación en la que dijiste que sí queriendo decir que no.',
    videos: [['Qué es un límite', 11], ['Decirlo con calma', 9]],
    tareas: [tareaCorta('Tus límites', 'Piensa en una situación concreta.',
      ['¿Qué te cuesta más decir en voz alta?', 'Si pusieras ese límite, ¿qué harías tú distinto?'])] },
  { titulo: 'Tus decisiones', descripcion: 'Elegir desde ti, no desde el miedo.',
    traer: 'Una decisión que tengas pendiente.',
    videos: [['Elegir desde ti', 10], ['Lo que te llevas', 8]],
    tareas: [tareaCorta('Tus decisiones', 'Para cerrar esta etapa.',
      ['¿Qué decisión has ido postergando?', '¿Qué cambió en ti desde que empezaste?'])] }
];

/* Respuestas de ejemplo para las tareas que las personas de la prueba ya enviaron. */
export const RESPUESTA_EJEMPLO = {
  p1: 'Me di cuenta de que llego a la casa con la cabeza todavía en el trabajo.',
  p2: 'Quiero poder conversar sin terminar a la defensiva.',
  p3: 'Cuando me siento en el auto antes de bajar.'
};

/* Personas de la prueba (nombres revisados: no coinciden con nadie real). */
export const PERSONAS = [
  { k: 'm', nombre: 'Margaret Galarce', correo: 'margaret@ejemplo.test', rol: 'profesional', inicio: -400 },
  { k: 'j', nombre: 'Julián V.', correo: 'julian@ejemplo.test', inicio: -75 },
  { k: 's', nombre: 'Sofía L.', correo: 'sofia@ejemplo.test', inicio: -30 },
  { k: 'a', nombre: 'Andrés M.', correo: 'andres@ejemplo.test', inicio: -45 },
  { k: 'p', nombre: 'Pía R.', correo: 'pia@ejemplo.test', inicio: -110 },
  { k: 'i', nombre: 'Ignacio P.', correo: 'ignacio@ejemplo.test', inicio: -40 },
  { k: 'd', nombre: 'Diego S.', correo: 'diego@ejemplo.test', inicio: -1, nunca: true },
  { k: 'r', nombre: 'Rodrigo F.', correo: 'rodrigo@ejemplo.test', inicio: -200, termino: -20, estado: 'cerrada' }
];
