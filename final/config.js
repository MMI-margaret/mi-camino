/* Mi camino · ajustes de la app. Es lo único que se toca para pasar de la prueba a la versión real.
   Las claves de aquí son públicas por diseño (la «anon key» de Supabase): la seguridad está en las reglas
   de la base de datos (supabase/esquema.sql), no en esconder esta clave. NUNCA poner aquí la clave secreta de Supabase (la «service role»). */
export default {
  // 'prueba': todo queda en este navegador, con personas y contenido de ejemplo.
  // 'nube': usa Supabase. Antes hay que llenar supabaseUrl y supabaseClave.
  modo: 'prueba',

  supabaseUrl: '',      // https://xxxxxxxx.supabase.co
  supabaseClave: '',    // Project Settings → API → anon public

  // Videos. 'bunny' (Bunny Stream) o 'vimeo'. En Bunny: el número de la «Video Library».
  video: { bunnyBiblioteca: '' },

  // WhatsApp de la consulta, con código de país y sin «+», por ejemplo 569XXXXXXXX. Vacío: abre WhatsApp sin destinatario.
  whatsapp: '',

  // Cuándo responde Margaret la bitácora, tal como lo lee la persona. Por decidir; ejemplo: 'los martes y los viernes'.
  bitacoraDias: 'durante la semana'
};
