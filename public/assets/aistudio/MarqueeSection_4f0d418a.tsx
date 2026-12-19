import { MARQUEE_ROW_ONE, MARQUEE_ROW_TWO } from '../data/agencyData';

export function MarqueeSection() {
  const trackOne = [...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE];
  const trackTwo = [...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO];

  return (
    <section
      aria-label="AB GLOBAL capabilities ticker"
      className="relative bg-light-background dark:bg-dark-background border-b border-light-outline-variant dark:border-dark-outline-variant py-14 lg:py-20 overflow-hidden select-none"
    >
      {/* SocialOnTable Diagonal Crossed Ribbon Marquee (.marquee-section.style-2 + .style-3) */}
      <div className="relative flex flex-col gap-4 lg:gap-0">
        {/* Band 1 — Signature Orange Tilted +3.6deg Scrolling Right */}
        <div className="marquee-wrapper sot-marquee-band-orange bg-brand-orange text-white py-5 lg:py-7 shadow-xl overflow-hidden lg:-mb-8">
          <div className="animate-marquee-right items-center gap-gutter-xl">
            {trackOne.map((item, idx) => (
              <div
                key={`row1-${idx}`}
                className="flex items-center gap-gutter-xl shrink-0 px-4"
              >
                <span className="font-headline text-headline-md lg:text-headline-lg text-white tracking-tight whitespace-nowrap">
                  {item}
                </span>
                <span
                  className="material-symbols-outlined text-title-lg text-white/90"
                  aria-hidden="true"
                >
                  auto_awesome
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Band 2 — Deep Navy/Dark Tilted -3.2deg Scrolling Left */}
        <div className="marquee-wrapper sot-marquee-band-dark bg-brand-navy dark:bg-[#151515] text-white py-5 lg:py-7 border-y border-white/10 shadow-lg overflow-hidden">
          <div className="animate-marquee-left items-center gap-gutter-xl">
            {trackTwo.map((item, idx) => (
              <div
                key={`row2-${idx}`}
                className="flex items-center gap-gutter-xl shrink-0 px-4"
              >
                <span className="font-headline text-headline-md lg:text-headline-lg text-brand-gold tracking-tight whitespace-nowrap">
                  {item}
                </span>
                <span
                  className="material-symbols-outlined text-title-lg text-brand-orange"
                  aria-hidden="true"
                >
                  hub
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
