import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Lenis from 'lenis';
import { Toaster } from 'sonner';
import { weddingConfig } from './data/weddingConfig.js';
import { useAudioPlayer } from './hooks/useAudioPlayer.js';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { ResilientImage } from './components/ui/ResilientImage.jsx';
import { AmbientFloralStage } from './components/ui/AmbientFloralStage.jsx';
import { DesktopAmbientCanvas } from './components/ui/DesktopAmbientCanvas.jsx';
import { Preloader } from './components/sections/Preloader.jsx';
import { Envelope3D } from './components/sections/Envelope3D.jsx';
import { HeroEditorial } from './components/sections/HeroEditorial.jsx';
import { CountdownSection } from './components/sections/CountdownSection.jsx';
import { EventCardSection } from './components/sections/EventCardSection.jsx';
import { InteractiveCalendar } from './components/sections/InteractiveCalendar.jsx';
import { PolaroidCarousel } from './components/sections/PolaroidCarousel.jsx';
import { InfoCardsStack } from './components/sections/InfoCardsStack.jsx';
import { GiftsSection } from './components/sections/GiftsSection.jsx';
import { PhotoUploadSection } from './components/sections/PhotoUploadSection.jsx';
import { RsvpSection } from './components/sections/RsvpSection.jsx';
import { FooterSection } from './components/sections/FooterSection.jsx';
import { DressCodeDrawer } from './components/drawers/DressCodeDrawer.jsx';
import { TipsDrawer } from './components/drawers/TipsDrawer.jsx';
import { GiftsDrawer } from './components/drawers/GiftsDrawer.jsx';
import { MusicSuggestDrawer } from './components/drawers/MusicSuggestDrawer.jsx';
import { RsvpFormDrawer } from './components/drawers/RsvpFormDrawer.jsx';
import { AudioFloatingButton } from './components/AudioFloatingButton.jsx';

