import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  FAQ_ITEMS,
  IMAGES,
  PROCESS_STEPS,
  TEAM_ROLES,
  TESTIMONIAL_SLOTS,
  WHY_CHOOSE_ITEMS,
} from '../data/agencyData';
import {
  LineShapeBackdrop,
  ScrubSplitHeading,
  ScrubSubTitle,
} from './KineticPrimitives';

const WHY_PREVIEW_IMAGES = [
  IMAGES.digitalMarketing,
  IMAGES.designBranding,
  IMAGES.heroAgency,
  IMAGES.aboutStudio,
  IMAGES.paidAds,
  IMAGES.webAppDev,
];

/* SocialOnTable .award-block-three / .award-block-four cursor-following tilted image + bottom-to-top fill sweep */
function WhyChooseKineticRow({
  item,
  index,
  previewImage,
  isLast,
  hideTopBorder,
  onHoverChange,
}: {
  item: (typeof WHY_CHOOSE_ITEMS)[number];
  index: number;
  previewImage: string;
  isLast: boolean;
  hideTopBorder: boolean;
  onHoverChange: (hovered: boolean) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const hoverImgRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: 0, y: 0, visible: false });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const tick = () => {
      if (posRef.current.visible && hoverImgRef.current) {
        hoverImgRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) rotate(12deg)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !rowRef.current) return;
    const rect = rowRef.current.getBoundingClientRect();
    posRef.current.x = e.clientX - rect.left - 64;
    posRef.current.y = e.clientY - rect.top - 90;
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    onHoverChange(true);
    if (prefersReducedMotion || !rowRef.current) return;
    const rect = rowRef.current.getBoundingClientRect();
    posRef.current = {
      x: e.clientX - rect.left - 64,
      y: e.clientY - rect.top - 90,
      visible: true,
    };
    if (hoverImgRef.current) {
      hoverImgRef.current.style.opacity = '1';
      hoverImgRef.current.style.visibility = 'visible';
    }
  };

  const handleMouseLeave = () => {
    onHoverChange(false);
    posRef.current.visible = false;
    if (hoverImgRef.current) {
      hoverImgRef.current.style.opacity = '0';
      hoverImgRef.current.style.visibility = 'hidden';
    }
  };

  const numStr = `0${index + 1}`;

  return (
    <motion.div
      ref={rowRef}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`sot-award-row group relative px-6 lg:px-10 py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t ${
        hideTopBorder
          ? 'border-t-transparent'
          : 'border-light-outline-variant dark:border-white/10'
      } hover:border-transparent ${isLast ? 'border-b border-b-light-outline-variant dark:border-b-white/10' : ''}`}
    >
      {/* Tilted Cursor-Following Preview Image (matching .award-block-three .hover-image) */}
      {!prefersReducedMotion && (
        <div
          ref={hoverImgRef}
          aria-hidden="true"
          style={{ opacity: 0, visibility: 'hidden' }}
          className="pointer-events-none hidden lg:block absolute top-0 left-0 z-30 w-32 h-44 rounded-2xl overflow-hidden border-2 border-white shadow-2xl transition-opacity duration-300"
        >
          <img src={previewImage} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="relative z-10 flex items-center gap-6 md:gap-12 lg:w-5/12">
        <span className="font-mono text-mono-sm text-brand-orange group-hover:text-white transition-colors duration-300 tabular-nums">
          {numStr}
        </span>
        <div className="flex items-center gap-3">
          <span
            className="material-symbols-outlined text-headline-md text-brand-orange group-hover:text-white transition-colors duration-300"
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <h3 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface group-hover:text-white transition-colors duration-300">
            {item.title.replace(/^\d+\.\s*/, '')}
          </h3>
        </div>
      </div>

      <p className="relative z-10 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant group-hover:text-white/95 transition-colors duration-300 lg:w-5/12">
        {item.description}
      </p>

      <div className="relative z-10 hidden md:flex items-center justify-end lg:w-2/12">
        <span
          aria-hidden="true"
          className="sot-award-arrow w-11 h-11 rounded-full border border-light-outline-variant dark:border-white/20 flex items-center justify-center text-brand-navy dark:text-white"
        >
          <span className="material-symbols-outlined text-title-md">arrow_forward</span>
        </span>
      </div>
    </motion.div>
  );
}

