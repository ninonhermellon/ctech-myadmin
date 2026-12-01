// Configuration lue depuis js/env.js (script classique chargé avant l'application)
export const ENV = Object.assign({ SUPABASE_URL: '', SUPABASE_ANON_KEY: '' }, window.CTECH_ENV || {});
