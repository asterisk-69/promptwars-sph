import { useState } from 'react';

const HOW_STEPS = [
  {
    num: '01',
    title: 'Paste',
    desc: 'Drop any SMS, WhatsApp forward, link, or screenshot.',
  },
  {
    num: '02',
    title: 'Investigate',
    desc: 'Our 7-step AI agent checks domain age, redirects, and scam patterns.',
  },
  {
    num: '03',
    title: 'Explain',
    desc: 'See exact red flags highlighted in English, తెలుగు, or हिन्दी.',
  },
  {
    num: '04',
    title: 'Protect',
    desc: 'Warn your family on WhatsApp or follow 1930 recovery steps.',
  },
];

export function HowItWorksSection() {
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <section id="how-it-works" className="hidden md:block max-w-7xl mx-auto px-6 py-14">
      <div className="mb-10">
        <h2 className="font-headline text-headline-lg text-light-on-surface">
          How Rakshana AI <span className="text-peacock-teal">investigates</span>
        </h2>
        <p className="font-body text-body-lg text-light-on-surface-variant mt-2">
          Four calm steps from a confusing message to clear protection.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Vertical Step Timeline */}
        <div className="lg:col-span-5 flex flex-col gap-0 relative">
          {HOW_STEPS.map((step, idx) => {
            const isActive = idx === activeIndex;
            const isLast = idx === HOW_STEPS.length - 1;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`text-left flex items-start gap-4 relative ${isLast ? '' : 'pb-8'}`}
              >
                {!isLast && (
                  <div
                    className="absolute left-5 top-10 bottom-0 w-0.5 bg-light-outline-variant"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-10 w-10 h-10 rounded-full font-label text-label-lg flex items-center justify-center shrink-0 tabular-nums transition-colors duration-150 ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  {step.num}
                </span>
                <div
                  className={`flex-1 transition-all duration-150 ${
                    isActive
                      ? 'p-4 rounded-xl bg-light-surface-container-lowest border border-peacock-teal soft-card-shadow'
                      : 'pt-1'
                  }`}
                >
                  <h3
                    className={`font-title text-title-md ${
                      isActive ? 'text-peacock-teal' : 'text-light-on-surface'
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={`font-body text-body-md ${
                      isActive ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {step.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Investigator Overview Card */}
        <div className="lg:col-span-7">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 soft-card-shadow flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    psychology
                  </span>
                </span>
                <div>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    7-step AI Investigator
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Runs on our server, nothing to install on your phone
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-safe-tint text-on-safe-tint font-label text-label-sm whitespace-nowrap shrink-0">
                No app install
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex items-start gap-3">
                <span className="material-symbols-outlined text-peacock-teal shrink-0" aria-hidden="true">
                  travel_explore
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    Domain &amp; redirect trace
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Spots brand lookalikes like{' '}
                    <span className="font-mono text-mono-sm">sbi-kyc.xyz</span>.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex items-start gap-3">
                <span className="material-symbols-outlined text-peacock-teal shrink-0" aria-hidden="true">
                  verified_user
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    Prompt-injection shield
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Blocks hidden text trying to trick the AI.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex items-start gap-3">
                <span className="material-symbols-outlined text-peacock-teal shrink-0" aria-hidden="true">
                  gavel
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    Indian scam pattern rules
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Catches KYC, UPI, OTP, courier and digital-arrest patterns.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex items-start gap-3">
                <span className="material-symbols-outlined text-peacock-teal shrink-0" aria-hidden="true">
                  translate
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    Multilingual clarity
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Plain-language advice for parents and elders.
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
