import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { CLIENT_BRANDS, CORE_VALUES, IMAGES } from '../data/agencyData';
import { HoverDistortionImage } from './HoverDistortionImage';
import {
  LineShapeBackdrop,
  ParallaxFrame,
  ScrubSplitHeading,
  ScrubSubTitle,
  SotActionButton,
  SplitCharHeadline,
  smoothScrollToTarget,
} from './KineticPrimitives';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

function AnimatedCounter({
  target,
  suffix = '',
  padTwo = false,
}: {
  target: number;
  suffix?: string;
  padTwo?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const totalFrames = 24;
    const interval = window.setInterval(() => {
      frame += 1;
      const next = Math.round((target * frame) / totalFrames);
      setValue(next);
      if (frame >= totalFrames) {
        setValue(target);
        window.clearInterval(interval);
      }
    }, 24);
    return () => window.clearInterval(interval);
  }, [inView, target]);

  const formatted = padTwo && value < 10 ? `0${value}` : `${value}`;

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function HeroAndAbout() {
  const prefersReducedMotion = useReducedMotion();
  const aboutImgWrapRef = useRef<HTMLDivElement>(null);
  const aboutImgRef = useRef<HTMLDivElement>(null);
  const circleSpinRef = useRef<HTMLDivElement>(null);

  const [heroShowcaseHovered, setHeroShowcaseHovered] = useState(false);

  // SocialOnTable .tm-gsap-animate-circle & .scale-up-img GSAP ScrollTrigger
  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (circleSpinRef.current) {
        gsap.fromTo(
          circleSpinRef.current,
          { rotate: 0, transformOrigin: 'center center' },
          {
            rotate: 180,
            ease: 'none',
            scrollTrigger: {
              trigger: circleSpinRef.current,
              scrub: 1,
              start: 'top 100%',
              end: 'top -50%',
            },
          }
        );
      }

      if (aboutImgWrapRef.current && aboutImgRef.current) {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 1024px)', () => {
          gsap.fromTo(
            aboutImgRef.current,
            { scale: 1 },
            {
              scale: 1.15,
              ease: 'none',
              scrollTrigger: {
                trigger: aboutImgWrapRef.current,
                start: 'top bottom',
                end: 'bottom center',
                scrub: 1,
              },
            }
          );
        });
      }
    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section
        id="home"
        className="relative bg-light-background dark:bg-dark-background border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
      >
        <LineShapeBackdrop />

        {/* Subtle .float-bob-y geometric accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-14 right-12 w-28 h-28 rounded-full border border-brand-orange/30 animate-float-bob-y"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-section-sm lg:py-section-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg relative">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold tracking-wide"
              >
                Digital Strategy · Creative Excellence · Business Growth
              </motion.p>

              <SplitCharHeadline
                lines={[
                  { text: 'Your Vision. Our Strategy.' },
                  { text: 'Together, We Build Digital Growth.', accent: true },
                ]}
                className="font-headline text-display-lg-mobile lg:text-display-lg text-brand-navy dark:text-dark-on-surface text-balance"
              />

              {/* SocialOnTable .hero-1 .line-ani SVG Arrow Path pointing to .circle-box */}
              <svg
                aria-hidden="true"
                viewBox="0 0 220 110"
                fill="none"
                className="hidden xl:block pointer-events-none w-44 h-20 -my-4 ml-12 text-brand-orange/70"
              >
                <path
                  d="M12 8 C 30 62, 110 38, 130 92"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="sot-arrow-path"
                />
                <path
                  d="M120 84 L131 94 L139 80"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* SocialOnTable .circle-box (cir36 + GSAP scroll rotation) + narrative */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.25 }}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg max-w-2xl"
              >
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    smoothScrollToTarget('#services');
                  }}
                  aria-label="Scroll to AB GLOBAL services"
                  className="circle-box group relative flex items-center justify-center w-24 h-24 shrink-0 rounded-full border-4 border-light-surface dark:border-dark-background ring-1 ring-light-outline-variant dark:ring-brand-orange/50 bg-brand-navy dark:bg-dark-surface-container text-white dark:text-brand-gold shadow-md hover:scale-105 transition-transform duration-200"
                >
                  <div
                    ref={circleSpinRef}
                    className="w-20 h-20 flex items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full ani-circle animate-cir36 text-brand-gold"
                      aria-hidden="true"
                    >
                      <defs>
                        <path
                          id="ab-circle-text-path"
                          d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                        />
                      </defs>
                      <text className="fill-current font-mono text-[8.4px] uppercase tracking-[2.1px]">
                        <textPath href="#ab-circle-text-path">
                          STRATEGY • CREATIVITY • GROWTH •
                        </textPath>
                      </text>
                    </svg>
                  </div>
                  <span
                    className="material-symbols-outlined arrow-icon absolute text-title-lg text-white dark:text-brand-orange group-hover:translate-y-0.5 transition-transform duration-150"
                    aria-hidden="true"
                  >
                    south_east
                  </span>
                </a>

                <div className="flex flex-col gap-gutter-sm">
                  <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    AB GLOBAL is a digital marketing and creative agency helping businesses build powerful brands, connect with their target audience, and grow in the digital world.
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    From strategic marketing and creative content to website development and influencer collaborations, we bring everything together under one roof.
                  </p>
                </div>
              </motion.div>

              {/* SocialOnTable .btn-style-one magnetic dual-arrow morphing CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.35 }}
                className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs"
              >
                <SotActionButton href="#contact" variant="primary">
                  Get Free Consultation
                </SotActionButton>

                <SotActionButton href="#services" variant="outline">
                  Explore Our Services
                </SotActionButton>
              </motion.div>

              {/* SocialOnTable .count-box summary strip */}
              <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center gap-gutter-lg font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-headline text-title-lg text-brand-navy dark:text-brand-gold">
                    <AnimatedCounter target={9} padTwo />
                  </span>
                  <span>Core Services</span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-light-outline-variant dark:text-dark-outline-variant"
                >
                  ·
                </span>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-headline text-title-lg text-brand-navy dark:text-brand-gold">
                    <AnimatedCounter target={5} padTwo />
                  </span>
                  <span>Phase Growth Process</span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-light-outline-variant dark:text-dark-outline-variant"
                >
                  ·
                </span>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-headline text-title-lg text-brand-navy dark:text-brand-gold">
                    <AnimatedCounter target={360} suffix="°" />
                  </span>
                  <span>Marketing &amp; Tech Under One Roof</span>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <ParallaxFrame offset={16}>
                <div
                  onMouseEnter={() => setHeroShowcaseHovered(true)}
                  onMouseLeave={() => setHeroShowcaseHovered(false)}
                  className="group relative rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-gutter-sm shadow-lg"
                >
                  <HoverDistortionImage
                    image1={IMAGES.heroAgency}
                    image2={IMAGES.aboutStudio}
                    alt="AB GLOBAL digital marketing and creative agency workspace"
                    fallbackIcon="hub"
                    fallbackLabel="AB GLOBAL Studio · Jaipur"
                    hoverActive={heroShowcaseHovered}
                    className="rounded-lg h-72 lg:h-96 w-full"
                  />
                  <div className="mt-gutter-sm p-gutter-md rounded-md bg-brand-navy dark:bg-dark-surface-container-low text-dark-on-surface flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-headline-md text-brand-orange" aria-hidden="true">
                        hub
                      </span>
                      <div>
                        <p className="font-headline text-title-md text-dark-on-surface">
                          9 Core Capabilities
                        </p>
                        <p className="font-body text-body-sm text-dark-on-surface-variant">
                          Marketing · Creative · Web · Commerce
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-brand-gold whitespace-nowrap shrink-0">
                      Jaipur, India
                    </span>
                  </div>
                </div>
              </ParallaxFrame>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. TRUSTED BY / OUR CLIENTS (10 Client Logos Showcase) */}
      <section className="bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant py-section-sm">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-end">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 flex flex-col gap-gutter-sm"
            >
              <ScrubSubTitle
                text="Trusted By · Our Clients"
                className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
              />
              <ScrubSplitHeading
                text="Building Brands. Creating Connections."
                className="font-headline text-headline-lg-mobile lg:text-headline-lg text-brand-navy dark:text-dark-on-surface text-balance"
              />
            </motion.div>

            <p className="lg:col-span-5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              We believe every successful business deserves a strong digital identity. We work with businesses, startups, and growing brands to create meaningful digital experiences.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
              <p className="font-headline text-title-md text-brand-navy dark:text-brand-gold">
                Trusted leading brand in Jaipur
              </p>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase whitespace-nowrap">
                10 Partner Brands
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
              {CLIENT_BRANDS.map((client, idx) => (
                <motion.div
                  key={client.name}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: (idx % 5) * 0.04 }}
                  className="group flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:-translate-y-1 hover:border-brand-orange/70 hover:shadow-md transition-all duration-200"
                >
                  <div className="h-24 w-full rounded-lg bg-white p-2.5 flex items-center justify-center overflow-hidden border border-light-outline-variant/60 dark:border-transparent">
                    <ResilientImage
                      src={client.logo}
                      alt={`${client.name} logo`}
                      fallbackIcon="business"
                      fallbackLabel={client.name}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="text-center">
                    <p className="font-headline text-label-lg text-brand-navy dark:text-dark-on-surface leading-snug">
                      {client.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {client.sector}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT AB GLOBAL (with GSAP .scale-up-img scrubbed scale) */}
      <section
        id="about"
        className="relative bg-light-background dark:bg-dark-background py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute bottom-12 left-10 w-20 h-20 rounded-full border border-brand-orange/30 animate-float-bob-y"
        />

        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div ref={aboutImgWrapRef} className="scale-up-img lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-gutter-sm shadow-sm">
                <div className="overflow-hidden rounded-lg">
                  <div ref={aboutImgRef} className="scale-up">
                    <ResilientImage
                      src={IMAGES.aboutStudio}
                      alt="AB GLOBAL creative and strategy team collaborating"
                      fallbackIcon="groups"
                      fallbackLabel="AB GLOBAL Creative Studio"
                      className="w-full h-80 lg:h-[420px] object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 flex flex-col gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-sm">
                <ScrubSubTitle
                  text="Who We Are"
                  className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
                />
                <ScrubSplitHeading
                  text="We Turn Ideas Into Digital Experiences."
                  className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
                />
              </div>

              <div className="flex flex-col gap-gutter-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <p className="font-body text-body-md text-pretty">
                  At AB GLOBAL, we believe that successful marketing is more than just posting content or running advertisements. It&apos;s about understanding your business, connecting with the right audience, and building a strategy that creates long-term value.
                </p>
                <p className="font-body text-body-md text-pretty">
                  We combine creativity, technology, and marketing expertise to help businesses establish a strong online presence.
                </p>
                <p className="font-body text-body-md text-pretty">
                  Our approach focuses on understanding your goals, creating impactful strategies, and delivering solutions that support your business growth.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface">
                  Our Core Values
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
                  {CORE_VALUES.map((val, idx) => (
                    <motion.div
                      key={val.label}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:border-brand-orange transition-colors duration-200"
                    >
                      <span className="material-symbols-outlined text-title-md text-brand-orange dark:text-brand-gold shrink-0" aria-hidden="true">
                        {val.icon}
                      </span>
                      <span className="truncate">{val.label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="pt-gutter-xs">
                <SotActionButton href="#process" variant="primary">
                  Know More About Us
                </SotActionButton>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
