import { useEffect, useState } from 'react';
import { FamilyWarningMessages, LanguageCode } from '../types';
import { LANGUAGE_LABELS } from '../data/presets';

interface WarnFamilyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLanguage: LanguageCode;
  messages: FamilyWarningMessages;
}

export function WarnFamilyModal({
  isOpen,
  onClose,
  initialLanguage,
  messages,
}: WarnFamilyModalProps) {
  const [modalLang, setModalLang] = useState<LanguageCode>(initialLanguage);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setModalLang(initialLanguage);
  }, [initialLanguage, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentMessage = messages[modalLang] || messages.en;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(currentMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-deep-teal-surface/50 backdrop-blur-[2px] flex items-end md:items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="warn-family-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 md:p-7 shadow-2xl flex flex-col gap-5"
      >
        <header className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                family_restroom
              </span>
            </span>
            <div>
              <h2 id="warn-family-title" className="font-title text-title-lg text-light-on-surface">
                👨‍👩‍👧 Warn my family
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Share a clear warning in your family WhatsApp group
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center text-light-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Language Tabs */}
        <div
          role="tablist"
          aria-label="Warning message language"
          className="flex items-center gap-2 bg-light-surface-container-low p-1.5 rounded-full self-start"
        >
          {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => {
            const active = modalLang === code;
            return (
              <button
                key={code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setModalLang(code);
                  setCopied(false);
                }}
                className={`px-4 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            );
          })}
        </div>

        {/* WhatsApp Chat Bubble Preview */}
        <div className="p-4 md:p-5 rounded-xl bg-light-surface border border-light-outline-variant">
          <div className="bg-safe-tint border border-safe-green/25 rounded-lg rounded-tl-none p-4 shadow-sm flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-on-safe-tint">
                WhatsApp preview · {LANGUAGE_LABELS[modalLang]}
              </span>
              <span className="font-label text-label-sm text-on-safe-tint">Rakshana AI</span>
            </div>
            <p className="font-body text-body-md text-light-on-surface leading-relaxed whitespace-pre-wrap">
              {currentMessage}
            </p>
            <span className="self-end font-label text-label-sm text-on-safe-tint">12:04 PM ✓✓</span>
          </div>
        </div>

        {/* Actions */}
        <footer className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Copied!' : 'Copy message'}</span>
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-safe hover:bg-on-safe-tint text-light-on-safe font-label text-label-lg shadow-sm transition-colors duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              share
            </span>
            <span>Share on WhatsApp</span>
          </a>
        </footer>
      </section>
    </div>
  );
}
