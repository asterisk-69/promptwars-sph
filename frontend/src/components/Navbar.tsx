import { useState } from 'react';
import { AppView, LanguageCode } from '../types';
import { LANGUAGE_LABELS, UI_COPY } from '../data/presets';

interface NavbarProps {
  currentView: AppView;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Navbar({
  currentView,
  language,
  onLanguageChange,
  onNavigate,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const copy = UI_COPY[language];

  const handleLinkClick = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-3 md:top-4 z-40 px-4 md:px-6">
      <nav
        aria-label="Primary navigation"
        className="max-w-6xl mx-auto bg-light-surface-container-lowest/95 backdrop-blur-sm border border-light-outline-variant rounded-full px-4 md:px-5 py-2.5 floating-nav-shadow flex items-center justify-between gap-4 md:gap-8"
      >
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex items-center gap-2.5 shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peacock-teal rounded-full pr-1"
        >
          <span className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary shrink-0">
            <svg className="w-4 h-4 md:w-5 md:h-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                fill="currentColor"
                fillOpacity="0.2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M9 12L11 14L15 10"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-title text-title-md text-light-on-surface whitespace-nowrap shrink-0">
            Rakshana AI
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <div className="hidden lg:flex items-center gap-6">
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'checker')}
            className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentView === 'home'
                ? 'text-light-on-surface hover:text-peacock-teal'
                : 'text-light-on-surface-variant hover:text-peacock-teal'
            }`}
          >
            {copy.navCheck}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('home', 'how-it-works')}
            className="font-label text-label-lg text-light-on-surface-variant hover:text-peacock-teal whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            {copy.navHow}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('game')}
            className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentView === 'game'
                ? 'text-peacock-teal underline decoration-electric-lime decoration-2 underline-offset-4'
                : 'text-light-on-surface-variant hover:text-peacock-teal'
            }`}
          >
            {copy.navGame}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('recovery')}
            className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
              currentView === 'recovery'
                ? 'text-scam-red underline decoration-scam-red decoration-2 underline-offset-4'
                : 'text-light-on-surface-variant hover:text-peacock-teal'
            }`}
          >
            {copy.navRecovery}
          </button>
        </div>

        {/* Zone 3: Language Switcher + Primary CTA (desktop) / Hamburger (mobile) */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Language selection"
            className="hidden sm:flex items-center bg-light-surface-container-low rounded-full p-1 border border-light-outline-variant"
          >
            {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLanguageChange(code)}
                className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  language === code
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleLinkClick('home', 'checker')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-light-primary hover:bg-deep-teal-surface text-light-on-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-lg">{copy.navCta}</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-9 h-9 rounded-full bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center text-light-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden max-w-6xl mx-auto mt-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 floating-nav-shadow flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'checker')}
              className="text-left px-3 py-2.5 rounded-lg hover:bg-light-surface font-label text-label-lg text-light-on-surface"
            >
              {copy.navCheck}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'how-it-works')}
              className="text-left px-3 py-2.5 rounded-lg hover:bg-light-surface font-label text-label-lg text-light-on-surface-variant"
            >
              {copy.navHow}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('game')}
              className="text-left px-3 py-2.5 rounded-lg hover:bg-light-surface font-label text-label-lg text-light-on-surface"
            >
              {copy.navGame}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('recovery')}
              className="text-left px-3 py-2.5 rounded-lg hover:bg-scam-tint font-label text-label-lg text-on-scam-tint"
            >
              {copy.navRecovery} (1930)
            </button>
          </div>
          <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2 sm:hidden">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {copy.languageLabel}
            </span>
            <div className="flex items-center bg-light-surface-container-low rounded-full p-1 border border-light-outline-variant">
              {(['en', 'te', 'hi'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                    language === code
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {LANGUAGE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
