import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../types';

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) return null;

  return (
    <div className="divide-y divide-[#D4D6E4] dark:divide-[#2F3038] border-y border-[#D4D6E4] dark:border-[#2F3038]">
      {items.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group"
            >
              <span className="font-display text-base sm:text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#22D3EE] transition-colors">
                {faq.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 shrink-0 text-[#4E5066] dark:text-[#ABAAB5] transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#5B3DF5] dark:text-[#B6FF3B]' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-6 pr-8 text-sm sm:text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed max-w-3xl">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
