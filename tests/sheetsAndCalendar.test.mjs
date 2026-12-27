import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isSheetsConfigured,
  lookupRsvpInSheet,
  submitMusicSuggestionToSheet,
  submitRsvpToSheet,
} from '../src/services/sheetsApi.js';
import {
  buildGoogleCalendarUrl,
  getWeddingCalendarEvent,
} from '../src/services/calendarUtils.js';
import { weddingConfig } from '../src/data/weddingConfig.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

test('configuración centralizada tiene la fecha 13 de Febrero 2027, Tenpo y tope de 2 acompañantes', () => {
  assert.equal(weddingConfig.date.dayNumber, 13);
  assert.equal(weddingConfig.date.monthLabel, 'Febrero');
  assert.equal(weddingConfig.date.yearLabel, '2027');
  assert.equal(weddingConfig.rsvp.maxCompanions, 2);
  assert.equal(weddingConfig.rsvp.maxTotalPeople, 3);
  assert.equal(weddingConfig.gifts.bank, 'Banco Prepago Tenpo');
  assert.equal(weddingConfig.gifts.accountNumber, '111121870836');
  assert.equal(weddingConfig.gifts.rutCopy, '21870836-6');
  assert.equal(weddingConfig.gifts.email, 'inespaula70@gmail.com');
  assert.ok(weddingConfig.audio.src.includes('/audio/cancion-boda.mp3'));
});

test('Google Calendar genera link válido para el 13 de Febrero de 2027', () => {
  const event = getWeddingCalendarEvent();
  const url = buildGoogleCalendarUrl(event);
  const parsed = new URL(url);
  assert.equal(parsed.origin + parsed.pathname, 'https://calendar.google.com/calendar/render');
  assert.ok(parsed.searchParams.get('dates')?.includes('20270213T'));
  assert.equal(parsed.searchParams.get('text'), 'Boda de Inés & Ronaldo');
});

test('sheetsApi valida URL, envía payload RSVP (creación/actualización) y detecta redirección de login de Google', async () => {
  const validUrl =
    'https://script.google.com/macros/s/AKfycbw8cJSo6RdSq5ETKb8qLOW62A-IRH-pkabK8icMAd_a8xdxSZsz2M7iXks1tucVKYrT/exec';
  assert.equal(isSheetsConfigured({ VITE_APPS_SCRIPT_URL: validUrl }), true);
  assert.equal(isSheetsConfigured({ VITE_APPS_SCRIPT_URL: '' }), false);

  let capturedBody = null;
  const mockFetchUpdated = async (_url, init) => {
    capturedBody = JSON.parse(init.body);
    return {
      ok: true,
      url: validUrl,
      text: async () => JSON.stringify({ ok: true, action: 'updated' }),
    };
  };

  const res = await submitRsvpToSheet(
    {
      fullName: 'martina gomez',
      previousFullName: 'martina gomez',
      attending: true,
      guestsCount: 3,
      companionNames: ['lucas perez', 'CAMILA SOSA'],
      dietary: 'Celíaco',
      dietaryDetail: 'Sin TACC',
      message: '¡Felicidades!',
    },
    { scriptUrl: validUrl, fetchImpl: mockFetchUpdated }
  );

  assert.equal(res.ok, true);
  assert.equal(res.action, 'updated');
  assert.equal(capturedBody.fullName, 'Martina Gomez');
  assert.equal(capturedBody.guestsCount, 3);
  assert.deepEqual(capturedBody.companionNames, ['Lucas Perez', 'Camila Sosa']);
  assert.equal(capturedBody.companions, 'Lucas Perez, Camila Sosa');
  assert.equal(capturedBody.dietary, 'Celíaco');

  // Detecta cuando Apps Script redirige a accounts.google.com por permisos "Solo yo"
  const mockFetchAuthRedirect = async () => ({
    ok: true,
    url: 'https://accounts.google.com/v3/signin/identifier',
    text: async () => '<!doctype html><html><body>Sign in</body></html>',
  });

  const redirectRes = await submitMusicSuggestionToSheet(
    { guestName: 'Martina Gomez', songTitle: 'Perfect', artist: 'Ed Sheeran' },
    { scriptUrl: validUrl, fetchImpl: mockFetchAuthRedirect }
  );
  assert.equal(redirectRes.ok, false);
  assert.equal(redirectRes.code, 'AUTH_REQUIRED');

  // Lookup en vivo
  const mockLookupFetch = async () => ({
    ok: true,
    url: validUrl,
    text: async () =>
      JSON.stringify({
        ok: true,
        found: true,
        record: { fullName: 'Martina Gomez', attending: false, guestsCount: 0 },
      }),
  });
  const lookupRes = await lookupRsvpInSheet('MARTINA GOMEZ', {
    scriptUrl: validUrl,
    fetchImpl: mockLookupFetch,
  });
  assert.equal(lookupRes.ok, true);
  assert.equal(lookupRes.found, true);
  assert.equal(lookupRes.record.attending, false);
});

test('higiene SEO, .gitignore y assets OG para WhatsApp', () => {
  const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.ok(gitignore.split(/\r?\n/).some((line) => line.trim() === '.env'));

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('property="og:title"'));
  assert.ok(indexHtml.includes('property="og:image"'));
  assert.ok(indexHtml.includes('/images/og-preview.jpg'));

  const ogPath = path.join(ROOT, 'public', 'images', 'og-preview.jpg');
  const bannerPath = path.join(ROOT, 'public', 'images', 'banner-readme.png');
  assert.equal(fs.existsSync(ogPath), true, 'Debe existir public/images/og-preview.jpg');
  assert.equal(fs.existsSync(bannerPath), true, 'Debe existir public/images/banner-readme.png');

  const ogSizeKb = fs.statSync(ogPath).size / 1024;
  assert.ok(ogSizeKb < 300, `og-preview.jpg debe pesar menos de 300 KB para WhatsApp (actual: ${ogSizeKb.toFixed(1)} KB)`);
});
