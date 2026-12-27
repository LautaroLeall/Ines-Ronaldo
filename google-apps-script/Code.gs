/**
 * Google Apps Script — Planilla de Invitados y Música (Inés & Ronaldo — Edición Burdeo)
 *
 * Funcionalidades:
 *  - Crea y formatea automáticamente 4 pestañas:
 *      1. Resumen_Dashboard -> Métricas en vivo (Confirmados, No asisten, Total personas, Menús especiales, Música)
 *      2. Confirmaciones    -> Lista maestra SIN duplicados (actualiza automáticamente si la persona ya existe)
 *      3. Solo_Asisten      -> Vista filtrada automática para el salón/catering
 *      4. Musica            -> Sugerencias de canciones sin duplicados
 *  - Máximo 3 personas por confirmación (1 titular + hasta 2 acompañantes con nombre y apellido reales).
 *  - Upsert inteligente: compara nombres ignorando mayúsculas, minúsculas, tildes y espacios extra.
 *    Si el invitado antes puso "No asiste" y vuelve a confirmar (o cambia acompañantes), actualiza su misma fila.
 *  - Consulta en vivo via GET `?action=lookup&name=Nombre+Apellido` para detectar invitados ya registrados.
 *
 * Desplegar en Extensiones -> Apps Script -> Implementar -> Nueva implementación -> Aplicación web
 * Ejecutar como: Yo | Quién tiene acceso: Cualquier persona
 */

const SHEET_SUMMARY = 'Resumen_Dashboard';
const SHEET_RSVP = 'Confirmaciones';
const SHEET_ATTENDING = 'Solo_Asisten';
const SHEET_MUSIC = 'Musica';
const TIMEZONE = 'America/Argentina/Tucuman';
const SCRIPT_VERSION = '2026-12-26-v3';
const MAX_TOTAL_PEOPLE = 3;
const MAX_COMPANIONS = 2;

const FAKE_WORDS = {
  test: true,
  testing: true,
  prueba: true,
  pruebas: true,
  demo: true,
  usuario: true,
  user: true,
  admin: true,
  nombre: true,
  apellido: true,
  invitado: true,
  invitada: true,
  anonimo: true,
  ninguno: true,
  ninguna: true,
  nadie: true,
  fulano: true,
  mengano: true,
  zutano: true,
  pepito: true,
  lorem: true,
  ipsum: true,
  asdf: true,
  asdfg: true,
  qwer: true,
  qwerty: true,
  zxcv: true,
  abcde: true,
  xxxx: true,
  aaaa: true,
};

const LOWERCASE_PARTICLES = {
  de: true,
  del: true,
  la: true,
  las: true,
  los: true,
  y: true,
  e: true,
  da: true,
  das: true,
  do: true,
  dos: true,
  van: true,
  von: true,
};

function sanitizeCell(value, maxLen) {
  let str = String(value == null ? '' : value)
    .trim()
    .replace(/\s+/g, ' ');
  if (maxLen && str.length > maxLen) {
    str = str.slice(0, maxLen);
  }
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return str;
}

