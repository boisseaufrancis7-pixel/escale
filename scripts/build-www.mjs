// Copie les fichiers d'Escale dans le dossier www/, que Capacitor met dans l'app Android.
// Le site web (branche main) n'utilise pas ce script.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const FILES = ['index.html', 'app.js', 'firebase-config.js', 'manifest.webmanifest', 'icons'];
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of FILES) cpSync(f, 'www/' + f, { recursive: true });
console.log('www/ prêt :', FILES.join(', '));
