import { weddingConfig } from '../data/weddingConfig.js';

function formatUtcStamp(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

export function getWeddingCalendarEvent() {
  const { couple, date, ceremony, celebration } = weddingConfig;
  const locationParts = [ceremony.venueName, ceremony.address].filter(Boolean);
  return {
    title: `Boda de ${couple.fullNames}`,
    startIso: date.isoStart,
    endIso: date.isoEnd,
    location: locationParts.join(' — '),
    description: `¡Nos casamos! Ceremonia: ${ceremony.time} (${ceremony.venueName}). Celebración: ${celebration.time} (${celebration.venueName}).`,
  };
}

export function buildGoogleCalendarUrl(event = getWeddingCalendarEvent()) {
  const start = formatUtcStamp(event.startIso);
  const end = formatUtcStamp(event.endIso);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
