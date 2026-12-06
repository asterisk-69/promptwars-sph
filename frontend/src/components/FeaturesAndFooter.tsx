import { useState } from 'react';
import { AppView } from '../types';

interface FeaturesAndFooterProps {
  onScrollToChecker: () => void;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onSelectScamTopic: (sampleMessage: string, link?: string) => void;
}

type FeatureTabId = 'messages' | 'screenshots' | 'family';

const FEATURE_CARDS = [
  {
    tab: 'messages' as FeatureTabId,
    icon: 'sms',
    iconBg: 'bg-light-primary-container text-light-on-primary-container',
    title: 'SMS & WhatsApp check',
    bullets: [
      'Detects fake bank & UPI alerts',
      'Spots artificial urgency tricks',
      'Works with forwarded chats',
    ],
  },
  {
    tab: 'messages' as FeatureTabId,
    icon: 'link_off',
    iconBg: 'bg-scam-tint text-on-scam-tint',
    title: 'Link & lookalike-domain check',
    bullets: [
      'Unmasks bit.ly & short URLs',
      'Checks domain age & SSL',
      'Google Safe Browsing lookup',
    ],
  },
  {
    tab: 'screenshots' as FeatureTabId,
    icon: 'screenshot',
    iconBg: 'bg-warning-tint text-on-warning-tint',
    title: 'Screenshot scan',
    bullets: [
      'Reads WhatsApp & UPI images',
      'Detects fake QR & payment slips',
      'Flags edited bank logos',
    ],
  },
  {
    tab: 'screenshots' as FeatureTabId,
    icon: 'translate',
    iconBg: 'bg-light-primary-container text-light-on-primary-container',
    title: 'Telugu & Hindi explanations',
    bullets: [
      'Clear everyday language',
      'Easy for parents to read',
      'Zero technical jargon',
    ],
  },
  {
    tab: 'family' as FeatureTabId,
    icon: 'family_restroom',
    iconBg: 'bg-safe-tint text-on-safe-tint',
    title: 'Warn my family',
    bullets: [
      '1-tap WhatsApp warning card',
      'Ready in English, తెలుగు, हिन्दी',
      'Protects family groups fast',
    ],
  },
  {
    tab: 'family' as FeatureTabId,
    icon: 'emergency',
    iconBg: 'bg-scam-tint text-on-scam-tint',
    title: 'Already paid? recovery plan',
    bullets: [
      'Direct 1930 helpline action',
      'Step-by-step bank freeze guide',
      'Pre-filled complaint draft',
    ],
  },
];

const SCAM_TOPICS = [
  {
    icon: 'qr_code_scanner',
    iconColor: 'text-peacock-teal',
    label: 'KYC/UPI fraud',
    sample:
      'Dear customer your SBI KYC has expired, account will be blocked today. Update now: http://sbi-kyc-update.xyz/login',
    link: 'http://sbi-kyc-update.xyz/login',
  },
  {
    icon: 'work',
    iconColor: 'text-peacock-teal',
    label: 'Fake job & task scams',
    sample:
      'Earn ₹3,500 daily liking YouTube videos from home! Instant UPI payout. Join Telegram HR desk: https://t.me/yt-task-bonus-in',
    link: 'https://t.me/yt-task-bonus-in',
  },
  {
    icon: 'gavel',
    iconColor: 'text-on-scam-tint',
    label: 'Digital arrest',
    sample:
      'URGENT: Mumbai Customs & CBI Notice. A FedEx parcel linked to your Aadhaar contains illegal items. Join Skype video verification immediately or face arrest.',
    link: '',
  },
  {
    icon: 'local_shipping',
    iconColor: 'text-peacock-teal',
    label: 'Courier/customs',
    sample:
      'India Post Alert: Your parcel #IN9042 is held at warehouse due to incomplete address. Pay ₹25 re-delivery fee within 12 hrs: http://indiapost-track-pay.top/fee',
    link: 'http://indiapost-track-pay.top/fee',
  },
  {
    icon: 'emoji_events',
    iconColor: 'text-peacock-teal',
    label: 'Lottery & prizes',
    sample:
      'Congratulations! Your mobile number won ₹25,00,000 in KBC Jio Lucky Draw. Pay ₹4,500 processing fee to claim prize: http://kbc-prize-claim.xyz',
    link: 'http://kbc-prize-claim.xyz',
  },
  {
    icon: 'payments',
    iconColor: 'text-peacock-teal',
    label: 'Loan apps',
    sample:
      'Instant ₹50,000 loan approved in 2 minutes with zero CIBIL check! Download CashFast.apk now: http://cashfast-loan-in.top/app.apk',
    link: 'http://cashfast-loan-in.top/app.apk',
  },
  {
    icon: 'trending_up',
    iconColor: 'text-peacock-teal',
    label: 'Investment & crypto',
    sample:
      'Join Institutional VIP Stock Group! Guaranteed 300% returns in 7 days via Sebi-registered block trades. Deposit min ₹10,000 today.',
    link: '',
  },
  {
    icon: 'electric_bolt',
    iconColor: 'text-peacock-teal',
    label: 'Electricity bill',
    sample:
      'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM because last month bill was not updated. Call officer +91-91234-88776.',
    link: '',
  },
  {
    icon: 'passkey',
    iconColor: 'text-on-scam-tint',
    label: 'Phishing login',
    sample:
      'HDFC Alert: Your NetBanking will be suspended within 2 hours. Verify PAN immediately at http://hdfc-pan-verify.in/kyc',
    link: 'http://hdfc-pan-verify.in/kyc',
  },
];

