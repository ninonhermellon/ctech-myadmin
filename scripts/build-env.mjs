// Génère public/js/env.js à partir des variables d'environnement (Vercel).
// Si les variables sont absentes, le fichier existant est conservé.
import { writeFileSync } from 'node:fs';
const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '';
if (url && key) {
  writeFileSync(new URL('../public/js/env.js', import.meta.url),
    `// Généré au build — ne pas modifier\nwindow.CTECH_ENV = ${JSON.stringify({ SUPABASE_URL: url, SUPABASE_ANON_KEY: key }, null, 2)};\n`);
  console.log('env.js généré pour', url);
} else {
  console.log('SUPABASE_URL / SUPABASE_ANON_KEY absents : env.js conservé tel quel.');
}
