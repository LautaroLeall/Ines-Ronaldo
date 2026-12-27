import { weddingConfig } from '../data/weddingConfig.js';

/**
 * Permite reiniciar el estado local de prueba abriendo la invitación con `?reset=1`
 * (igual que en Scarlett-Byron), limpiando confirmaciones/canciones guardadas en localStorage.
 */
export function applyUrlResetIfRequested() {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('reset') !== '1') return;

    const rsvpKey = weddingConfig.storage.rsvpKey;
    const musicKey = weddingConfig.storage.musicKey;
    window.localStorage.removeItem(rsvpKey);
    window.localStorage.removeItem(`${rsvpKey}_index`);
    window.localStorage.removeItem(musicKey);

    url.searchParams.delete('reset');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Ignorar si el navegador restringe storage o history
  }
}

/**
 * Modo simulación seguro EXCLUSIVO para localhost (`?mockSheets=1`) durante QA E2E
 * para probar envíos completos sin escribir filas ficticias en la planilla real de los novios.
 */
export function isLocalMockSheetsEnabled() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  if (!isLocal) return false;
  try {
    return new URLSearchParams(window.location.search).get('mockSheets') === '1';
  } catch {
    return false;
  }
}
