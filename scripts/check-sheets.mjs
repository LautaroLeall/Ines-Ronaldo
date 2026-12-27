import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const ENV_PATH = path.join(ROOT, '.env');

function readEnvUrl() {
  if (!fs.existsSync(ENV_PATH)) return '';
  const content = fs.readFileSync(ENV_PATH, 'utf8');
  const match = content.match(/^VITE_APPS_SCRIPT_URL=(.+)$/m);
  return match ? match[1].trim() : '';
}

async function run() {
  const url = process.env.VITE_APPS_SCRIPT_URL || readEnvUrl();
  if (!url) {
    console.error('[ERROR] No se encontró VITE_APPS_SCRIPT_URL en .env');
    process.exit(1);
  }

  console.log('Verificando conexión con Google Apps Script...\n');
  const res = await fetch(url, { method: 'GET', redirect: 'follow' });
  const finalUrl = res.url || '';
  const body = await res.text();

  if (finalUrl.includes('accounts.google.com') || body.includes('accounts.google.com')) {
    console.error('[BLOQUEO DE PERMISOS DETECTADO -> CAUSA DEL ERROR CORS]');
    console.error('Google Apps Script está redirigiendo a la pantalla de inicio de sesión (accounts.google.com).');
    console.error('Por eso el navegador bloquea fetch() por política CORS.\n');
    console.error('Cómo solucionarlo en 30 segundos (sin cambiar de URL):');
    console.error('  1. Abrí tu Google Sheet -> Extensiones -> Apps Script.');
    console.error('  2. Pegá el código actualizado de google-apps-script/Code.gs y guardá (Ctrl + S).');
    console.error('  3. Arriba elegí la función "inicializarPlanilla" -> Ejecutar (y aceptá permisos si los pide).');
    console.error('  4. Arriba a la derecha: Implementar -> Administrar implementaciones -> Editar (ícono lápiz).');
    console.error('  5. En "Versión" elegí "Nueva versión".');
    console.error('  6. En "Quién tiene acceso" elegí EXACTAMENTE "Cualquier persona"');
    console.error('     (NO elijas "Solo yo" ni "Cualquier usuario con una cuenta de Google").');
    console.error('  7. Hacé clic en "Implementar" y volvé a correr: npm run sheets:check\n');
    process.exit(1);
  }

  try {
    const json = JSON.parse(body);
    console.log('[OK] ¡Conexión pública exitosa y sin bloqueo CORS!');
    console.log('Respuesta del script:', JSON.stringify(json, null, 2));
  } catch {
    console.warn('[AVISO] El script respondió sin login, pero no devolvió JSON en doGet.');
    console.warn('Asegurate de pegar la última versión de google-apps-script/Code.gs y publicar "Nueva versión".');
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('[ERROR DE RED]', err.message);
  process.exit(1);
});
