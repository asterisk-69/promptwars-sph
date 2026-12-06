import { LanguageCode, LiveCheckItem } from '../types';
import { LIVE_CHECKS, UI_COPY } from '../data/presets';

interface HeroSectionProps {
  language: LanguageCode;
  onScrollToChecker: () => void;
  onTryDemo: () => void;
  onSelectLiveCheck: (item: LiveCheckItem) => void;
}

export function HeroSection({
  language,
  onScrollToChecker,
  onTryDemo,
  onSelectLiveCheck,
}: HeroSectionProps) {
  const copy = UI_COPY[language];

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-10 md:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Hero Copy */}
        <div className="lg:col-span-6 flex flex-col gap-5 md:gap-6">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tracking-wide">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                shield_lock
              </span>
              <span>{copy.heroPill}</span>
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            {copy.heroTitlePrefix}
            <span className="underline decoration-electric-lime decoration-4 underline-offset-4">
              {copy.heroTitleHighlight}
            </span>
          </h1>

          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            {copy.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onScrollToChecker}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary hover:bg-deep-teal-surface text-light-on-primary shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">{copy.heroPrimaryCta}</span>
            </button>
            <button
              type="button"
              onClick={onTryDemo}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">{copy.heroSecondaryCta}</span>
            </button>
          </div>

          <div className="hidden sm:flex flex-wrap items-center gap-4 pt-2 text-body-sm text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1.5 text-light-on-surface font-body">
              <span className="material-symbols-outlined text-peacock-teal text-title-md" aria-hidden="true">
                category
              </span>
              <span>12+ scam types</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-light-on-surface font-body">
              <span className="material-symbols-outlined text-peacock-teal text-title-md" aria-hidden="true">
                bolt
              </span>
              <span>Results in seconds</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-light-on-surface font-body">
              <span className="material-symbols-outlined text-peacock-teal text-title-md" aria-hidden="true">
                translate
              </span>
              <span>3 languages · English · తెలుగు · हिन्दी</span>
            </span>
          </div>
        </div>

        {/* Right Live Investigation Feed Card */}
        <div className="lg:col-span-6 hidden md:block">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 soft-card-shadow flex flex-col gap-5">
            <header className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <div className="flex items-center gap-2.5">
                <h2 className="font-title text-title-lg text-light-on-surface">Live checks</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-safe-tint text-on-safe-tint font-label text-label-sm">
                  Recent activity
                </span>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-warning-tint border border-peacock-teal/20 text-on-warning-tint font-label text-label-sm tabular-nums whitespace-nowrap">
                ₹2,45,000 protected today
              </div>
            </header>

            <div className="flex flex-col gap-3">
              {LIVE_CHECKS.map((item) => {
                const badgeStyle =
                  item.badgeVariant === 'scam'
                    ? 'bg-scam-tint text-on-scam-tint border-scam-red/20'
                    : item.badgeVariant === 'safe'
                      ? 'bg-safe-tint text-on-safe-tint border-safe-green/25'
                      : 'bg-warning-tint text-on-warning-tint border-warning-amber/30';
                const badgeIcon =
                  item.badgeVariant === 'scam'
                    ? 'gpp_bad'
                    : item.badgeVariant === 'safe'
                      ? 'verified_user'
                      : 'warning';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectLiveCheck(item)}
                    className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-light-surface hover:bg-light-surface-container-low border border-light-outline-variant transition-colors duration-150"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-full ${item.iconBgClass} flex items-center justify-center shrink-0`}
                      >
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {item.icon}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <p className="font-body text-body-sm text-light-on-surface truncate">
                          {item.snippet}
                        </p>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          {item.sourceTime}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-label text-label-sm tabular-nums whitespace-nowrap ${badgeStyle}`}
                    >
                      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                        {badgeIcon}
                      </span>
                      <span>{item.badgeText}</span>
                    </span>
                  </button>
                );
              })}

              {/* Active Checking Row */}
              <button
                type="button"
                onClick={() =>
                  onSelectLiveCheck({
                    id: 'live-bescom',
                    icon: 'link',
                    iconBgClass: 'bg-light-primary-container text-light-on-primary-container',
                    snippet: 'bescom-bill-pay-now.top/verify',
                    fullText:
                      'BESCOM Alert: Your electricity power will be cut tonight at 9:30 PM. Update bill immediately at https://bescom-bill-pay-now.top/verify',
                    link: 'https://bescom-bill-pay-now.top/verify',
                    sourceTime: 'Link · Scanning now',
                    badgeText: 'Inspect',
                    badgeVariant: 'warning',
                  })
                }
                className="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-lg bg-light-primary-container/40 hover:bg-light-primary-container/60 border border-peacock-teal/25 transition-colors duration-150"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      link
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-body text-body-sm text-light-on-surface truncate">
                      bescom-bill-pay-now.top/verify
                    </p>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      Link · Tap to test in checker
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-peacock-teal/30 text-peacock-teal font-label text-label-sm whitespace-nowrap">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    travel_explore
                  </span>
                  <span>Inspect</span>
                </span>
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
