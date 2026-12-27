import { motion, useReducedMotion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import { weddingConfig } from '../../data/weddingConfig.js';
import { EDITORIAL_EASE, useSvgDraw } from '../../hooks/useSvgDraw.js';
import { FloralDivider } from '../ui/FloralDivider.jsx';
import { ResilientImage } from '../ui/ResilientImage.jsx';

const PLACEHOLDER_SLIDES = [
  {
    id: 'retrato-1',
    src: '',
    caption: 'Nuestro primer capítulo juntos',
    rotation: '-1.5deg',
  },
  {
    id: 'retrato-2',
    src: '',
    caption: 'Complicidad en cada mirada',
    rotation: '1.2deg',
  },
  {
    id: 'retrato-3',
    src: '',
    caption: 'El día que dijimos ¡sí!',
    rotation: '-1deg',
  },
  {
    id: 'retrato-4',
    src: '',
    caption: 'Lo mejor está por venir',
    rotation: '1.4deg',
  },
];

function CameraLineIcon() {
  const drawProps = useSvgDraw();

  return (
    <svg
      viewBox="0 0 64 56"
      aria-hidden="true"
      fill="none"
      className="w-12 h-11 text-burdeo-700"
    >
      <motion.rect
        {...drawProps}
        x="8"
        y="18"
        width="48"
        height="30"
        rx="4"
        stroke="#6A2931"
        strokeWidth="1.5"
      />
      <motion.path
        {...drawProps}
        d="M38 18V10H50V18"
        stroke="#C6B7A2"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <motion.circle
        {...drawProps}
        cx="30"
        cy="33"
        r="9"
        stroke="#6A2931"
        strokeWidth="1.5"
      />
      <motion.circle
        {...drawProps}
        cx="16"
        cy="25"
        r="2"
        stroke="#C6B7A2"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function PolaroidCarousel() {
  const prefersReduced = useReducedMotion();
  const slides =
    Array.isArray(weddingConfig.gallery) && weddingConfig.gallery.length > 0
      ? weddingConfig.gallery
      : PLACEHOLDER_SLIDES;

  return (
    <section
      id="retratos"
      aria-label="Retratos de nuestro amor"
      className="relative w-full text-center overflow-x-clip"
    >
      <FloralDivider position="top" />

      <div className="relative bg-marfil paper-grain py-7 flex flex-col items-center gap-4">
        <motion.div
          initial={{ opacity: 0, y: prefersReduced ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="px-6 flex flex-col items-center gap-2"
        >
          <h2 className="font-serif text-[36px] leading-[1.08] font-semibold text-burdeo-900">
            Retratos de nuestro amor
          </h2>
          <p className="font-sans text-sm text-tinta-suave">
            La clave es disfrutar cada momento
          </p>
          <div className="pt-1">
            <CameraLineIcon />
          </div>
        </motion.div>

        {/* Carrusel Polaroid 3D Coverflow */}
        <div className="w-full pt-2 pb-4 polaroid-swiper">
          <Swiper
            modules={[EffectCoverflow, Pagination]}
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView="auto"
            initialSlide={slides.length > 2 ? 1 : 0}
            coverflowEffect={{
              rotate: prefersReduced ? 0 : 22,
              stretch: 0,
              depth: prefersReduced ? 0 : 140,
              modifier: 1,
              slideShadows: !prefersReduced,
            }}
            pagination={{ clickable: true }}
            className="w-full pb-10 pt-3"
          >
            {slides.map((item, idx) => (
              <SwiperSlide
                key={item.id || idx}
                style={{ width: '272px' }}
                className="px-1.5"
              >
                <figure
                  style={{
                    transform: prefersReduced
                      ? undefined
                      : `rotate(${item.rotation || (idx % 2 === 0 ? '-1.2deg' : '1.2deg')})`,
                  }}
                  className="w-full rounded-sm bg-[#FFFDF9] p-3 pb-5 border border-arena/70 shadow-[0_18px_36px_-14px_rgba(83,27,36,0.34)] flex flex-col gap-3"
                >
                  <div className="relative w-full aspect-[4/5] rounded-[2px] overflow-hidden bg-gradient-to-br from-burdeo-900 via-burdeo-700 to-burdeo-950 flex items-center justify-center">
                    <ResilientImage
                      src={item.src}
                      alt={item.alt || item.caption}
                      className="w-full h-full object-cover"
                      fallback={
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 bg-[radial-gradient(circle_at_top,rgba(231,216,195,0.22),transparent_65%)]">
                          <ResilientImage
                            src={weddingConfig.assets.waxSealHeart}
                            alt=""
                            className="w-14 h-14 object-contain opacity-90"
                          />
                          <p className="font-serif text-2xl text-champagne font-semibold">
                            {weddingConfig.couple.monogram}
                          </p>
                          <span className="h-px w-10 bg-arena/65" />
                          <span className="font-sans text-[11px] tracking-[0.16em] uppercase text-marfil/80">
                            Foto {idx + 1} · Próximamente
                          </span>
                        </div>
                      }
                    />
                  </div>
                  <figcaption className="font-serif text-base italic text-tinta text-center px-1">
                    {item.caption}
                  </figcaption>
                </figure>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>

      <FloralDivider position="bottom" />
    </section>
  );
}
