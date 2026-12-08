/* Elige con quién habla la app: la prueba local o Supabase. Las dos exponen las mismas funciones. */
import CONFIG from '../config.js';

const api = CONFIG.modo === 'nube' ? await import('./nube.js') : await import('./demo.js');
export default api;
