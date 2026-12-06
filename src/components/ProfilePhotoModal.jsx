import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export default function ProfilePhotoModal({ photo, onClose }) {
  const modalRef = useRef(null);

  useGSAP(
    () => {
      if (!photo) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-photo-backdrop', {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
        });
        gsap.from('.gsap-photo-frame', {
          scale: 0.85,
          y: 16,
          opacity: 0,
          duration: 0.38,
          ease: 'back.out(1.4)',
        });
      });
    },
    { scope: modalRef, dependencies: [photo] }
  );

  if (!photo) return null;

  return (
    <div ref={modalRef}>
      <div
        className="gsap-photo-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-gradient-to-br from-[#CFE0F5]/65 via-[#F7DFE0]/55 to-[#DCE8F7]/65"
        onClick={onClose}
      >
        <div
          className={`gsap-photo-frame relative flex flex-col items-center gap-3 ${
            photo.fullSize ? 'max-w-[90vw]' : 'max-w-sm w-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo"
            className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-white hover:bg-[#FAF6F0] text-xs text-[#5E524C] border border-[#EAE2D8] shadow-xs flex items-center justify-center transition-colors cursor-pointer"
          >
            ✕
          </button>

          <img
            src={photo.src}
            alt={photo.name}
            className={
              photo.fullSize
                ? 'max-w-[90vw] max-h-[80vh] w-auto h-auto rounded-2xl object-contain border-4 border-white shadow-[0_24px_64px_rgba(59,49,44,0.18)] bg-white'
                : 'w-64 h-64 sm:w-80 sm:h-80 rounded-3xl object-cover border-4 border-white shadow-[0_24px_64px_rgba(59,49,44,0.18)] bg-white'
            }
          />

          <div className="rounded-full bg-white/90 border border-[#EAE2D8] px-4 py-1.5 text-center shadow-xs">
            <p className="font-serif text-sm text-[#2E2623]">{photo.name}</p>
            {photo.subtitle && (
              <p className="text-[11px] text-[#8D7F77]">{photo.subtitle}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
