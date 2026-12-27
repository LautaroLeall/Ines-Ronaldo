import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');

const OG_PREVIEW_PATH = path.join(IMAGES_DIR, 'og-preview.jpg');
const README_BANNER_PATH = path.join(IMAGES_DIR, 'banner-readme.png');
const APPLE_ICON_PATH = path.join(PUBLIC_DIR, 'apple-touch-icon.png');
const ICON_192_PATH = path.join(PUBLIC_DIR, 'icon-192.png');

const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

function fmtKb(filePath) {
  return `${(fs.statSync(filePath).size / 1024).toFixed(1)} KB`;
}

async function generateOgPreview() {
  const width = 1200;
  const height = 630;

  const floralRight = await sharp(path.join(IMAGES_DIR, 'flores-burdeo-vertical.webp'))
    .resize({ height: 470, fit: 'contain', background: transparent })
    .png()
    .toBuffer();

  const floralCorner = await sharp(path.join(IMAGES_DIR, 'flores-burdeo.webp'))
    .resize({ width: 250, fit: 'contain', background: transparent })
    .png()
    .toBuffer();

  const sealHeart = await sharp(path.join(IMAGES_DIR, 'sello-corazon.webp'))
    .resize(112, 112, { fit: 'contain', background: transparent })
    .png()
    .toBuffer();

  const rings = await sharp(path.join(IMAGES_DIR, 'anillos.webp'))
    .resize({ width: 102, fit: 'contain', background: transparent })
    .png()
    .toBuffer();

  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="burdeoBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2A0C12" />
        <stop offset="52%" stop-color="#531B24" />
        <stop offset="100%" stop-color="#24090E" />
      </linearGradient>
      <radialGradient id="champagneGlow" cx="35%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#E7D8C3" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#E7D8C3" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="arenaGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F3ECE2" />
        <stop offset="50%" stop-color="#E7D8C3" />
        <stop offset="100%" stop-color="#C6B7A2" />
      </linearGradient>
    </defs>

    <rect width="${width}" height="${height}" fill="url(#burdeoBg)" />
    <rect width="${width}" height="${height}" fill="url(#champagneGlow)" />

    <!-- Doble marco editorial arena -->
    <rect x="26" y="26" width="${width - 52}" height="${height - 52}" rx="22" fill="none" stroke="#C6B7A2" stroke-opacity="0.72" stroke-width="2" />
    <rect x="38" y="38" width="${width - 76}" height="${height - 76}" rx="16" fill="none" stroke="#E7D8C3" stroke-opacity="0.32" stroke-width="1.2" />

    <!-- Tarjeta marfil derecha -->
    <rect x="774" y="76" width="352" height="478" rx="26" fill="#F3ECE2" stroke="#C6B7A2" stroke-width="2" />
    <rect x="786" y="88" width="328" height="454" rx="20" fill="none" stroke="#C6B7A2" stroke-opacity="0.55" stroke-width="1.2" />

    <!-- Eyebrow -->
    <text x="96" y="182" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" letter-spacing="5" fill="#E7D8C3">
      INVITACIÓN DE CASAMIENTO
    </text>

    <!-- Nombres -->
    <text x="96" y="268" font-family="Georgia, 'Times New Roman', serif" font-size="80" font-weight="700" fill="#F3ECE2">
      Inés &amp; Ronaldo
    </text>

    <!-- Frase -->
    <text x="96" y="320" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="25" fill="#E7D8C3">
      ¡Nos casamos! Queremos compartir este día junto a vos
    </text>

    <line x1="96" y1="356" x2="670" y2="356" stroke="#C6B7A2" stroke-opacity="0.65" stroke-width="1.5" />

    <!-- Fecha -->
    <text x="96" y="408" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" letter-spacing="2" fill="#F3ECE2">
      SÁBADO 13 DE FEBRERO · 2027
    </text>

    <text x="96" y="446" font-family="'Segoe UI', Arial, sans-serif" font-size="17" letter-spacing="1.4" fill="#C6B7A2">
      ELEGANTE / FORMAL  ·  CELEBRACIÓN SOLO ADULTOS
    </text>

    <!-- CTA Pill -->
    <rect x="96" y="484" width="336" height="52" rx="14" fill="url(#arenaGold)" />
    <text x="264" y="516" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="18" font-weight="700" letter-spacing="1.6" fill="#531B24">
      ABRIR INVITACIÓN DIGITAL
    </text>
  </svg>`;

  await sharp(Buffer.from(svg))
    .composite([
      { input: floralRight, left: 815, top: 82 },
      { input: floralCorner, left: 586, top: 418 },
      { input: rings, left: 96, top: 60 },
      { input: sealHeart, left: 894, top: 422 },
    ])
    .flatten({ background: '#2A0C12' })
    .jpeg({ quality: 86, progressive: true, mozjpeg: true })
    .toFile(OG_PREVIEW_PATH);

  console.log(`[OK] Miniatura WhatsApp OG: public/images/og-preview.jpg (1200x630, ${fmtKb(OG_PREVIEW_PATH)})`);
}

async function generateReadmeBanner() {
  const width = 1280;
  const height = 460;

  const floralLeft = await sharp(path.join(IMAGES_DIR, 'flores-burdeo-vertical.webp'))
    .resize({ height: 420, fit: 'contain', background: transparent })
    .png()
    .toBuffer();

  const floralRight = await sharp(path.join(IMAGES_DIR, 'guirnalda-burdeo.webp'))
    .resize({ height: 420, fit: 'contain', background: transparent })
    .flop()
    .png()
    .toBuffer();

  const sealHeart = await sharp(path.join(IMAGES_DIR, 'sello-corazon.webp'))
    .resize(92, 92, { fit: 'contain', background: transparent })
    .png()
    .toBuffer();

  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#24080D" />
        <stop offset="50%" stop-color="#531B24" />
        <stop offset="100%" stop-color="#24080D" />
      </linearGradient>
      <radialGradient id="centerGlow" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stop-color="#E7D8C3" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#E7D8C3" stop-opacity="0" />
      </radialGradient>
    </defs>

    <rect width="${width}" height="${height}" rx="24" fill="url(#bannerBg)" />
    <rect width="${width}" height="${height}" rx="24" fill="url(#centerGlow)" />

    <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="18" fill="none" stroke="#C6B7A2" stroke-opacity="0.7" stroke-width="1.8" />
    <rect x="32" y="32" width="${width - 64}" height="${height - 64}" rx="14" fill="none" stroke="#E7D8C3" stroke-opacity="0.28" stroke-width="1" />

    <!-- Placa central editorial -->
    <rect x="270" y="54" width="740" height="352" rx="24" fill="#F3ECE2" fill-opacity="0.97" stroke="#C6B7A2" stroke-width="2" />
    <rect x="282" y="66" width="716" height="328" rx="18" fill="none" stroke="#C6B7A2" stroke-opacity="0.55" stroke-width="1.1" />

    <text x="640" y="114" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="4.5" fill="#6A2931">
      INVITACIÓN DIGITAL INTERACTIVA · EDICIÓN BURDEO
    </text>

    <text x="640" y="202" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="74" font-weight="700" fill="#531B24">
      Inés &amp; Ronaldo
    </text>

    <line x1="480" y1="228" x2="800" y2="228" stroke="#C6B7A2" stroke-width="1.5" />

    <text x="640" y="264" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" letter-spacing="2.5" fill="#3A2A2D">
      13 DE FEBRERO · 2027
    </text>

    <text x="640" y="298" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="500" letter-spacing="1.2" fill="#6E5A5E">
      React · Vite · Tailwind CSS · Framer Motion · Sobre 3D · Google Sheets
    </text>

    <!-- Muestras de la paleta oficial -->
    <g transform="translate(530, 326)">
      <circle cx="20" cy="18" r="14" fill="#531B24" stroke="#C6B7A2" stroke-width="1.5" />
      <circle cx="65" cy="18" r="14" fill="#6A2931" stroke="#C6B7A2" stroke-width="1.5" />
      <circle cx="110" cy="18" r="14" fill="#C6B7A2" stroke="#531B24" stroke-opacity="0.3" stroke-width="1.5" />
      <circle cx="155" cy="18" r="14" fill="#E7D8C3" stroke="#C6B7A2" stroke-width="1.5" />
      <circle cx="200" cy="18" r="14" fill="#F3ECE2" stroke="#C6B7A2" stroke-width="1.5" />
    </g>
  </svg>`;

  await sharp(Buffer.from(svg))
    .composite([
      { input: floralLeft, left: 24, top: 20 },
      { input: floralRight, left: 970, top: 20 },
      { input: sealHeart, left: 912, top: 44 },
    ])
    .png({ compressionLevel: 9, quality: 92 })
    .toFile(README_BANNER_PATH);

  console.log(`[OK] Banner README: public/images/banner-readme.png (1280x460, ${fmtKb(README_BANNER_PATH)})`);
}

