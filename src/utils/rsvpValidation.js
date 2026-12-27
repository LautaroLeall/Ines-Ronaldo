import { weddingConfig } from '../data/weddingConfig.js';

export const MAX_TOTAL_PEOPLE = 3;
export const MAX_COMPANIONS = 2;

const LOWERCASE_PARTICLES = new Set([
  'de',
  'del',
  'la',
  'las',
  'los',
  'y',
  'e',
  'da',
  'das',
  'do',
  'dos',
  'van',
  'von',
]);

const FAKE_TOKENS = new Set([
  'test',
  'testing',
  'prueba',
  'pruebas',
  'demo',
  'usuario',
  'user',
  'admin',
  'nombre',
  'apellido',
  'invitado',
  'invitada',
  'anonimo',
  'ninguno',
  'ninguna',
  'nadie',
  'fulano',
  'mengano',
  'zutano',
  'pepito',
  'lorem',
  'ipsum',
  'hola',
  'mundo',
  'asdf',
  'asdfg',
  'qwer',
  'qwert',
  'qwerty',
  'zxcv',
  'zxcvb',
  'abcde',
  'fghij',
  'jaja',
  'jajaja',
  'jeje',
  'jejeje',
  'xxxx',
  'aaaa',
  'zzzz',
]);

/**
 * Normaliza un nombre para comparar identidad sin importar mayúsculas, minúsculas,
 * tildes ni espacios repetidos (ej. "MARTINA  GOMEZ" === "martina gómez").
 */