function loadSavedRsvp() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(weddingConfig.storage.rsvpKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [phase, setPhase] = useState('preloader'); // 'preloader' | 'envelope' | 'invitation'
  const [activeDrawer, setActiveDrawer] = useState(null); // null | 'rsvp' | 'music' | 'gifts' | 'dressCode' | 'tips'
  const [savedRsvp, setSavedRsvp] = useState(loadSavedRsvp);
  const lenisRef = useRef(null);

  const { isPlaying, playWithFadeIn, pause, togglePlay } = useAudioPlayer(
    weddingConfig.audio.src,
    {
      targetVolume: weddingConfig.audio.targetVolume,
      fadeDurationMs: weddingConfig.audio.fadeDurationMs,
    }
  );

  // Scroll inercial suave con Lenis (se pausa automáticamente al abrir un drawer)
  useEffect(() => {
    if (phase !== 'invitation') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [phase]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (activeDrawer) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [activeDrawer]);

  const handlePreloaderComplete = useCallback(() => {
    setPhase('envelope');
  }, []);

  const handleOpenWithMusic = useCallback(() => {
    playWithFadeIn();
  }, [playWithFadeIn]);

  const handleOpenSilent = useCallback(() => {
    pause();
  }, [pause]);

  const handleEnvelopeFinished = useCallback(() => {
    setPhase('invitation');
    window.scrollTo(0, 0);
  }, []);

  const handleReplayEnvelope = useCallback(() => {
    setActiveDrawer(null);
    pause();
    setPhase('envelope');
    window.scrollTo(0, 0);
  }, [pause]);

  const handleRsvpSaved = useCallback((record) => {
    setSavedRsvp(record);
    try {
      window.localStorage.setItem(weddingConfig.storage.rsvpKey, JSON.stringify(record));
    } catch {
      // Ignorar cuota de almacenamiento
    }
  }, []);

  const closeDrawer = useCallback(() => setActiveDrawer(null), []);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#531B24',
              color: '#F3ECE2',
              border: '1px solid #C6B7A2',
              fontFamily: "'Montserrat', sans-serif",
            },
          }}
        />

        {/* Fondo ambiental burdeo oscuro para desktop */}
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-20 bg-burdeo-950 bg-burdeo-radial pointer-events-none"
        />

        {/* Escenario panorámico exclusivo de PC (mouse-parallax, bokeh, ramos laterales y barra de navegación) */}
        <DesktopAmbientCanvas
          showNavigation={phase === 'invitation'}
          hideNavigation={Boolean(activeDrawer)}
        />

        {/*
          Capa fija iOS-safe para la columna editorial (NUNCA background-attachment: fixed):
          Muestra la foto vertical de los novios (con respaldo editorial burdeo/floral elegante
          hasta cargar las fotos definitivas) + overlay rgba(38, 12, 17, 0.58).
        */}
        <div
          aria-hidden="true"
          className="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] -z-10 overflow-hidden pointer-events-none shadow-editorial"
        >
          <ResilientImage
            src={weddingConfig.assets.heroPhoto}
            alt=""
            loading="eager"
            className="w-full h-full object-cover object-center"
            fallback={
              <div className="relative w-full h-full bg-gradient-to-b from-[#3A1118] via-[#531B24] to-[#260B10] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(231,216,195,0.22),transparent_62%)]" />
                <ResilientImage
                  src={weddingConfig.assets.floralVertical}
                  alt=""
                  loading="eager"
                  className="w-72 opacity-22 mix-blend-luminosity scale-110 select-none"
                />
              </div>
            }
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'var(--overlay-foto)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-burdeo-950/35 via-transparent to-burdeo-950/55" />
        </div>

        <AnimatePresence mode="wait">
          {phase === 'preloader' && (
            <Preloader key="preloader" onComplete={handlePreloaderComplete} />
          )}

          {phase === 'envelope' && (
            <Envelope3D
              key="envelope-3d"
              onOpenWithMusic={handleOpenWithMusic}
              onOpenSilent={handleOpenSilent}
              onAnimationComplete={handleEnvelopeFinished}
            />
          )}

          {phase === 'invitation' && (
            <motion.div
              key="invitation-main"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 min-h-dvh w-full flex justify-center"
            >
              {/* Escenario animado de fondo: marco arena, pétalos cayendo y destellos cálidos */}
              <AmbientFloralStage />

              {/* Columna editorial 100% mobile-first centrada en desktop (max-w-[460px]) */}
              <main className="relative z-10 w-full max-w-[460px] min-h-dvh shadow-editorial overflow-x-clip">
                <HeroEditorial />
                <CountdownSection />
                <EventCardSection />
                <InteractiveCalendar />
                <PolaroidCarousel />
                <InfoCardsStack
                  onOpenMusic={() => setActiveDrawer('music')}
                  onOpenDressCode={() => setActiveDrawer('dressCode')}
                  onOpenTips={() => setActiveDrawer('tips')}
                />
                <GiftsSection onOpenGifts={() => setActiveDrawer('gifts')} />
                <PhotoUploadSection />
                <RsvpSection
                  savedRsvp={savedRsvp}
                  onOpenRsvp={() => setActiveDrawer('rsvp')}
                />
                <FooterSection onReplayEnvelope={handleReplayEnvelope} />
              </main>

              {/* Reproductor flotante persistente con ecualizador */}
              <AudioFloatingButton isPlaying={isPlaying} onTogglePlay={togglePlay} />

              {/* Paneles deslizables (BottomSheet en móvil / SideDrawer en desktop) */}
              <DressCodeDrawer
                isOpen={activeDrawer === 'dressCode'}
                onClose={closeDrawer}
              />
              <TipsDrawer
                isOpen={activeDrawer === 'tips'}
                onClose={closeDrawer}
              />
              <GiftsDrawer
                isOpen={activeDrawer === 'gifts'}
                onClose={closeDrawer}
              />
              <MusicSuggestDrawer
                isOpen={activeDrawer === 'music'}
                onClose={closeDrawer}
                defaultGuestName={savedRsvp?.fullName || ''}
              />
              <RsvpFormDrawer
                isOpen={activeDrawer === 'rsvp'}
                onClose={closeDrawer}
                savedRsvp={savedRsvp}
                onRsvpSaved={handleRsvpSaved}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </ErrorBoundary>
  );
}
