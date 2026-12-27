import { weddingConfig } from '../data/weddingConfig.js';
import {
  MAX_TOTAL_PEOPLE,
  findLocalRsvpByName,
  formatDisplayName,
} from '../utils/rsvpValidation.js';
import { isLocalMockSheetsEnabled } from '../utils/urlFlags.js';

const REQUEST_TIMEOUT_MS = 12000;
const LOOKUP_TIMEOUT_MS = 6500;

function getAppsScriptUrl(env = import.meta.env) {
  const fromEnv =
    typeof env?.VITE_APPS_SCRIPT_URL === 'string'
      ? env.VITE_APPS_SCRIPT_URL.trim()
      : '';
  const fromConfig =
    typeof weddingConfig.links?.googleAppsScriptUrl === 'string'
      ? weddingConfig.links.googleAppsScriptUrl.trim()
      : '';
  return fromEnv || fromConfig;
}

export function isSheetsConfigured(env = import.meta.env) {
  const url = getAppsScriptUrl(env);
  return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(url);
}

function isGoogleLoginRedirect(response, rawText = '') {
  if (response?.url && String(response.url).includes('accounts.google.com')) {
    return true;
  }
  const sample = String(rawText || '').slice(0, 600).toLowerCase();
  return (
    sample.includes('accounts.google.com') ||
    sample.includes('<!doctype html') ||
    sample.includes('<html')
  );
}

/**
 * Envía datos JSON a Google Apps Script (doPost) usando text/plain;charset=utf-8
 * para evitar preflight OPTIONS y mantener compatibilidad total en iOS Safari, Android y desktop.
 */
async function submitToGoogleSheet(
  payload,
  { scriptUrl = getAppsScriptUrl(), fetchImpl = globalThis.fetch } = {}
) {
  if (isLocalMockSheetsEnabled()) {
    await new Promise((resolve) => globalThis.setTimeout(resolve, 180));
    const existing = payload?.type === 'rsvp' ? findLocalRsvpByName(payload.fullName) : null;
    return {
      ok: true,
      mode: 'mock-local',
      action: existing ? 'updated' : 'created',
      data: { ok: true },
    };
  }

  if (!scriptUrl) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      error:
        'Todavía no está configurada la conexión con Google Sheets (VITE_APPS_SCRIPT_URL).',
    };
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetchImpl(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        code: 'HTTP_ERROR',
        error: 'No pudimos guardar tu respuesta en este momento. Intentá nuevamente.',
      };
    }

    const rawText = await response.text();

    if (isGoogleLoginRedirect(response, rawText)) {
      return {
        ok: false,
        code: 'AUTH_REQUIRED',
        error:
          'El script de Google Sheets requiere acceso público ("Quién tiene acceso: Cualquier persona").',
      };
    }

    try {
      const parsed = JSON.parse(rawText);
      if (parsed && parsed.ok === false) {
        return {
          ok: false,
          code: parsed.code || 'SERVER_ERROR',
          error: parsed.error || 'Ocurrió un error al registrar los datos. Intentá otra vez.',
        };
      }
      return {
        ok: true,
        mode: 'sheets',
        action: parsed?.action === 'updated' ? 'updated' : 'created',
        data: parsed,
      };
    } catch {
      return { ok: true, mode: 'sheets', action: 'created', data: { ok: true } };
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        code: 'TIMEOUT',
        error: 'La conexión tardó demasiado. Revisá tu señal e intentá nuevamente.',
      };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'No pudimos conectar con Google Sheets. Revisá tu conexión e intentá nuevamente.',
    };
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

/**
 * Consulta en vivo el Google Sheet (doGet?action=lookup&name=...) para verificar si el
 * invitado ya figura en el Excel (sin importar mayúsculas/minúsculas ni tildes) y permitir
 * actualizar su confirmación sin duplicar filas.
 */
export async function lookupRsvpInSheet(
  fullName,
  { scriptUrl = getAppsScriptUrl(), fetchImpl = globalThis.fetch } = {}
) {
  if (isLocalMockSheetsEnabled()) {
    const existing = findLocalRsvpByName(fullName);
    return existing ? { ok: true, found: true, record: existing } : { ok: true, found: false };
  }

  if (!scriptUrl || !String(fullName || '').trim()) {
    return { ok: false, found: false };
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);

  try {
    const sep = scriptUrl.includes('?') ? '&' : '?';
    const url = `${scriptUrl}${sep}action=lookup&name=${encodeURIComponent(
      String(fullName).trim()
    )}`;

    const response = await fetchImpl(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!response.ok) return { ok: false, found: false };
    const rawText = await response.text();
    if (isGoogleLoginRedirect(response, rawText)) {
      return { ok: false, found: false, code: 'AUTH_REQUIRED' };
    }
    const parsed = JSON.parse(rawText);
    if (parsed?.ok && parsed?.found && parsed?.record) {
      return { ok: true, found: true, record: parsed.record };
    }
    return { ok: true, found: false };
  } catch {
    return { ok: false, found: false };
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

export function submitRsvpToSheet(
  {
    fullName,
    previousFullName = '',
    attending,
    guestsCount = 1,
    companionNames = [],
    dietary = 'Estándar',
    dietaryDetail = '',
    message = '',
    website = '',
  },
  options
) {
  const isAttending = Boolean(attending);
  const safeCount = isAttending
    ? Math.max(1, Math.min(MAX_TOTAL_PEOPLE, Number(guestsCount) || 1))
    : 0;
  const cleanCompanions =
    isAttending && safeCount > 1 && Array.isArray(companionNames)
      ? companionNames
        .slice(0, safeCount - 1)
        .map((item) => formatDisplayName(item))
        .filter(Boolean)
      : [];

  return submitToGoogleSheet(
    {
      type: 'rsvp',
      fullName: formatDisplayName(fullName),
      previousFullName: formatDisplayName(previousFullName),
      attending: isAttending,
      guestsCount: safeCount,
      companionNames: cleanCompanions,
      companions: cleanCompanions.join(', '),
      dietary: isAttending ? String(dietary || 'Estándar').trim() : '-',
      dietaryDetail: isAttending ? String(dietaryDetail || '').trim() : '',
      message: String(message || '').trim(),
      website,
    },
    options
  );
}

export function submitMusicSuggestionToSheet(
  { guestName = '', songTitle, artist = '', songUrl = '' },
  options
) {
  return submitToGoogleSheet(
    {
      type: 'music',
      guestName: formatDisplayName(guestName) || 'Invitado',
      songTitle: String(songTitle || '').trim(),
      artist: String(artist || '').trim(),
      songUrl: String(songUrl || '').trim(),
    },
    options
  );
}