async function generateAppIcons() {
  const targets = [
    { out: APPLE_ICON_PATH, size: 180 },
    { out: ICON_192_PATH, size: 192 },
  ];

  for (const { out, size } of targets) {
    const sealDim = Math.round(size * 0.74);
    const sealBuf = await sharp(path.join(IMAGES_DIR, 'sello-corazon.webp'))
      .resize(sealDim, sealDim, { fit: 'contain', background: transparent })
      .png()
      .toBuffer();

    const bgSvg = Buffer.from(`
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="iconBg" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stop-color="#6A2931" />
            <stop offset="65%" stop-color="#531B24" />
            <stop offset="100%" stop-color="#2A0C12" />
          </radialGradient>
        </defs>
        <rect width="${size}" height="${size}" rx="${Math.round(size * 0.22)}" fill="url(#iconBg)" />
        <rect x="${Math.round(size * 0.06)}" y="${Math.round(size * 0.06)}" width="${Math.round(size * 0.88)}" height="${Math.round(size * 0.88)}" rx="${Math.round(size * 0.17)}" fill="none" stroke="#C6B7A2" stroke-opacity="0.65" stroke-width="2" />
      </svg>
    `);

    await sharp(bgSvg)
      .composite([{ input: sealBuf, gravity: 'center' }])
      .png({ compressionLevel: 9 })
      .toFile(out);

    console.log(`[OK] Icono generado: ${path.relative(ROOT, out)} (${size}x${size}, ${fmtKb(out)})`);
  }
}

async function run() {
  await generateOgPreview();
  await generateReadmeBanner();
  await generateAppIcons();
}

run().catch((err) => {
  console.error('Error generando banners e íconos:', err);
  process.exit(1);
});
