import React, { useEffect, useRef, useState } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { app, handleFirestoreError, type OperationType } from '../../firebase';

export const adminInputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#07080F] border border-[#2F3038] text-sm text-[#EDEEF5] placeholder-[#ABAAB5]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]';

export const adminLabelClass = 'block font-mono text-xs text-[#ABAAB5] mb-1.5';

export function isSafeAdminUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return true;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  return /^https?:\/\/.+/i.test(val);
}

export function AdminModal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus();
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl my-6 rounded-2xl border border-[#2F3038] bg-[#0E1020] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#2F3038] flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-semibold text-[#EDEEF5]">{title}</h3>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 md:w-9 md:h-9 rounded-lg border border-[#2F3038] flex items-center justify-center text-[#ABAAB5] hover:text-[#EDEEF5] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDeleteButton({
  label,
  disabled,
  onConfirm,
}: {
  label: string;
  disabled?: boolean;
  onConfirm: () => Promise<void> | void;
}) {
  const [confirming, setConfirming] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const arm = () => {
    setConfirming(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setConfirming(false), 5000);
  };

  const cancel = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setConfirming(false);
  };

  const confirm = async () => {
    cancel();
    await onConfirm();
  };

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-1 align-middle">
        <button
          type="button"
          onClick={() => void confirm()}
          disabled={disabled}
          aria-label={`Confirm ${label.toLowerCase()}`}
          className="px-2.5 h-8 rounded-lg bg-[#B42318] text-white text-[11px] font-semibold hover:bg-[#912018] cursor-pointer disabled:opacity-50"
        >
          Confirm
        </button>
        <button
          type="button"
          onClick={cancel}
          disabled={disabled}
          aria-label="Cancel delete"
          className="px-2 h-8 rounded-lg border border-[#2F3038] text-[11px] text-[#ABAAB5] hover:text-[#EDEEF5] cursor-pointer"
        >
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={arm}
      disabled={disabled}
      aria-label={label}
      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#2F3038] text-[#ABAAB5] hover:text-[#FF7A70] cursor-pointer disabled:opacity-50"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'uploads',
  placeholder = '/src/assets/images/... or https://...',
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
      setUploadError('SVG uploads are blocked for security. Use PNG, JPG, WebP, or MP4/WebM.');
      input.value = '';
      return;
    }
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setUploadError('Please choose an image or video file.');
      input.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File must be under 10 MB.');
      input.value = '';
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      const { getStorage, getDownloadURL, ref, uploadBytes } = await import('firebase/storage');
      const storage = getStorage(app);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      onChange(url);
    } catch {
      setUploadError('Storage upload unavailable. Paste a hosted image/video URL directly instead.');
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  return (
    <div>
      <label className={adminLabelClass}>{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          maxLength={1000}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={adminInputClass}
        />
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#2F3038] bg-[#161932] text-xs font-medium text-[#EDEEF5] hover:border-[#22D3EE] cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm,video/ogg"
            onChange={handleFile}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>
      {uploadError && <p className="mt-1 text-xs text-[#FF7A70]">{uploadError}</p>}
    </div>
  );
}

export function extractFriendlyError(err: unknown): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed.error) return parsed.error;
    } catch {
      return err.message;
    }
  }
  return 'Operation failed. Please check your permissions and try again.';
}

export async function runFirestoreOp(
  operation: OperationType,
  path: string,
  onNotify: (msg: string, isError?: boolean) => void,
  fn: () => Promise<void>,
): Promise<boolean> {
  try {
    await fn();
    return true;
  } catch (err) {
    try {
      handleFirestoreError(err, operation, path);
    } catch (wrapped) {
      onNotify(extractFriendlyError(wrapped), true);
    }
    return false;
  }
}