export function FeaturesAndFooter({
  onScrollToChecker,
  onNavigate,
  onSelectScamTopic,
}: FeaturesAndFooterProps) {
  const [activeTab, setActiveTab] = useState<FeatureTabId>('messages');

  return (
    <>
      {/* Dark Deep Teal Features Section */}
      <section className="bg-deep-teal-surface text-on-deep-teal-surface py-16 md:py-20 mt-8 md:mt-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="max-w-2xl mb-10 md:mb-12">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-deep-teal-surface text-balance">
              Everything you need to stay safe, in one place
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-light-primary-container mt-3">
              Built for everyday smartphone users, parents, and elders across India.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Vertical Tabs */}
            <div className="lg:col-span-3 flex flex-row lg:flex-col gap-3 overflow-x-auto pb-2 lg:pb-0">
              {(
                [
                  { id: 'messages', label: 'Messages & links' },
                  { id: 'screenshots', label: 'Screenshots' },
                  { id: 'family', label: 'Family & recovery' },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`text-left px-5 py-3.5 md:py-4 rounded-lg font-title text-title-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'bg-light-surface-container-lowest/10 hover:bg-light-surface-container-lowest/15 text-on-deep-teal-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Right Feature Cards Grid */}
            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURE_CARDS.map((card) => {
                const isHighlighted = card.tab === activeTab;
                return (
                  <article
                    key={card.title}
                    className={`bg-light-surface-container-lowest text-light-on-surface rounded-xl p-6 flex flex-col gap-3 transition-all duration-150 ${
                      isHighlighted
                        ? 'ring-2 ring-electric-lime shadow-lg'
                        : 'opacity-90'
                    }`}
                  >
                    <span
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${card.iconBg}`}
                    >
                      <span className="material-symbols-outlined" aria-hidden="true">
                        {card.icon}
                      </span>
                    </span>
                    <h3 className="font-title text-body-md font-bold">{card.title}</h3>
                    <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant">
                      {card.bullets.map((b) => (
                        <li key={b}>• {b}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Scam Types Strip */}
      <section id="scam-types" className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Scams Rakshana AI catches every day
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-2">
            Tap any scam category to test a real-world example in the checker
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {SCAM_TOPICS.map((topic) => (
            <button
              key={topic.label}
              type="button"
              onClick={() => onSelectScamTopic(topic.sample, topic.link)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-container-lowest hover:border-peacock-teal border border-light-outline-variant font-label text-label-lg text-light-on-surface transition-colors duration-150 whitespace-nowrap"
            >
              <span className={`material-symbols-outlined ${topic.iconColor}`} aria-hidden="true">
                {topic.icon}
              </span>
              <span>{topic.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Made for India Block */}
      <section id="made-for-india" className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-12">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
            Made in India. Built for how{' '}
            <span className="text-peacock-teal">India gets scammed.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-7 soft-card-shadow flex flex-col gap-2">
            <span className="font-headline text-headline-lg text-peacock-teal tabular-nums">
              ₹1,750 Cr+
            </span>
            <p className="font-title text-title-md text-light-on-surface">
              Lost to cyber scams in India
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Most victims are targeted via everyday WhatsApp and SMS links.
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-7 soft-card-shadow flex flex-col gap-2">
            <span className="font-headline text-headline-lg text-on-warning-tint tabular-nums">
              30 mins
            </span>
            <p className="font-title text-title-md text-light-on-surface">
              Golden window to freeze funds
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Calling 1930 fast gives banks the best chance to block transfers.
            </p>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-7 soft-card-shadow flex flex-col gap-2">
            <span className="font-headline text-headline-lg text-on-safe-tint tabular-nums">
              3 Languages
            </span>
            <p className="font-title text-title-md text-light-on-surface">
              English, తెలుగు &amp; हिन्दी
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Designed so parents and elders can verify messages independently.
            </p>
          </article>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-12">
        <div className="rounded-xl bg-deep-teal-surface text-on-deep-teal-surface p-8 md:p-14 flex flex-col md:flex-row items-center justify-between gap-6 soft-card-shadow">
          <div className="flex flex-col gap-2 text-center md:text-left">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-on-deep-teal-surface">
              Got a suspicious message right now?
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-light-primary-container">
              Check it in seconds before you click or pay.
            </p>
          </div>
          <button
            type="button"
            onClick={onScrollToChecker}
            className="shrink-0 px-8 py-4 rounded-full bg-electric-lime hover:bg-light-secondary-container text-on-electric-lime font-label text-label-lg shadow-sm transition-colors duration-150 whitespace-nowrap"
          >
            Check it free →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest mt-8 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-md">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shield
                  </span>
                </span>
                <span className="font-title text-title-md text-light-on-surface">Rakshana AI</span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Your shield against digital scams. Built to keep Indian families safe online.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6 font-label text-label-lg text-light-on-surface-variant">
              <button
                type="button"
                onClick={() => onNavigate('home', 'checker')}
                className="hover:text-peacock-teal whitespace-nowrap"
              >
                Check a message
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home', 'how-it-works')}
                className="hover:text-peacock-teal whitespace-nowrap"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => onNavigate('game')}
                className="hover:text-peacock-teal whitespace-nowrap"
              >
                Spot the Scam
              </button>
              <button
                type="button"
                onClick={() => onNavigate('recovery')}
                className="hover:text-peacock-teal whitespace-nowrap"
              >
                Emergency 1930
              </button>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-scam-tint border border-scam-red/20 flex flex-wrap items-center justify-between gap-4">
            <p className="font-label text-label-lg text-on-scam-tint">
              Report cyber fraud: 📞 1930 · cybercrime.gov.in
            </p>
            <span className="font-body text-body-sm text-on-scam-tint">
              National Cyber Crime Helpline (24×7 Toll-Free)
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
