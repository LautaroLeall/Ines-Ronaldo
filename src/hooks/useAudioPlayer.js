import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_TARGET_VOLUME = 0.65;
const DEFAULT_FADE_MS = 2000;
const FADE_STEP_MS = 50;

/**
 * Controlador de audio mobile-first con desbloqueo garantizado dentro del gesto del usuario,
 * fade-in progresivo (0 -> 0.65 en 2s) y auto-pausa al ocultar la pestaña o bloquear el celular.
 */
export function useAudioPlayer(
  audioSrc,
  { targetVolume = DEFAULT_TARGET_VOLUME, fadeDurationMs = DEFAULT_FADE_MS } = {}
) {
  const audioRef = useRef(null);
  const fadeIntervalRef = useRef(null);
  const isPlayingRef = useRef(false);
  const resumeOnVisibleRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);

  const clearFade = useCallback(() => {
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const updatePlaying = useCallback((next) => {
    isPlayingRef.current = next;
    setIsPlaying(next);
  }, []);

  const ensureAudioElement = useCallback(() => {
    if (!audioSrc || typeof Audio === 'undefined') return null;

    if (!audioRef.current) {
      const audio = new Audio(audioSrc);
      audio.loop = true;
      audio.preload = 'metadata';
      audio.playsInline = true;

      audio.addEventListener('error', () => {
        updatePlaying(false);
      });
      audio.addEventListener('ended', () => {
        if (!audio.loop) updatePlaying(false);
      });

      audioRef.current = audio;
    }

    return audioRef.current;
  }, [audioSrc, updatePlaying]);

  const startVolumeRamp = useCallback(
    (audio, toVolume, durationMs) => {
      clearFade();
      const safeTarget = Math.min(1, Math.max(0.05, toVolume));
      const steps = Math.max(1, Math.round(durationMs / FADE_STEP_MS));
      const increment = safeTarget / steps;

      try {
        audio.volume = 0;
      } catch {
        // En iOS Safari el volumen por software es solo lectura; mantener sin fallar
        return;
      }

      let currentStep = 0;
      fadeIntervalRef.current = window.setInterval(() => {
        currentStep += 1;
        const nextVol = Math.min(safeTarget, Number((currentStep * increment).toFixed(3)));
        try {
          audio.volume = nextVol;
        } catch {
          clearFade();
          return;
        }
        if (currentStep >= steps || nextVol >= safeTarget) {
          clearFade();
        }
      }, FADE_STEP_MS);
    },
    [clearFade]
  );

  const playWithFadeIn = useCallback(
    (overrideOptions = {}) => {
      resumeOnVisibleRef.current = false;
      const audio = ensureAudioElement();
      if (!audio) return;

      const finalTarget = overrideOptions.targetVolume ?? targetVolume;
      const finalDuration = overrideOptions.fadeDurationMs ?? fadeDurationMs;

      clearFade();
      try {
        audio.volume = 0;
      } catch {
        // iOS Safari ignora asignación directa de volumen
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            updatePlaying(true);
            startVolumeRamp(audio, finalTarget, finalDuration);
          })
          .catch(() => {
            clearFade();
            updatePlaying(false);
          });
      } else {
        updatePlaying(true);
        startVolumeRamp(audio, finalTarget, finalDuration);
      }
    },
    [clearFade, ensureAudioElement, fadeDurationMs, startVolumeRamp, targetVolume, updatePlaying]
  );

  const pause = useCallback(() => {
    clearFade();
    resumeOnVisibleRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    updatePlaying(false);
  }, [clearFade, updatePlaying]);

  const togglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      pause();
    } else {
      playWithFadeIn({ fadeDurationMs: 700 });
    }
  }, [pause, playWithFadeIn]);

  useEffect(() => {
    ensureAudioElement();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isPlayingRef.current) {
          resumeOnVisibleRef.current = true;
          clearFade();
          if (audioRef.current) audioRef.current.pause();
          updatePlaying(false);
        }
      } else if (resumeOnVisibleRef.current) {
        resumeOnVisibleRef.current = false;
        playWithFadeIn({ fadeDurationMs: 900 });
      }
    };

    const handlePageHide = () => {
      clearFade();
      if (audioRef.current) audioRef.current.pause();
      updatePlaying(false);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearFade();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current.load();
        audioRef.current = null;
      }
    };
  }, [audioSrc, clearFade, ensureAudioElement, playWithFadeIn, updatePlaying]);

  return {
    isPlaying,
    playWithFadeIn,
    pause,
    togglePlay,
  };
}
