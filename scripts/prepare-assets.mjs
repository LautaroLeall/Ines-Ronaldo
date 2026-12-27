import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PROJECT_ROOT = fileURLToPath(new URL('..', import.meta.url));
const SOURCE_IMG_DIR = path.resolve(PROJECT_ROOT, '..', 'img');
const SOURCE_MUSIC_DIR = path.resolve(PROJECT_ROOT, '..', 'music');
const PUBLIC_IMAGES_DIR = path.join(PROJECT_ROOT, 'public', 'images');
const PUBLIC_GALLERY_DIR = path.join(PUBLIC_IMAGES_DIR, 'galeria');
const PUBLIC_AUDIO_DIR = path.join(PROJECT_ROOT, 'public', 'audio');

const IMAGE_MAP = [
  { src: 'corazon.png', dest: 'sello-corazon.webp', maxDim: 480 },
  { src: 'flores-burdeo.png', dest: 'flores-burdeo.webp', maxDim: 680 },
  { src: '+flores-burdeo.png', dest: 'flores-burdeo-vertical.webp', maxDim: 820 },
  { src: '++flores-burdeo.png', dest: 'guirnalda-burdeo.webp', maxDim: 900 },
  { src: 'anillos.png', dest: 'anillos.webp', maxDim: 520 },
];

function fmtKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function run() {
  fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_GALLERY_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });

  console.log('Optimizando assets gráficos de ../img hacia public/images/ (.webp)...\n');

  for (const item of IMAGE_MAP) {
    const srcPath = path.join(SOURCE_IMG_DIR, item.src);
    const destPath = path.join(PUBLIC_IMAGES_DIR, item.dest);

    if (!fs.existsSync(srcPath)) {
      console.warn(`  [SKIP] No encontrado: ${srcPath}`);
      continue;
    }

    const beforeBytes = fs.statSync(srcPath).size;
    const buffer = await sharp(srcPath)
      .rotate()
      .resize({
        width: item.maxDim,
        height: item.maxDim,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({
        quality: 86,
        alphaQuality: 92,
        effort: 6,
      })
      .toBuffer();

    fs.writeFileSync(destPath, buffer);
    console.log(
      `  [OK] ${item.src.padEnd(22)} -> ${item.dest.padEnd(28)} ${fmtKb(beforeBytes)} -> ${fmtKb(buffer.length)}`
    );
  }

  const existingMp3 = path.join(PUBLIC_AUDIO_DIR, 'cancion-boda.mp3');
  if (fs.existsSync(existingMp3)) {
    console.log('\n  [AUDIO] Ya existe public/audio/cancion-boda.mp3 (óptimo)');
  } else {
    const srcAudio = path.join(SOURCE_MUSIC_DIR, 'cancion-boda.mp3');
    if (fs.existsSync(srcAudio)) {
      fs.copyFileSync(srcAudio, existingMp3);
      console.log('\n  [AUDIO] Copiado cancion-boda.mp3 -> public/audio/cancion-boda.mp3');
    }
  }
}

run().catch((err) => {
  console.error('Error preparando assets:', err);
  process.exit(1);
});