function normalizeMatchKey(value) {
  return String(value == null ? '' : value)
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function formatDisplayName(value) {
  const cleaned = String(value == null ? '' : value)
    .trim()
    .replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map(function (word, idx) {
      const lower = word.toLowerCase();
      if (idx > 0 && LOWERCASE_PARTICLES[lower]) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function isValidFullName(rawName) {
  const name = String(rawName || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!name || name.length < 5 || name.length > 80) return false;
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/.test(name)) return false;
  if (/([A-Za-zÁÉÍÓÚáéíóúÑñÜü])\1{2,}/i.test(name)) return false;

  const words = name
    .split(/\s+/)
    .map(function (w) {
      return w.replace(/^['-]+|['-]+$/g, '');
    })
    .filter(function (w) {
      return w.replace(/['-]/g, '').length >= 2;
    });

  if (words.length < 2) return false;

  for (let i = 0; i < words.length; i++) {
    const key = normalizeMatchKey(words[i]).replace(/['-]/g, '');
    if (FAKE_WORDS[key]) return false;
    if (!/[aeiouy]/.test(key)) return false;
  }

  if (words.length === 2 && normalizeMatchKey(words[0]) === normalizeMatchKey(words[1])) {
    return false;
  }

  return true;
}

function parseCompanionNames(rawNames, expectedCount, guestName) {
  let list = [];
  if (Array.isArray(rawNames)) {
    list = rawNames.map(function (item) {
      return formatDisplayName(sanitizeCell(item, 80));
    });
  } else if (typeof rawNames === 'string' && rawNames.trim()) {
    list = rawNames
      .split(/[,;\n]+/)
      .map(function (item) {
        return formatDisplayName(sanitizeCell(item, 80));
      })
      .filter(Boolean);
  }

  if (list.length < expectedCount) {
    return {
      ok: false,
      error: 'Debés escribir el nombre y apellido completo de cada acompañante.',
    };
  }

  const trimmed = list.slice(0, expectedCount);
  const seen = {};
  const guestKey = normalizeMatchKey(guestName);

  for (let i = 0; i < trimmed.length; i++) {
    const compName = trimmed[i];
    if (!isValidFullName(compName)) {
      return {
        ok: false,
        error: 'Revisá el nombre y apellido real del acompañante ' + (i + 1) + '.',
      };
    }
    const key = normalizeMatchKey(compName);
    if (key === guestKey) {
      return {
        ok: false,
        error: 'No hace falta repetirte en acompañantes; escribí el nombre de tu acompañante.',
      };
    }
    if (seen[key]) {
      return {
        ok: false,
        error: 'Hay nombres de acompañantes repetidos; ingresá cada persona una sola vez.',
      };
    }
    seen[key] = true;
  }

  return { ok: true, list: trimmed, formatted: trimmed.join(', ') };
}

function formatTimestamp(date) {
  return Utilities.formatDate(date, TIMEZONE, 'dd/MM/yyyy HH:mm');
}

function getFormulaSeparator(ss) {
  const locale = String(ss.getSpreadsheetLocale() || 'es_AR').toLowerCase();
  const commaLocales =
    /^(en_|es_mx|es_us|es_gt|es_hn|es_ni|es_pa|es_pr|es_sv|es_do|ja_|ko_|zh_|th_|he_|hi_)/;
  return commaLocales.test(locale) ? ',' : ';';
}

function styleHeaderRow(sheet, headers) {
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setBackground('#531B24')
    .setFontColor('#F3ECE2')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
}

function ensureFilter(sheet, columnCount) {
  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    if (existingFilter.getRange().getNumColumns() === columnCount) {
      return;
    }
    existingFilter.remove();
  }
  const maxRows = Math.min(sheet.getMaxRows(), Math.max(sheet.getLastRow(), 250));
  sheet.getRange(1, 1, maxRows, columnCount).createFilter();
}

function configureRsvpSheet(rsvpSheet) {
  styleHeaderRow(rsvpSheet, [
    'Fecha_Hora',
    'Nombre_Apellido',
    'Estado',
    'Cantidad_Personas',
    'Acompanantes',
    'Menu_Restricciones',
    'Detalle_Restriccion',
    'Mensaje_Novios',
    'Registro',
  ]);

  rsvpSheet.setColumnWidth(1, 155);
  rsvpSheet.setColumnWidth(2, 230);
  rsvpSheet.setColumnWidth(3, 130);
  rsvpSheet.setColumnWidth(4, 140);
  rsvpSheet.setColumnWidth(5, 340);
  rsvpSheet.setColumnWidth(6, 155);
  rsvpSheet.setColumnWidth(7, 220);
  rsvpSheet.setColumnWidth(8, 280);
  rsvpSheet.setColumnWidth(9, 120);

  rsvpSheet.getRange('C2:D500').setHorizontalAlignment('center');
  rsvpSheet.getRange('E2:H500').setWrap(true);

  const statusRange = rsvpSheet.getRange('C2:C500');
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Confirmado', 'No asiste'], true)
    .setAllowInvalid(false)
    .build();
  statusRange.setDataValidation(rule);

  const yesFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('Confirmado')
    .setBackground('#E6F4EA')
    .setFontColor('#1E6B3A')
    .setBold(true)
    .setRanges([statusRange])
    .build();
  const noFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('No asiste')
    .setBackground('#FCE8E6')
    .setFontColor('#8C1D2D')
    .setBold(true)
    .setRanges([statusRange])
    .build();
  rsvpSheet.setConditionalFormatRules([yesFormat, noFormat]);

  ensureFilter(rsvpSheet, 9);
}

function configureMusicSheet(musicSheet) {
  styleHeaderRow(musicSheet, ['Fecha_Hora', 'Invitado', 'Cancion', 'Artista', 'Link_Opcional']);
  musicSheet.setColumnWidth(1, 155);
  musicSheet.setColumnWidth(2, 210);
  musicSheet.setColumnWidth(3, 250);
  musicSheet.setColumnWidth(4, 210);
  musicSheet.setColumnWidth(5, 280);
  ensureFilter(musicSheet, 5);
}

function writeSummarySheet(ss, summarySheet) {
  const sep = getFormulaSeparator(ss);
  styleHeaderRow(summarySheet, ['Indicador', 'Cantidad']);
  const lastRow = summarySheet.getLastRow();
  if (lastRow >= 2) {
    summarySheet.getRange(2, 1, lastRow - 1, 2).clearContent();
  }
  summarySheet.getRange(2, 1, 6, 1).setValues([
    ['Respuestas Confirmadas (grupos / titulares)'],
    ['No Confirmados (No asisten)'],
    ['Total Personas Confirmadas (titulares + acompañantes)'],
    ['Menús Especiales (No estándar)'],
    ['Mensajes Recibidos'],
    ['Canciones Sugeridas'],
  ]);
  summarySheet.getRange(2, 2, 6, 1).setFormulas([
    ['=COUNTIF(' + SHEET_RSVP + '!C2:C' + sep + '"Confirmado")'],
    ['=COUNTIF(' + SHEET_RSVP + '!C2:C' + sep + '"No asiste")'],
    ['=SUMIF(' + SHEET_RSVP + '!C2:C' + sep + '"Confirmado"' + sep + SHEET_RSVP + '!D2:D)'],
    [
      '=COUNTIFS(' +
        SHEET_RSVP +
        '!C2:C' +
        sep +
        '"Confirmado"' +
        sep +
        SHEET_RSVP +
        '!F2:F' +
        sep +
        '"<>Estándar"' +
        sep +
        SHEET_RSVP +
        '!F2:F' +
        sep +
        '"<>")',
    ],
    ['=COUNTA(' + SHEET_RSVP + '!H2:H)'],
    ['=COUNTA(' + SHEET_MUSIC + '!C2:C)'],
  ]);
  summarySheet.setColumnWidth(1, 390);
  summarySheet.setColumnWidth(2, 140);
  summarySheet.getRange('B2:B7').setFontWeight('bold').setHorizontalAlignment('center');
}

function writeAttendingSheet(ss, attendingSheet) {
  const sep = getFormulaSeparator(ss);
  styleHeaderRow(attendingSheet, [
    'Nombre_Apellido',
    'Estado',
    'Cantidad_Personas',
    'Acompanantes',
    'Menu_Restricciones',
    'Detalle_Restriccion',
  ]);
  attendingSheet.setColumnWidth(1, 230);
  attendingSheet.setColumnWidth(2, 120);
  attendingSheet.setColumnWidth(3, 140);
  attendingSheet.setColumnWidth(4, 340);
  attendingSheet.setColumnWidth(5, 155);
  attendingSheet.setColumnWidth(6, 220);

  const lastRow = attendingSheet.getLastRow();
  if (lastRow >= 2) {
    attendingSheet.getRange(2, 1, lastRow - 1, 6).clearContent();
  }
  attendingSheet
    .getRange('A2')
    .setFormula(
      '=IFERROR(FILTER(' +
        SHEET_RSVP +
        '!B2:G' +
        sep +
        SHEET_RSVP +
        '!C2:C="Confirmado")' +
        sep +
        '"Todavía no hay invitados confirmados")'
    );
}

function ensureSheets(ss) {
  let rsvpSheet = ss.getSheetByName(SHEET_RSVP);
  if (!rsvpSheet) {
    rsvpSheet = ss.insertSheet(SHEET_RSVP);
    configureRsvpSheet(rsvpSheet);
  } else if (String(rsvpSheet.getRange('I1').getValue()).trim() !== 'Registro') {
    configureRsvpSheet(rsvpSheet);
  }

  let musicSheet = ss.getSheetByName(SHEET_MUSIC);
  if (!musicSheet) {
    musicSheet = ss.insertSheet(SHEET_MUSIC);
    configureMusicSheet(musicSheet);
  }

  let attendingSheet = ss.getSheetByName(SHEET_ATTENDING);
  if (!attendingSheet) {
    attendingSheet = ss.insertSheet(SHEET_ATTENDING);
    writeAttendingSheet(ss, attendingSheet);
  }

  let summarySheet = ss.getSheetByName(SHEET_SUMMARY);
  if (!summarySheet) {
    summarySheet = ss.insertSheet(SHEET_SUMMARY, 0);
    writeSummarySheet(ss, summarySheet);
  }

  return { rsvpSheet, musicSheet, attendingSheet, summarySheet };
}

function findGuestRow(rsvpSheet, fullName, previousFullName) {
  const lastRow = rsvpSheet.getLastRow();
  if (lastRow < 2) return null;

  const targetKey = normalizeMatchKey(fullName);
  const prevKey = previousFullName ? normalizeMatchKey(previousFullName) : '';
  const values = rsvpSheet.getRange(2, 1, lastRow - 1, 9).getValues();

  // Prioridad 1: coincidencia por nombre actual (sin distinguir mayúsculas/minúsculas ni tildes)
  for (let i = 0; i < values.length; i++) {
    const rowName = String(values[i][1] || '').trim();
    if (rowName && normalizeMatchKey(rowName) === targetKey) {
      return { rowNumber: i + 2, rowValues: values[i] };
    }
  }

  // Prioridad 2: si el invitado corrigió su nombre desde el mismo dispositivo
  if (prevKey && prevKey !== targetKey) {
    for (let i = 0; i < values.length; i++) {
      const rowName = String(values[i][1] || '').trim();
      if (rowName && normalizeMatchKey(rowName) === prevKey) {
        return { rowNumber: i + 2, rowValues: values[i] };
      }
    }
  }

  return null;
}

function inicializarPlanilla() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const { rsvpSheet, musicSheet, attendingSheet, summarySheet } = ensureSheets(ss);
  configureRsvpSheet(rsvpSheet);
  configureMusicSheet(musicSheet);
  writeSummarySheet(ss, summarySheet);
  writeAttendingSheet(ss, attendingSheet);
  SpreadsheetApp.flush();
}

function doGet(e) {
  try {
    const action = e && e.parameter && e.parameter.action ? String(e.parameter.action) : '';
    if (action === 'lookup') {
      const name = e && e.parameter && e.parameter.name ? sanitizeCell(e.parameter.name, 80) : '';
      if (!isValidFullName(name)) {
        return jsonResponse({ ok: true, found: false });
      }
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const rsvpSheet = ss.getSheetByName(SHEET_RSVP);
      if (!rsvpSheet) return jsonResponse({ ok: true, found: false });

      const found = findGuestRow(rsvpSheet, name, '');
      if (!found) return jsonResponse({ ok: true, found: false });

      const row = found.rowValues;
      const attending = String(row[2] || '').trim() === 'Confirmado';
      const companionText = String(row[4] || '').trim();
      const companionNames = companionText
        ? companionText
            .split(/[,;\n]+/)
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean)
            .slice(0, MAX_COMPANIONS)
        : [];

      return jsonResponse({
        ok: true,
        found: true,
        record: {
          fullName: String(row[1] || '').trim(),
          attending: attending,
          guestsCount: attending ? Math.max(1, Math.min(MAX_TOTAL_PEOPLE, Number(row[3]) || 1)) : 0,
          companionNames: companionNames,
          companions: companionText,
          dietary: String(row[5] || 'Estándar').trim(),
          dietaryDetail: String(row[6] || '').trim(),
          message: String(row[7] || '').trim(),
        },
      });
    }

    return jsonResponse({
      ok: true,
      service: 'ines-ronaldo-wedding-sheets',
      status: 'ready',
      scriptVersion: SCRIPT_VERSION,
      maxTotalPeople: MAX_TOTAL_PEOPLE,
      maxCompanions: MAX_COMPANIONS,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Error interno' });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : '{}');

    // Honeypot anti-bots
    if (data && data.website && String(data.website).trim() !== '') {
      return jsonResponse({ ok: true, ignored: true });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const { rsvpSheet, musicSheet } = ensureSheets(ss);
    const now = formatTimestamp(new Date());

    if (data.type === 'rsvp') {
      const fullName = formatDisplayName(sanitizeCell(data.fullName, 80));
      const previousFullName = formatDisplayName(sanitizeCell(data.previousFullName, 80));

      if (!isValidFullName(fullName)) {
        return jsonResponse({
          ok: false,
          code: 'INVALID_NAME',
          error: 'Ingresá tu nombre y apellido real y completo.',
        });
      }

      const attending = Boolean(data.attending);
      let guestsCount = 0;
      if (attending) {
        const parsedCount = Number(data.guestsCount || 1);
        if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > MAX_TOTAL_PEOPLE) {
          return jsonResponse({
            ok: false,
            code: 'MAX_PEOPLE_EXCEEDED',
            error: 'Se permiten como máximo ' + MAX_TOTAL_PEOPLE + ' personas por confirmación.',
          });
        }
        guestsCount = parsedCount;
      }

      let companionsFormatted = '';
      if (attending && guestsCount > 1) {
        const expectedCompanions = guestsCount - 1;
        const rawCompanions =
          Array.isArray(data.companionNames) && data.companionNames.length > 0
            ? data.companionNames
            : data.companions;
        const compCheck = parseCompanionNames(rawCompanions, expectedCompanions, fullName);
        if (!compCheck.ok) {
          return jsonResponse({
            ok: false,
            code: 'INVALID_COMPANIONS',
            error: compCheck.error,
          });
        }
        companionsFormatted = compCheck.formatted;
      }

      const dietary = attending ? sanitizeCell(data.dietary || 'Estándar', 40) : '-';
      const dietaryDetail = attending ? sanitizeCell(data.dietaryDetail || '', 120) : '';
      const message = sanitizeCell(data.message || '', 260);

      const existing = findGuestRow(rsvpSheet, fullName, previousFullName);
      const rowPayload = [
        now,
        fullName,
        attending ? 'Confirmado' : 'No asiste',
        guestsCount,
        companionsFormatted,
        dietary,
        dietaryDetail,
        message,
        existing ? 'Actualizado' : 'Nuevo',
      ];

      if (existing) {
        rsvpSheet.getRange(existing.rowNumber, 1, 1, 9).setValues([rowPayload]);
        return jsonResponse({
          ok: true,
          type: 'rsvp',
          action: 'updated',
          guestsCount: guestsCount,
          companions: companionsFormatted,
          savedAt: now,
        });
      }

      rsvpSheet.appendRow(rowPayload);
      return jsonResponse({
        ok: true,
        type: 'rsvp',
        action: 'created',
        guestsCount: guestsCount,
        companions: companionsFormatted,
        savedAt: now,
      });
    }

    if (data.type === 'music') {
      const guestName = formatDisplayName(sanitizeCell(data.guestName || 'Invitado', 80));
      const songTitle = sanitizeCell(data.songTitle, 100);
      const artist = sanitizeCell(data.artist, 100);
      const songUrl = sanitizeCell(data.songUrl, 220);

      if (songTitle.length < 2 || artist.length < 2) {
        return jsonResponse({
          ok: false,
          code: 'INVALID_SONG',
          error: 'Indicá el nombre de la canción y el artista.',
        });
      }

      musicSheet.appendRow([now, guestName, songTitle, artist, songUrl]);
      return jsonResponse({ ok: true, type: 'music', action: 'created', savedAt: now });
    }

    return jsonResponse({ ok: false, error: 'Tipo de envío no válido' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Error interno' });
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