export function normalizeMatchKey(rawValue = '') {
  return String(rawValue || '')
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Formatea un nombre real a Capitalización natural en español
 * respetando partículas ("de", "del", "la", etc.).
 */
export function formatDisplayName(rawValue = '') {
  const cleaned = String(rawValue || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!cleaned) return '';

  return cleaned
    .split(' ')
    .map((word, idx) => {
      const lower = word.toLocaleLowerCase('es-AR');
      if (idx > 0 && LOWERCASE_PARTICLES.has(lower)) {
        return lower;
      }
      return lower
        .split(/([-'])/)
        .map((segment) =>
          segment === '-' || segment === "'" || !segment
            ? segment
            : segment.charAt(0).toLocaleUpperCase('es-AR') + segment.slice(1)
        )
        .join('');
    })
    .join(' ');
}

function extractNameWords(cleaned) {
  return cleaned
    .split(/\s+/)
    .map((part) => part.replace(/^['-]+|['-]+$/g, ''))
    .filter(Boolean);
}

function hasVowel(word) {
  const normalized = word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /[aeiouy]/.test(normalized);
}

/**
 * Valida en tiempo real que un texto corresponda a un Nombre y Apellido real.
 */
export function validateRealFullName(rawValue, { isCompanion = false, companionIndex = 0 } = {}) {
  const cleaned = String(rawValue || '')
    .trim()
    .replace(/\s+/g, ' ');

  if (!cleaned) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: isCompanion
        ? `Ingresá el nombre y apellido del acompañante ${companionIndex + 1}.`
        : 'Por favor, escribí tu nombre y apellido.',
    };
  }

  if (cleaned.length < 5) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: 'Escribí nombre y apellido completo (mínimo 5 caracteres).',
    };
  }

  if (cleaned.length > 80) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: 'El nombre no puede superar los 80 caracteres.',
    };
  }

  // Solo letras Unicode (incluye ñ, tildes, diéresis), espacios, apóstrofe y guion
  if (!/^[\p{L}\s'-]+$/u.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: 'Usá solo letras reales, sin números ni símbolos (ej. Martina Gómez).',
    };
  }

  const words = extractNameWords(cleaned);
  const meaningfulWords = words.filter((w) => {
    const lettersOnly = w.replace(/['-]/g, '');
    return lettersOnly.length >= 2;
  });

  if (meaningfulWords.length < 2) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: isCompanion
        ? 'Indicá nombre y apellido completo (al menos 2 palabras reales).'
        : 'Indicá tu nombre y apellido completo (ej. Lucas Fernández).',
    };
  }

  // Rechazar 3 o más letras idénticas seguidas ("juannn", "aaaa")
  if (/(\p{L})\1{2,}/iu.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: 'Revisá el texto: contiene demasiadas letras repetidas.',
    };
  }

  // Verificar que cada palabra significativa tenga vocales y no sea palabra falsa / teclazo
  for (const word of meaningfulWords) {
    const normalizedWord = normalizeMatchKey(word).replace(/['-]/g, '');
    if (FAKE_TOKENS.has(normalizedWord)) {
      return {
        valid: false,
        cleaned,
        formatted: '',
        error: 'Ingresá un nombre y apellido real para poder identificarte en la lista.',
      };
    }
    if (!hasVowel(normalizedWord)) {
      return {
        valid: false,
        cleaned,
        formatted: '',
        error: 'Revisá el nombre y apellido: parece contener texto sin sentido.',
      };
    }
  }

  // Evitar nombre idéntico al apellido repetido ("Juan Juan")
  if (
    meaningfulWords.length === 2 &&
    normalizeMatchKey(meaningfulWords[0]) === normalizeMatchKey(meaningfulWords[1])
  ) {
    return {
      valid: false,
      cleaned,
      formatted: '',
      error: 'Escribí nombre y apellido distintos (no repitas la misma palabra).',
    };
  }

  return {
    valid: true,
    cleaned,
    formatted: formatDisplayName(cleaned),
    error: null,
  };
}

/**
 * Valida todo el formulario RSVP (titular + hasta 2 acompañantes = máximo 3 personas).
 */
export function validateRsvpForm({
  fullName = '',
  attending = true,
  guestsCount = 1,
  companionNames = [],
  dietary = 'Estándar',
  dietaryDetail = '',
  message = '',
}) {
  const errors = {};
  const guestCheck = validateRealFullName(fullName, { isCompanion: false });
  if (!guestCheck.valid) {
    errors.fullName = guestCheck.error;
  }

  const safeGuestsCount = attending
    ? Math.max(1, Math.min(MAX_TOTAL_PEOPLE, Number(guestsCount) || 1))
    : 0;
  const requiredCompanions = attending ? Math.max(0, safeGuestsCount - 1) : 0;

  const formattedCompanions = [];
  const companionErrors = [];

  if (attending && requiredCompanions > 0) {
    const guestKey = normalizeMatchKey(guestCheck.cleaned);
    const seenKeys = new Set();

    for (let i = 0; i < requiredCompanions; i += 1) {
      const rawComp = Array.isArray(companionNames) ? companionNames[i] || '' : '';
      const compCheck = validateRealFullName(rawComp, {
        isCompanion: true,
        companionIndex: i,
      });

      if (!compCheck.valid) {
        companionErrors[i] = compCheck.error;
        formattedCompanions.push(compCheck.cleaned);
        continue;
      }

      const compKey = normalizeMatchKey(compCheck.cleaned);
      if (guestKey && compKey === guestKey) {
        companionErrors[i] = 'No hace falta repetirte acá; escribí el nombre de tu acompañante.';
      } else if (seenKeys.has(compKey)) {
        companionErrors[i] = 'Este acompañante ya fue ingresado en otro campo.';
      } else {
        seenKeys.add(compKey);
        companionErrors[i] = '';
      }

      formattedCompanions.push(compCheck.formatted);
    }

    if (companionErrors.some(Boolean)) {
      errors.companionNames = companionErrors;
    }
  }

  if (attending && dietary === 'Otro' && !String(dietaryDetail || '').trim()) {
    errors.dietaryDetail = 'Contanos brevemente tu restricción alimentaria.';
  }

  if (String(message || '').trim().length > 260) {
    errors.message = 'El saludo no puede superar los 260 caracteres.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    guestsCount: safeGuestsCount,
    formattedFullName: guestCheck.formatted || guestCheck.cleaned,
    formattedCompanions: attending ? formattedCompanions : [],
  };
}

const LOCAL_INDEX_KEY = `${weddingConfig.storage.rsvpKey}_index`;

export function findLocalRsvpByName(fullName) {
  if (typeof window === 'undefined') return null;
  const key = normalizeMatchKey(fullName);
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_INDEX_KEY);
    const index = raw ? JSON.parse(raw) : {};
    return index && typeof index === 'object' ? index[key] || null : null;
  } catch {
    return null;
  }
}

export function saveLocalRsvpToIndex(record, previousFullName = '') {
  if (typeof window === 'undefined' || !record?.fullName) return;
  try {
    const raw = window.localStorage.getItem(LOCAL_INDEX_KEY);
    const index = raw ? JSON.parse(raw) : {};
    const safeIndex = index && typeof index === 'object' ? index : {};

    const prevKey = normalizeMatchKey(previousFullName);
    const nextKey = normalizeMatchKey(record.fullName);
    if (prevKey && prevKey !== nextKey) {
      delete safeIndex[prevKey];
    }
    if (nextKey) {
      safeIndex[nextKey] = record;
    }
    window.localStorage.setItem(LOCAL_INDEX_KEY, JSON.stringify(safeIndex));
  } catch {
    // Ignorar cuota de localStorage
  }
}
