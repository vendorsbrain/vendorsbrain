import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SmartImage } from './SmartImage';
import { parseEmbedVideoUrl } from '../utils/sanitize';

export interface LightboxEntry {
  title: string;
  subtitle?: string;
  mediaType: 'image' | 'video';
  imageUrl: string;
  videoUrl?: string;
  duration?: string;
}

interface LightboxModalProps {
  items: LightboxEntry[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export function LightboxModal({ items, index, onClose, onChangeIndex }: LightboxModalProps) {
  const isOpen = index !== null;
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtnRef.current?.focus();
    return () => {
      prevFocused?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) onChangeIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft' && items.length > 1) onChangeIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, items.length, onClose, onChangeIndex]);

  if (index === null || !items[index]) return null;
  const current = items[index];
  const parsedVideo = current.mediaType === 'video' ? parseEmbedVideoUrl(current.videoUrl) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#07080F]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-2xl border border-[#2F3038] bg-[#0E1020] overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-[#2F3038] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-[#EDEEF5] truncate">
              {current.title}
            </h3>
            {current.subtitle && (
              <p className="text-xs text-[#ABAAB5] truncate">{current.subtitle}</p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-lg border border-[#2F3038] text-[#EDEEF5] hover:border-[#22D3EE] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-[#07080F] flex items-center justify-center overflow-hidden">
          {current.mediaType === 'video' && parsedVideo?.type === 'iframe' ? (
            <iframe
              src={parsedVideo.src}
              title={current.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : current.mediaType === 'video' && parsedVideo?.type === 'video' ? (
            <video
              src={parsedVideo.src}
              poster={current.imageUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            />
          ) : current.mediaType === 'video' ? (
            <div className="relative w-full h-full">
              <SmartImage
                src={current.imageUrl}
                alt={current.title}
                className="w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080F] via-[#07080F]/55 to-transparent flex flex-col items-center justify-center text-center p-8">
                <p className="font-mono text-xs text-[#22D3EE] mb-2">
                  Showreel preview · {current.duration || '01:30'}
                </p>
                <p className="font-display text-xl sm:text-2xl font-semibold text-[#EDEEF5] max-w-xl">
                  {current.title}
                </p>
                <p className="mt-3 text-sm text-[#ABAAB5] max-w-lg">
                  Paste any YouTube, Vimeo, or MP4 video URL into this portfolio item inside the Admin Panel to stream your live walkthrough directly here.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-4 max-w-lg w-full text-left">
                  {[
                    { step: '01', label: 'Trigger & Ingest' },
                    { step: '02', label: 'AI Validate & Score' },
                    { step: '03', label: 'Sync & Notify' },
                  ].map((node) => (
                    <div key={node.step} className="rounded-xl border border-[#2F3038] bg-[#0E1020]/90 p-3">
                      <p className="font-mono text-xs text-[#B6FF3B]">{node.step}</p>
                      <p className="mt-1 text-xs font-medium text-[#EDEEF5]">{node.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <SmartImage
              src={current.imageUrl}
              alt={current.title}
              className="w-full h-full object-contain"
            />
          )}

          {items.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous item"
                onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 md:w-10 md:h-10 rounded-full bg-[#07080F]/80 border border-[#2F3038] text-[#EDEEF5] flex items-center justify-center hover:border-[#22D3EE] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next item"
                onClick={() => onChangeIndex((index + 1) % items.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 md:w-10 md:h-10 rounded-full bg-[#07080F]/80 border border-[#2F3038] text-[#EDEEF5] flex items-center justify-center hover:border-[#22D3EE] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        <div className="px-5 py-3 border-t border-[#2F3038] flex items-center justify-between text-xs text-[#ABAAB5] tabular-nums">
          <span>{current.mediaType === 'video' ? 'Video showcase' : 'Project visual'}</span>
          <span>
            {index + 1} / {items.length}
          </span>
        </div>
      </div>
    </div>
  );
}
