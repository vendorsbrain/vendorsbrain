import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { IMAGES } from '../data/agencyData';

const WEAVE_CHARS = 'AB GLOBAL'.split('');

export function Preloader() {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>(() =>
    prefersReducedMotion ? 'done' : 'loading'
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setPhase('done');
      return;
    }
    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 950);
    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 1550);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100000] flex flex-col items-center justify-center gap-gutter-lg bg-[#05080F] text-white select-none overflow-hidden"
          aria-live="polite"
          aria-label="Loading AB GLOBAL"
        >
          {/* SocialOnTable .preloader-ball-wrap + .preloader-ball-inner + .preloader-ball-shadow + #weave-anim */}
          <div className="relative flex items-center gap-7 px-8 py-5">
            <div className="relative w-10 h-16 flex items-center justify-center">
              <div
                className={`w-3.5 h-3.5 rounded-full bg-brand-orange shadow-[0_0_20px_rgba(255,107,30,0.9)] ${
                  phase === 'exiting' ? 'preloader-ball-exit' : 'preloader-ball-bounce'
                }`}
              />
              {phase === 'loading' && (
                <div className="absolute bottom-1 left-1/2 w-5 h-1 rounded-full bg-brand-orange/85 preloader-shadow-pulse" />
              )}
            </div>

            <div
              className={`flex items-center gap-gutter-md transition-opacity duration-300 ${
                phase === 'exiting' ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-white p-0.5 shadow-lg overflow-hidden shrink-0 ring-2 ring-brand-orange/50">
                <img
                  src={IMAGES.logo}
                  alt="AB GLOBAL"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div className="flex flex-col">
                <div
                  id="weave-anim"
                  className="font-headline text-headline-md tracking-wider text-white"
                >
                  {WEAVE_CHARS.map((ch, i) => (
                    <span
                      key={i}
                      style={{ animationDelay: `${i * 0.05}s` }}
                      className="weave-anim-char"
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-mono-sm text-brand-gold uppercase">
                  Technology Meets Creativity
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('done')}
            className="font-mono text-mono-sm text-dark-on-surface-variant hover:text-brand-orange underline underline-offset-4 cursor-pointer"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
