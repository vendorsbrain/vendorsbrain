import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* ============================================================================
   0. smoothScrollToTarget — GSAP ScrollToPlugin smooth anchor & back-to-top
   ============================================================================ */
export function smoothScrollToTarget(target: string | number, offsetY = 88) {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof target === 'number') {
    if (reduced) {
      window.scrollTo(0, target);
      return;
    }
    gsap.to(window, {
      duration: 0.8,
      scrollTo: { y: target, autoKill: true },
      ease: 'power3.inOut',
    });
    return;
  }

  const selector = target.startsWith('#') ? target : `#${target}`;
  const el = document.querySelector(selector);
  if (!el) return;

  if (reduced) {
    el.scrollIntoView();
    return;
  }

  gsap.to(window, {
    duration: 0.85,
    scrollTo: { y: el, offsetY, autoKill: true },
    ease: 'power3.out',
  });
}

/* ============================================================================
   1. CustomCursor — SocialOnTable .mouseCursor (.cursor-outer + .cursor-inner)
   ============================================================================ */
export function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    let visible = false;

    const handleMove = (e: MouseEvent) => {
      if (!visible) {
        visible = true;
        outer.style.visibility = 'visible';
        inner.style.visibility = 'visible';
      }
      const pos = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      outer.style.transform = pos;
      inner.style.transform = pos;
    };

    const interactiveSelector =
      'a, button, [role="button"], .cursor-pointer, input, select, textarea';

    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest(interactiveSelector)) {
        outer.classList.add('cursor-hover');
        inner.classList.add('cursor-hover');
      }
    };

    const handleOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const related = e.relatedTarget as HTMLElement | null;
      if (
        target &&
        target.closest(interactiveSelector) &&
        (!related || !related.closest(interactiveSelector))
      ) {
        outer.classList.remove('cursor-hover');
        inner.classList.remove('cursor-hover');
      }
    };

    const handleLeave = () => {
      visible = false;
      outer.style.visibility = 'hidden';
      inner.style.visibility = 'hidden';
    };

    document.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseover', handleOver, { passive: true });
    document.addEventListener('mouseout', handleOut, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseout', handleOut);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <>
      <div
        ref={outerRef}
        aria-hidden="true"
        style={{ visibility: 'hidden' }}
        className="mouseCursor cursor-outer hidden lg:block"
      />
      <div
        ref={innerRef}
        aria-hidden="true"
        style={{ visibility: 'hidden' }}
        className="mouseCursor cursor-inner hidden lg:block"
      />
    </>
  );
}

/* ============================================================================
   2. LineShapeBackdrop — SocialOnTable 7-column .line-shape-animation
   ============================================================================ */
export function LineShapeBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl flex justify-between opacity-45 dark:opacity-35"
    >
      <div className="relative w-px h-full bg-light-outline-variant/60 dark:bg-dark-outline-variant/45 overflow-hidden">
        <span className="sot-line-droplet" />
      </div>
      <div className="relative hidden sm:block w-px h-full bg-light-outline-variant/50 dark:bg-dark-outline-variant/35 overflow-hidden">
        <span className="sot-line-droplet sot-line-droplet-2" />
      </div>
      <div className="relative hidden md:block w-px h-full bg-light-outline-variant/50 dark:bg-dark-outline-variant/35 overflow-hidden">
        <span className="sot-line-droplet sot-line-droplet-3" />
      </div>
      <div className="relative hidden lg:block w-px h-full bg-light-outline-variant/50 dark:bg-dark-outline-variant/35 overflow-hidden">
        <span className="sot-line-droplet sot-line-droplet-4" />
      </div>
      <div className="relative hidden lg:block w-px h-full bg-light-outline-variant/50 dark:bg-dark-outline-variant/35 overflow-hidden">
        <span className="sot-line-droplet sot-line-droplet-5" />
      </div>
      <div className="relative hidden sm:block w-px h-full bg-light-outline-variant/50 dark:bg-dark-outline-variant/35 overflow-hidden">
        <span className="sot-line-droplet sot-line-droplet-6" />
      </div>
      <div className="relative w-px h-full bg-light-outline-variant/60 dark:bg-dark-outline-variant/45 overflow-hidden">
        <span className="sot-line-droplet sot-line-droplet-7" />
      </div>
    </div>
  );
}

