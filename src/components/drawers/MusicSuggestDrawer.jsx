import { useEffect, useState } from 'react';
import { Loader2, Music2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { weddingConfig } from '../../data/weddingConfig.js';
import { isSheetsConfigured, submitMusicSuggestionToSheet } from '../../services/sheetsApi.js';
import { InteractiveSheet } from '../ui/InteractiveSheet.jsx';

function loadSavedSongs() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(weddingConfig.storage.musicKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function MusicSuggestDrawer({ isOpen, onClose, defaultGuestName = '' }) {
  const [guestName, setGuestName] = useState(defaultGuestName);
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [songUrl, setSongUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentSongs, setRecentSongs] = useState(loadSavedSongs);

  useEffect(() => {
    if (defaultGuestName && !guestName) {
      setGuestName(defaultGuestName);
    }
  }, [defaultGuestName, guestName]);

  const validate = () => {
    const next = {};
    if (!songTitle.trim() || songTitle.trim().length < 2) {
      next.songTitle = 'Ingresá el nombre de la canción.';
    }
    if (!artist.trim() || artist.trim().length < 2) {
      next.artist = 'Contanos qué artista o banda la interpreta.';
    }
    if (songUrl.trim() && !/^https?:\/\/.+/i.test(songUrl.trim())) {
      next.songUrl = 'Si pegás un link, asegurate de que empiece con https://';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    setIsSubmitting(true);
    const payload = {
      guestName: guestName.trim() || 'Invitado',
      songTitle: songTitle.trim(),
      artist: artist.trim(),
      songUrl: songUrl.trim(),
    };

    try {
      if (isSheetsConfigured()) {
        const result = await submitMusicSuggestionToSheet(payload);
        if (!result.ok) {
          toast.error(result.error || 'No pudimos enviar tu sugerencia. Intentá nuevamente.');
          setIsSubmitting(false);
          return;
        }
      }

      const nextList = [
        { ...payload, createdAt: Date.now() },
        ...recentSongs,
      ].slice(0, 6);
      setRecentSongs(nextList);
      try {
        window.localStorage.setItem(weddingConfig.storage.musicKey, JSON.stringify(nextList));
      } catch {
        // Ignorar si localStorage no está disponible
      }

      setSongTitle('');
      setArtist('');
      setSongUrl('');
      setErrors({});
      toast.success('¡Temazo anotado! Gracias por sumarlo a la fiesta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <InteractiveSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Sugerir canción"
      subtitle="Contanos qué tema no puede faltar en la pista de baile"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="music-guest-name" className="font-sans text-xs font-medium text-burdeo-900">
            Tu nombre (opcional)
          </label>
          <input
            id="music-guest-name"
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Ej. Sofía"
            className="w-full min-h-[46px] rounded-xl bg-white/85 border border-arena px-4 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:border-burdeo-700 focus:ring-2 focus:ring-burdeo-700/20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="music-song-title" className="font-sans text-xs font-medium text-burdeo-900">
            Nombre de la canción *
          </label>
          <input
            id="music-song-title"
            type="text"
            required
            value={songTitle}
            onChange={(e) => {
              setSongTitle(e.target.value);
              if (errors.songTitle) setErrors((prev) => ({ ...prev, songTitle: '' }));
            }}
            placeholder="Ej. Universo Paralelo"
            aria-invalid={Boolean(errors.songTitle)}
            className="w-full min-h-[46px] rounded-xl bg-white/85 border border-arena px-4 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:border-burdeo-700 focus:ring-2 focus:ring-burdeo-700/20"
          />
          {errors.songTitle && (
            <span className="font-sans text-xs text-burdeo-700">{errors.songTitle}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="music-artist" className="font-sans text-xs font-medium text-burdeo-900">
            Artista o banda *
          </label>
          <input
            id="music-artist"
            type="text"
            required
            value={artist}
            onChange={(e) => {
              setArtist(e.target.value);
              if (errors.artist) setErrors((prev) => ({ ...prev, artist: '' }));
            }}
            placeholder="Ej. La Konga"
            aria-invalid={Boolean(errors.artist)}
            className="w-full min-h-[46px] rounded-xl bg-white/85 border border-arena px-4 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:border-burdeo-700 focus:ring-2 focus:ring-burdeo-700/20"
          />
          {errors.artist && (
            <span className="font-sans text-xs text-burdeo-700">{errors.artist}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="music-url" className="font-sans text-xs font-medium text-burdeo-900">
            Link de Spotify o YouTube (opcional)
          </label>
          <input
            id="music-url"
            type="url"
            value={songUrl}
            onChange={(e) => {
              setSongUrl(e.target.value);
              if (errors.songUrl) setErrors((prev) => ({ ...prev, songUrl: '' }));
            }}
            placeholder="https://open.spotify.com/..."
            aria-invalid={Boolean(errors.songUrl)}
            className="w-full min-h-[46px] rounded-xl bg-white/85 border border-arena px-4 py-2.5 text-[16px] text-tinta placeholder:text-tinta-suave/65 focus:outline-none focus:border-burdeo-700 focus:ring-2 focus:ring-burdeo-700/20"
          />
          {errors.songUrl && (
            <span className="font-sans text-xs text-burdeo-700">{errors.songUrl}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-burdeo-900 hover:bg-burdeo-700 disabled:opacity-65 text-marfil font-serif text-[18px] font-semibold tracking-wide shadow-tarjeta transition-colors cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Enviando sugerencia...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 text-champagne" aria-hidden="true" />
              <span>Enviar canción</span>
            </>
          )}
        </button>

        {recentSongs.length > 0 && (
          <div className="pt-4 mt-2 border-t border-arena/70 flex flex-col gap-2.5">
            <p className="font-sans text-[11px] font-semibold tracking-[0.16em] uppercase text-tinta-suave">
              Tus canciones sugeridas
            </p>
            <ul className="flex flex-col gap-2">
              {recentSongs.map((item, idx) => (
                <li
                  key={`${item.songTitle}-${idx}`}
                  className="flex items-center gap-2.5 rounded-xl bg-champagne/35 border border-arena/65 px-3.5 py-2.5 text-xs"
                >
                  <Music2 className="w-3.5 h-3.5 text-burdeo-700 shrink-0" aria-hidden="true" />
                  <span className="font-medium text-burdeo-900 truncate">{item.songTitle}</span>
                  <span className="text-tinta-suave truncate">— {item.artist}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </InteractiveSheet>
  );
}
