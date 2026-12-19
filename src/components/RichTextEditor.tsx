import { useEffect, useRef, useState } from 'react';
import { Bold, Code, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote } from 'lucide-react';
import { sanitizeRichHtml } from '../utils/sanitize';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastHtmlRef = useRef<string | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');

  useEffect(() => {
    if (sourceMode) {
      // Force re-sync when switching back from raw HTML source mode.
      lastHtmlRef.current = null;
      return;
    }
    if (editorRef.current && value !== lastHtmlRef.current) {
      editorRef.current.innerHTML = sanitizeRichHtml(value);
      lastHtmlRef.current = value;
    }
  }, [value, sourceMode]);

  const emitChange = (rawHtml: string) => {
    const clean = sanitizeRichHtml(rawHtml);
    lastHtmlRef.current = clean;
    onChange(clean);
  };

  const exec = (command: string, arg?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      emitChange(editorRef.current.innerHTML);
    }
  };

  const applyLink = () => {
    const trimmed = linkUrl.trim();
    setLinkOpen(false);
    setLinkUrl('https://');
    if (!trimmed || (!/^https?:\/\//i.test(trimmed) && !(trimmed.startsWith('/') && !trimmed.startsWith('//')))) {
      return;
    }
    exec('createLink', trimmed);
  };

  const btnClass =
    'inline-flex items-center justify-center w-9 h-9 md:w-8 md:h-8 rounded-lg text-[#ABAAB5] hover:text-[#EDEEF5] hover:bg-[#161932] transition-colors cursor-pointer disabled:opacity-40';

  return (
    <div className="rounded-xl border border-[#2F3038] bg-[#07080F] overflow-hidden">
      <div className="px-3 py-2 border-b border-[#2F3038] bg-[#0E1020] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Formatting options">
          <button type="button" title="Heading 2" aria-label="Heading 2" disabled={sourceMode} onClick={() => exec('formatBlock', 'H2')} className={btnClass}>
            <Heading2 className="w-4 h-4" />
          </button>
          <button type="button" title="Heading 3" aria-label="Heading 3" disabled={sourceMode} onClick={() => exec('formatBlock', 'H3')} className={btnClass}>
            <Heading3 className="w-4 h-4" />
          </button>
          <button type="button" title="Bold" aria-label="Bold" disabled={sourceMode} onClick={() => exec('bold')} className={btnClass}>
            <Bold className="w-4 h-4" />
          </button>
          <button type="button" title="Italic" aria-label="Italic" disabled={sourceMode} onClick={() => exec('italic')} className={btnClass}>
            <Italic className="w-4 h-4" />
          </button>
          <button type="button" title="Bullet list" aria-label="Bullet list" disabled={sourceMode} onClick={() => exec('insertUnorderedList')} className={btnClass}>
            <List className="w-4 h-4" />
          </button>
          <button type="button" title="Numbered list" aria-label="Numbered list" disabled={sourceMode} onClick={() => exec('insertOrderedList')} className={btnClass}>
            <ListOrdered className="w-4 h-4" />
          </button>
          <button type="button" title="Blockquote" aria-label="Blockquote" disabled={sourceMode} onClick={() => exec('formatBlock', 'BLOCKQUOTE')} className={btnClass}>
            <Quote className="w-4 h-4" />
          </button>
          <button type="button" title="Insert link" aria-label="Insert link" disabled={sourceMode} onClick={() => setLinkOpen((p) => !p)} className={btnClass}>
            <Link2 className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setLinkOpen(false);
            setSourceMode((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#2F3038] text-xs font-mono text-[#ABAAB5] hover:text-[#EDEEF5] cursor-pointer"
        >
          <Code className="w-3.5 h-3.5" />
          <span>{sourceMode ? 'Visual' : 'HTML'}</span>
        </button>
      </div>
      {linkOpen && !sourceMode && (
        <div className="px-3 py-2 border-b border-[#2F3038] bg-[#161932] flex items-center gap-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            aria-label="Link URL"
            placeholder="https://example.com"
            className="flex-1 px-3 py-1.5 rounded-lg bg-[#07080F] border border-[#2F3038] text-xs text-[#EDEEF5]"
          />
          <button type="button" onClick={applyLink} className="px-3 py-1.5 rounded-lg bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer">
            Apply
          </button>
          <button type="button" onClick={() => setLinkOpen(false)} className="px-2.5 py-1.5 rounded-lg text-xs text-[#ABAAB5] cursor-pointer">
            Cancel
          </button>
        </div>
      )}

      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="HTML source content"
          rows={12}
          className="w-full p-4 bg-[#07080F] text-[#EDEEF5] font-mono text-xs leading-relaxed focus:outline-none resize-y"
        />
      ) : (
        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-label="Article content editor"
          contentEditable
          suppressContentEditableWarning
          onInput={() => {
            if (editorRef.current) {
              emitChange(editorRef.current.innerHTML);
            }
          }}
          className="prose-vb min-h-[260px] max-h-[520px] overflow-y-auto p-4 text-sm text-[#EDEEF5] focus:outline-none"
        />
      )}
    </div>
  );
}