/* ============================================================================
   3. SplitCharHeadline — GSAP .char-animation + .tp-letter-span elastic stretch
   ============================================================================ */
interface SplitCharHeadlineProps {
  lines: { text: string; accent?: boolean }[];
  className?: string;
}

export function SplitCharHeadline({ lines, className = '' }: SplitCharHeadlineProps) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLHeadingElement>(null);
  const fullText = lines.map((l) => l.text).join(' ');

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion) return;

    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const chars = root.querySelectorAll('.tp-letter-span');
      gsap.set(root, { perspective: 300 });
      gsap.fromTo(
        chars,
        { x: 60, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          duration: 0.8,
          delay: 0.15,
          stagger: 0.025,
          ease: 'power3.out',
        }
      );

      if (window.matchMedia('(min-width: 1024px)').matches) {
        chars.forEach((letter) => {
          const onEnter = () => {
            gsap.to(letter, {
              scaleY: 1.3,
              y: '-14%',
              color: '#FF6B1E',
              duration: 0.2,
              ease: 'sine.out',
            });
          };
          const onLeave = () => {
            gsap.to(letter, {
              scaleY: 1,
              y: '0%',
              clearProps: 'color',
              duration: 0.22,
              ease: 'sine.out',
            });
          };
          letter.addEventListener('mouseenter', onEnter);
          letter.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            letter.removeEventListener('mouseenter', onEnter);
            letter.removeEventListener('mouseleave', onLeave);
          });
        });
      }
    }, rootRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <h1 ref={rootRef} aria-label={fullText} className={className}>
      {lines.map((line, lineIdx) => {
        const words = line.text.split(' ');
        return (
          <span
            key={lineIdx}
            aria-hidden="true"
            className={`block ${
              line.accent ? 'text-brand-orange dark:text-brand-gold' : ''
            }`}
          >
            {words.map((word, wIdx) => (
              <span key={wIdx} className="tp-word-span mr-[0.26em] last:mr-0">
                {word.split('').map((char, cIdx) => (
                  <span key={cIdx} className="tp-letter-span">
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </span>
        );
      })}
    </h1>
  );
}

/* ============================================================================
   3b. ScrubSubTitle — GSAP ScrollTrigger .tz-sub-tilte scrubbed eyebrow reveal
   ============================================================================ */
export function ScrubSubTitle({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1200px)', () => {
        const chars = el.querySelectorAll('.tz-sub-char');
        gsap.set(chars, { opacity: 0, x: 7 });
        gsap.to(chars, {
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'top 62%',
            scrub: 1,
          },
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.14,
        });
      });
    }, ref);

    return () => ctx.revert();
  }, [prefersReducedMotion, text]);

  return (
    <span ref={ref} aria-label={text} className={className}>
      <span aria-hidden="true">
        {text.split(' ').map((word, wIdx, arr) => (
          <span key={wIdx} className="inline-block whitespace-nowrap">
            {word.split('').map((ch, cIdx) => (
              <span key={cIdx} className="tz-sub-char inline-block">
                {ch}
              </span>
            ))}
            {wIdx < arr.length - 1 ? '\u00A0' : ''}
          </span>
        ))}
      </span>
    </span>
  );
}

/* ============================================================================
   4. ScrubSplitHeading — GSAP ScrollTrigger .tz-itm-title scrubbed reveal
   ============================================================================ */
interface ScrubSplitHeadingProps {
  text: string;
  as?: 'h2' | 'h3';
  className?: string;
}