export function ProcessWhyTeamFaq() {
  const prefersReducedMotion = useReducedMotion();
  // SocialOnTable .hzAccordion-section active panel
  const [activeProcessIndex, setActiveProcessIndex] = useState(0);
  // .award-block-three prev-no-border tracker
  const [hoveredWhyIndex, setHoveredWhyIndex] = useState<number | null>(null);
  // SocialOnTable .testimonial-slider-2 autoplay + pause on hover
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  // SocialOnTable .faq-block-one controlled active item
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (prefersReducedMotion || testimonialPaused) return;
    const timer = window.setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIAL_SLOTS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, testimonialPaused]);

  const activeTestimonial = TESTIMONIAL_SLOTS[testimonialIdx];

  return (
    <>
      {/* 6. OUR WORKING PROCESS — SocialOnTable .hzAccordion-section Horizontal Expanding Accordion */}
      <section
        id="process"
        className="relative bg-brand-navy dark:bg-[#0D0D0D] text-dark-on-surface py-section-md border-b border-dark-outline-variant overflow-hidden"
      >
        <LineShapeBackdrop />

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute top-16 right-16 w-24 h-24 rounded-full border border-brand-orange/30 animate-float-bob-y"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg mb-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <ScrubSubTitle
                text="Our Working Process"
                className="font-mono text-mono-sm text-brand-orange uppercase"
              />
              <ScrubSplitHeading
                text="A Smarter Approach to Digital Growth."
                className="font-headline text-display-md-mobile lg:text-display-md text-white text-balance"
              />
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                We follow a structured 5-step process to understand your business, develop the right strategy, and execute your project efficiently. Select any phase to expand.
              </p>
            </div>
            <span className="font-mono text-mono-sm text-brand-gold uppercase">
              05 Phases · Click or Hover
            </span>
          </div>

          {/* Horizontal Expanding Accordion (.hzAccordion-section .options) */}
          <div className="sot-hz-options">
            {PROCESS_STEPS.map((item, idx) => {
              const isActive = activeProcessIndex === idx;
              const numLabel = `0${idx + 1}`;
              return (
                <div
                  key={item.step}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isActive}
                  onClick={() => setActiveProcessIndex(idx)}
                  onMouseEnter={() => setActiveProcessIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProcessIndex(idx);
                    }
                  }}
                  className={`sot-hz-option border p-6 lg:p-8 flex flex-col justify-between ${
                    isActive
                      ? 'active bg-brand-orange border-brand-orange text-white shadow-2xl'
                      : 'bg-[#11192D] dark:bg-[#151515] border-white/10 text-white hover:border-brand-orange/50'
                  }`}
                >
                  {isActive ? (
                    /* Expanded Panel Content */
                    <>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-mono-sm text-white/90 uppercase tracking-wider">
                          {item.step}
                        </span>
                        <span className="material-symbols-outlined text-headline-md text-white/90" aria-hidden="true">
                          north_east
                        </span>
                      </div>

                      <div className="relative z-10 flex flex-col gap-3 my-auto py-4">
                        <h3 className="font-headline text-display-md-mobile lg:text-display-md text-white">
                          {item.title}
                        </h3>
                        <p className="font-body text-body-lg text-white/95 max-w-md">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-end justify-between">
                        <span className="font-mono text-mono-sm text-white/80 uppercase">
                          AB GLOBAL Methodology
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-headline font-bold text-[78px] lg:text-[118px] leading-none text-white/25 select-none"
                        >
                          {numLabel}
                        </span>
                      </div>
                    </>
                  ) : (
                    /* Collapsed Vertical Strip */
                    <div className="flex xl:flex-col items-center justify-between h-full w-full gap-4">
                      <span className="font-mono text-mono-sm text-brand-orange">
                        {numLabel}
                      </span>
                      <span className="sot-hz-vertical-title font-headline text-title-lg text-white whitespace-nowrap">
                        {item.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="font-headline text-headline-lg text-white/15 select-none"
                      >
                        {numLabel}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE AB GLOBAL? — SocialOnTable .award-block-three Interactive Hover Rows */}
      <section className="bg-light-surface dark:bg-dark-surface py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl mb-gutter-xl">
            <ScrubSubTitle
              text="Why Choose AB GLOBAL"
              className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
            />
            <ScrubSplitHeading
              text="Why Businesses Choose AB GLOBAL."
              className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
            />
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              We bring strategy, creativity, and technology together to help brands move forward with confidence.
            </p>
          </div>

          <div className="flex flex-col">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <WhyChooseKineticRow
                key={item.title}
                item={item}
                index={idx}
                previewImage={WHY_PREVIEW_IMAGES[idx % WHY_PREVIEW_IMAGES.length]}
                isLast={idx === WHY_CHOOSE_ITEMS.length - 1}
                hideTopBorder={hoveredWhyIndex !== null && hoveredWhyIndex === idx - 1}
                onHoverChange={(hovered) =>
                  setHoveredWhyIndex(hovered ? idx : hoveredWhyIndex === idx ? null : hoveredWhyIndex)
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* 8. CLIENT TESTIMONIALS (.testimonial-slider-2) & 10. OUR TEAM */}
      <section className="bg-light-background dark:bg-dark-background py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl flex flex-col gap-section-md">
          {/* Client Testimonials (.testimonial-slider-2 autoplay carousel + .dot pagination + .array-prev/.array-next) */}
          <div
            onMouseEnter={() => setTestimonialPaused(true)}
            onMouseLeave={() => setTestimonialPaused(false)}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-lg">
              <div className="flex flex-col gap-gutter-sm max-w-2xl">
                <ScrubSubTitle
                  text="Client Testimonials"
                  className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
                />
                <ScrubSplitHeading
                  text="What Our Clients Say About Us."
                  className="font-headline text-headline-lg-mobile lg:text-headline-lg text-brand-navy dark:text-dark-on-surface text-balance"
                />
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Our goal is to build lasting relationships through quality work, transparent communication, and reliable service.
                </p>
              </div>

              {/* .array-prev / .array-next navigation buttons & .dot pagination */}
              <div className="flex items-center gap-4 shrink-0">
                <div className="dot flex items-center gap-2" role="tablist" aria-label="Testimonial slides">
                  {TESTIMONIAL_SLOTS.map((slot, idx) => (
                    <button
                      key={slot.id}
                      type="button"
                      role="tab"
                      aria-selected={testimonialIdx === idx}
                      aria-label={`View ${slot.label}`}
                      onClick={() => setTestimonialIdx(idx)}
                      className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                        testimonialIdx === idx
                          ? 'w-7 bg-brand-orange'
                          : 'w-2.5 bg-light-outline-variant dark:bg-dark-outline-variant hover:bg-brand-orange/60'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial slot"
                    onClick={() =>
                      setTestimonialIdx(
                        (prev) => (prev - 1 + TESTIMONIAL_SLOTS.length) % TESTIMONIAL_SLOTS.length
                      )
                    }
                    className="array-prev w-10 h-10 rounded-full border border-light-outline-variant dark:border-white/20 flex items-center justify-center text-brand-navy dark:text-white hover:bg-brand-orange hover:text-white hover:border-brand-orange transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_back
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial slot"
                    onClick={() =>
                      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIAL_SLOTS.length)
                    }
                    className="array-next w-10 h-10 rounded-full border border-light-outline-variant dark:border-white/20 flex items-center justify-center text-brand-navy dark:text-white hover:bg-brand-orange hover:text-white hover:border-brand-orange transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Active Slide Spotlight */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="mb-gutter-lg p-gutter-lg lg:p-gutter-xl rounded-2xl bg-light-surface dark:bg-dark-surface-container border border-brand-orange/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg"
              >
                <div className="flex flex-col gap-gutter-sm max-w-3xl">
                  <span className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                    Slot {activeTestimonial.id} · {activeTestimonial.status}
                  </span>
                  <p className="font-headline text-title-lg lg:text-headline-md text-brand-navy dark:text-dark-on-surface text-pretty">
                    &quot;Approved client review slot — genuine feedback, client name, company, and photo will be published upon client approval.&quot;
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm shrink-0">
                  <div className="w-12 h-12 rounded-full bg-brand-orange/15 flex items-center justify-center text-brand-orange shrink-0">
                    <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                      person
                    </span>
                  </div>
                  <div>
                    <p className="font-body text-label-lg text-brand-navy dark:text-dark-on-surface">
                      {activeTestimonial.label}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeTestimonial.status}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {TESTIMONIAL_SLOTS.map((slot, idx) => {
                const isHighlighted = testimonialIdx === idx;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setTestimonialIdx(idx)}
                    className={`text-left flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-2xl border transition-all duration-300 cursor-pointer ${
                      isHighlighted
                        ? 'bg-light-surface dark:bg-dark-surface-container border-brand-orange shadow-md -translate-y-1'
                        : 'bg-light-surface dark:bg-dark-surface-container-low border-dashed border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-orange/60'
                    }`}
                  >
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      &quot;Approved client review slot — genuine feedback, client name, company, and photo will be published upon client approval.&quot;
                    </p>
                    <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant w-full">
                      <div className="w-10 h-10 rounded-full bg-brand-orange/15 flex items-center justify-center text-brand-orange shrink-0">
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          person
                        </span>
                      </div>
                      <div>
                        <p className="font-body text-label-lg text-brand-navy dark:text-dark-on-surface">
                          {slot.label}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {slot.status}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 10. OUR TEAM (.team-block hover lift + reveal) */}
          <div id="team">
            <div className="flex flex-col gap-gutter-sm max-w-2xl mb-gutter-lg">
              <ScrubSubTitle
                text="Our Team"
                className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
              />
              <ScrubSplitHeading
                text="Meet the People Behind the Ideas."
                className="font-headline text-headline-lg-mobile lg:text-headline-lg text-brand-navy dark:text-dark-on-surface text-balance"
              />
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Behind every successful project is a team of creative minds, strategic thinkers, and dedicated professionals working together to bring ideas to life.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {TEAM_ROLES.map((member, idx) => (
                <motion.div
                  key={member.role}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded-2xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-center items-center hover:-translate-y-1.5 hover:border-brand-orange transition-all duration-300 overflow-hidden"
                >
                  <div className="w-20 h-20 rounded-full bg-light-primary-container dark:bg-dark-primary-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-brand-navy dark:text-brand-orange transition-transform duration-500 group-hover:scale-110 group-hover:bg-brand-orange group-hover:text-white">
                    <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                      {member.icon}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface">
                      {member.role}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {member.slot}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-brand-orange opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    AB GLOBAL Leadership
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS (Q1–Q8, SocialOnTable .faq-block-one + Morphing Plus/Minus) */}
      <section
        id="faq"
        className="bg-light-surface dark:bg-dark-surface py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-4xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="text-center flex flex-col gap-gutter-sm mb-gutter-xl">
            <ScrubSubTitle
              text="Frequently Asked Questions"
              className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
            />
            <ScrubSplitHeading
              text="Answers to Common Questions."
              className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
            />
          </div>

          <div className="flex flex-col gap-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? 'border-brand-orange bg-light-surface-container-low dark:bg-dark-surface-container-low shadow-sm'
                      : 'border-light-outline-variant dark:border-white/10 bg-light-surface dark:bg-dark-surface hover:border-brand-orange/50'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-gutter-md px-6 py-5 text-left font-body text-title-md text-brand-navy dark:text-dark-on-surface cursor-pointer"
                  >
                    <span className={isOpen ? 'text-brand-orange' : ''}>{faq.q}</span>
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300 ${
                        isOpen
                          ? 'bg-brand-orange text-white'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container text-brand-navy dark:text-white'
                      }`}
                      aria-hidden="true"
                    >
                      <span className={`faq-icon-toggle ${isOpen ? 'is-open' : ''}`} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 pt-3 border-t border-light-outline-variant/60 dark:border-white/10">
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {faq.a}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
