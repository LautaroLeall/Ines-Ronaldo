const ASSET_VERSION = '20261226v3';

function versionedAsset(assetPath, version = ASSET_VERSION) {
  if (!assetPath) return '';
  const clean = String(assetPath).split('?')[0];
  return `${clean}?v=${encodeURIComponent(version)}`;
}

export const weddingConfig = {
  couple: {
    partner1: 'Inés',
    partner2: 'Ronaldo',
    fullNames: 'Inés & Ronaldo',
    monogram: 'I & R',
    headerTagline: 'Nuevas noticias',
    heroTitle: '¡Nuestra Boda!',
    heroQuote: 'Te elijo hoy y para siempre en cada capítulo de nuestra vida.',
    envelopeStyle: 'champagne', // 'champagne' | 'burdeo'
  },
  date: {
    isoStart: '2027-02-13T18:00:00-03:00',
    isoEnd: '2027-02-14T05:00:00-03:00',
    monthLabel: 'Febrero',
    yearLabel: '2027',
    dayName: 'Sábado',
    dayNumber: 13,
    rsvpDeadline: 'A confirmar',
  },
  ceremony: {
    title: 'Ceremonia',
    time: '18:00 hs',
    venueName: 'Iglesia / Registro Civil (a confirmar)',
    address: 'Dirección a confirmar',
    mapsUrl: 'https://maps.google.com',
  },
  celebration: {
    title: 'Celebración',
    time: '20:30 hs',
    venueName: 'Salón de Eventos (a confirmar)',
    address: 'Dirección a confirmar',
    mapsUrl: 'https://maps.google.com',
  },
  audio: {
    src: versionedAsset('/audio/cancion-boda.mp3'),
    title: 'Perfect',
    artist: 'Ed Sheeran',
    targetVolume: 0.65,
    fadeDurationMs: 2000,
  },
  dressCode: {
    label: 'Elegante / Formal',
    menTitle: 'Ellos · Traje',
    menNotes: 'Traje formal completo, camisa de vestir y zapatos formales.',
    womenTitle: 'Ellas · Vestido',
    womenNotes: 'Vestido largo, midi o conjunto de gala elegante.',
    notes:
      'Con mucho cariño les pedimos evitar los tonos reservados para la novia y el burdeo reservado para el novio.',
    reservedColors: [
      { name: 'Blanco puro', role: 'Novia', swatch: '#FFFFFF', border: true },
      { name: 'Marfil / Crudo', role: 'Novia', swatch: '#F3ECE2', border: true },
      {
        name: 'Burdeo / Vino',
        role: 'Novio',
        swatch: 'linear-gradient(135deg, #6A2931 0%, #531B24 100%)',
        border: false,
      },
    ],
  },
  rsvp: {
    maxCompanions: 2,
    maxTotalPeople: 3,
    adultsOnlyBadge: 'Celebración sin niños · Solo adultos',
    adultsOnlyNotice:
      'Con todo nuestro cariño, les contamos que esta celebración será solo para adultos (sin niños).',
    adultsOnlySubnote:
      'Queremos que puedan disfrutar, brindar y bailar toda la noche con total tranquilidad.',
  },
  tips: [
    'Te recomendamos llegar 15 minutos antes de la ceremonia para ubicarte con tranquilidad.',
    'Recordá que la celebración es exclusiva para adultos (sin niños).',
    'Si tenés alguna restricción alimentaria, avisanos al confirmar tu asistencia.',
  ],
  gifts: {
    eyebrow: 'Con todo nuestro cariño',
    title: 'Mesa de Regalos',
    message:
      'Nuestro mayor regalo es poder compartir este día tan especial con vos y contar con tu cariño y compañía.',
    submessage:
      'Si además deseás hacernos un obsequio para acompañarnos en el comienzo de nuestra vida de casados, dejamos esta opción que nos ayudará a construir nuestros nuevos sueños juntos.',
    bank: 'Banco Prepago Tenpo',
    accountType: 'Cuenta Vista',
    holder: 'Inés Paula Alarcón Reyes',
    rutDisplay: '21.870.836-6',
    rutCopy: '21870836-6',
    accountNumber: '111121870836',
    email: 'inespaula70@gmail.com',
    closing: 'Gracias por ser parte de nuestra historia.',
  },
  assets: {
    waxSealHeart: versionedAsset('/images/sello-corazon.webp'),
    floralCluster: versionedAsset('/images/flores-burdeo.webp'),
    floralVertical: versionedAsset('/images/flores-burdeo-vertical.webp'),
    floralGarland: versionedAsset('/images/guirnalda-burdeo.webp'),
    rings: versionedAsset('/images/anillos.webp'),
    heroPhoto: versionedAsset('/images/hero-pareja.webp'),
  },
  gallery: [],
  storage: {
    rsvpKey: 'ines_ronaldo_rsvp_v2',
    musicKey: 'ines_ronaldo_music_v1',
  },
  links: {
    googleAppsScriptUrl: import.meta.env?.VITE_APPS_SCRIPT_URL || '',
    photosDriveFolderUrl: '',
    developerName: 'Lautaro.Dev',
    developerUrl: 'https://lautarolealdev.com/',
  },
};