export function ScrubSplitHeading({
  text,
  as = 'h2',
  className = '',
}: ScrubSplitHeadingProps) {
  const prefersReducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el || prefersReducedMotion) return;

    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const chars = el.querySelectorAll('.tp-letter-span');
        gsap.set(chars, { opacity: 0.26, x: -7 });
        gsap.to(chars, {
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 60%',
            scrub: 1,
          },
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
        });

        chars.forEach((letter) => {
          const onEnter = () => {
            gsap.to(letter, {
              scaleY: 1.26,
              y: '-12%',
              color: '#FF6B1E',
              duration: 0.18,
              ease: 'sine.out',
            });
          };
          const onLeave = () => {
            gsap.to(letter, {
              scaleY: 1,
              y: '0%',
              clearProps: 'color',
              duration: 0.2,
              ease: 'sine.out',
            });
          };
          letter.addEventListener('mouseenter', onEnter);
          letter.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            letter.removeEventListener('mouseenter', onEnter);
            letter.removeEventListener('mouseleave', onLeave);
          });
        });
      });
    }, headingRef);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [prefersReducedMotion, text]);

  const words = text.split(' ');
  const content = (
    <span aria-hidden="true">
      {words.map((word, wIdx) => (
        <span key={wIdx} className="tp-word-span mr-[0.26em] last:mr-0">
          {word.split('').map((char, cIdx) => (
            <span key={cIdx} className="tp-letter-span">
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );

  if (as === 'h3') {
    return (
      <h3 ref={headingRef} aria-label={text} className={className}>
        {content}
      </h3>
    );
  }
  return (
    <h2 ref={headingRef} aria-label={text} className={className}>
      {content}
    </h2>
  );
}

/* ============================================================================
   5. ScrollDriftText — GSAP ScrollTrigger .get-in-texts horizontal glide into place
   ============================================================================ */
export function ScrollDriftText({
  children,
  className = '',
  distance = 28,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1200px)', () => {
        gsap.fromTo(
          el,
          { x: -distance },
          {
            x: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'top 45%',
              scrub: true,
            },
          }
        );
      });
    }, ref);

    return () => ctx.revert();
  }, [prefersReducedMotion, distance]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* ============================================================================
   5b. ParallaxFrame — GSAP ScrollTrigger parallax depth (.parallaxie equivalent)
   ============================================================================ */
export function ParallaxFrame({
  children,
  className = '',
  offset = 24,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 992px)', () => {
        gsap.fromTo(
          el,
          { y: -offset },
          {
            y: offset,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });
    }, ref);

    return () => ctx.revert();
  }, [prefersReducedMotion, offset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* ============================================================================
   6. SotActionButton — GSAP .wt-hover-btn-wrapper magnetic + .btn-style-one
   ============================================================================ */
interface SotActionButtonProps {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: 'primary' | 'outline';
  className?: string;
}

export function SotActionButton({
  href,
  onClick,
  children,
  variant = 'primary',
  className = '',
}: SotActionButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !wrapperRef.current || !itemRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    gsap.to(itemRef.current, {
      duration: 0.6,
      x: ((relX - rect.width / 2) / rect.width) * 28,
      y: ((relY - rect.height / 2) / rect.height) * 28,
      ease: 'power2.out',
    });
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion || !itemRef.current) return;
    gsap.to(itemRef.current, {
      duration: 0.6,
      x: 0,
      y: 0,
      ease: 'power2.out',
    });
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (href && href.startsWith('#')) {
      e.preventDefault();
      smoothScrollToTarget(href);
    }
    onClick?.();
  };

  const baseClasses =
    variant === 'primary'
      ? 'btn-sot bg-brand-navy dark:bg-brand-orange text-white hover:bg-brand-orange dark:hover:bg-brand-gold dark:hover:text-brand-navy shadow-sm'
      : 'btn-sot border border-light-primary dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-primary dark:text-dark-on-surface hover:border-brand-orange dark:hover:border-brand-orange';

  const arrowBadgeClasses =
    variant === 'primary'
      ? 'bg-white text-brand-navy'
      : 'bg-brand-navy dark:bg-brand-orange text-white';

  const innerContent = (
    <>
      <span className={`btn-sot-arrow-left ${arrowBadgeClasses}`} aria-hidden="true">
        <span className="material-symbols-outlined text-title-md">arrow_forward</span>
      </span>
      <span className="btn-sot-title font-body text-label-lg">{children}</span>
      <span className={`btn-sot-arrow-right ${arrowBadgeClasses}`} aria-hidden="true">
        <span className="material-symbols-outlined text-title-md arrow-glyph">
          arrow_forward
        </span>
      </span>
    </>
  );

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="wt-hover-btn-wrapper inline-block"
    >
      <div ref={itemRef} className="wt-hover-btn-item inline-block">
        {href ? (
          <a
            href={href}
            onClick={handleAnchorClick}
            className={`${baseClasses} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold ${className}`}
          >
            {innerContent}
          </a>
        ) : (
          <button
            type="button"
            onClick={onClick}
            className={`${baseClasses} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold cursor-pointer ${className}`}
          >
            {innerContent}
          </button>
        )}
      </div>
    </div>
  );
}
