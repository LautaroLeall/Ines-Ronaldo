import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_COMPANIONS,
  MAX_TOTAL_PEOPLE,
  formatDisplayName,
  normalizeMatchKey,
  validateRealFullName,
  validateRsvpForm,
} from '../src/utils/rsvpValidation.js';

test('normaliza mayúsculas, minúsculas y tildes para detectar el mismo invitado', () => {
  assert.equal(normalizeMatchKey('MARTINA GOMEZ'), normalizeMatchKey('martina gómez'));
  assert.equal(normalizeMatchKey('  Juan   de la Cruz '), normalizeMatchKey('juan de la cruz'));
  assert.equal(formatDisplayName('martina gomez'), 'Martina Gomez');
  assert.equal(formatDisplayName('JUAN DE LA CRUZ'), 'Juan de la Cruz');
  assert.equal(formatDisplayName("sofia o'connor"), "Sofia O'Connor");
});

test('rechaza nombres falsos, números, teclazos o solo una palabra', () => {
  assert.equal(validateRealFullName('Juan').valid, false);
  assert.equal(validateRealFullName('Martina 123').valid, false);
  assert.equal(validateRealFullName('asdfg hjklm').valid, false);
  assert.equal(validateRealFullName('Test Prueba').valid, false);
  assert.equal(validateRealFullName('Juannn Perez').valid, false);
  assert.equal(validateRealFullName('Juan Juan').valid, false);
  assert.equal(validateRealFullName('bcdfg hjklm').valid, false);
  assert.equal(validateRealFullName('martina gómez').valid, true);
  assert.equal(validateRealFullName('LUCAS FERNÁNDEZ').valid, true);
});

test('valida máximo 3 personas (titular + máx. 2 acompañantes) y detecta duplicados sin importar mayúsculas/tildes', () => {
  assert.equal(MAX_TOTAL_PEOPLE, 3);
  assert.equal(MAX_COMPANIONS, 2);

  const okAll3 = validateRsvpForm({
    fullName: 'martina gomez',
    attending: true,
    guestsCount: 3,
    companionNames: ['LUCAS PEREZ', 'Camila Sosa'],
  });
  assert.equal(okAll3.valid, true);
  assert.equal(okAll3.guestsCount, 3);
  assert.equal(okAll3.formattedCompanions.length, 2);

  // Si alguien intenta pasar más de 3 personas, se limita automáticamente a MAX_TOTAL_PEOPLE (3)
  const clamped = validateRsvpForm({
    fullName: 'martina gomez',
    attending: true,
    guestsCount: 5,
    companionNames: ['LUCAS PEREZ', 'Camila Sosa'],
  });
  assert.equal(clamped.valid, true);
  assert.equal(clamped.guestsCount, 3);
  assert.equal(clamped.formattedCompanions.length, 2);

  const dupSelf = validateRsvpForm({
    fullName: 'Martina Gómez',
    attending: true,
    guestsCount: 2,
    companionNames: ['MARTINA GOMEZ'],
  });
  assert.equal(dupSelf.valid, false);
  assert.ok(dupSelf.errors.companionNames?.[0]);

  const dupComp = validateRsvpForm({
    fullName: 'Martina Gómez',
    attending: true,
    guestsCount: 3,
    companionNames: ['lucas pérez', 'LUCAS PEREZ'],
  });
  assert.equal(dupComp.valid, false);
  assert.ok(dupComp.errors.companionNames?.[1]);

  const notAttending = validateRsvpForm({
    fullName: 'MARTINA GOMEZ',
    attending: false,
    guestsCount: 3,
    companionNames: ['', ''],
  });
  assert.equal(notAttending.valid, true);
  assert.equal(notAttending.guestsCount, 0);
  assert.deepEqual(notAttending.formattedCompanions, []);
});
