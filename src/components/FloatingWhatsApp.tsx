import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function buildWhatsAppUrl(rawNumber?: string, message?: string): string {
  const digits = (rawNumber || (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '918426975309').replace(/\D/g, '');
  const text = encodeURIComponent(
    message || 'Hi VendorsBrain! I would like to discuss an AI or digital growth project.',
  );
  return `https://wa.me/${digits || '918426975309'}?text=${text}`;
}

export function FloatingWhatsApp() {
  const { settings } = useApp();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) return null;

  const href = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappPrefill);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with VendorsBrain on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#B6FF3B] text-[#121F00] shadow-lg shadow-[#B6FF3B]/20 hover:bg-[#95DA03] hover:scale-105 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080F]"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    </a>
  );
}
