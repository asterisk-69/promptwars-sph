import { useState } from 'react';
import { InvestigationResult, RecoverySituationId } from '../types';
import { RECOVERY_SITUATIONS } from '../data/presets';

interface RecoveryViewProps {
  lastResult: InvestigationResult | null;
  lastLink: string;
  onBackToChecker: () => void;
}

export function RecoveryView({
  lastResult,
  lastLink,
  onBackToChecker,
}: RecoveryViewProps) {
  const [selectedId, setSelectedId] = useState<RecoverySituationId>('paid');
  const [copied, setCopied] = useState(false);

  const activeSituation =
    RECOVERY_SITUATIONS.find((s) => s.id === selectedId) ?? RECOVERY_SITUATIONS[2];

  const getComplaintText = () => {
    if (selectedId === 'paid' && lastResult?.complaintDraft) {
      return lastResult.complaintDraft;
    }
    const msgSummary = lastResult?.extractedMessage
      ? lastResult.extractedMessage.slice(0, 90) +
        (lastResult.extractedMessage.length > 90 ? '…' : '')
      : 'claiming my SBI KYC expired';
    const linkVal = lastLink || 'http://sbi-kyc-update.xyz/login';
    return `${activeSituation.draftSubject}\n\n${activeSituation.draftBodyTemplate
      .replace('{{MESSAGE_SUMMARY}}', msgSummary)
      .replace('{{LINK}}', linkVal)}`;
  };

  const complaintText = getComplaintText();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(complaintText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-6">
      {/* Top Brand Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToChecker}
            className="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-peacock-teal flex items-center justify-center text-light-on-surface"
            aria-label="Back to message checker"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shield
            </span>
          </span>
          <span className="font-title text-title-md text-light-on-surface">
            Rakshana AI · Emergency Recovery
          </span>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-scam-tint text-on-scam-tint border border-scam-red/25 font-label text-label-sm">
          Golden hour: Act within 30 mins
        </span>
      </div>

      {/* Red-Tinted Recovery Panel */}
      <section className="bg-scam-tint/70 border border-scam-red/30 rounded-xl p-6 md:p-8 soft-card-shadow flex flex-col gap-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-scam-red/20">
          <div className="flex items-center gap-4">
            <span className="w-14 h-14 rounded-full bg-light-error text-light-on-error flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                emergency
              </span>
            </span>
            <div>
              <h1 className="font-headline text-headline-md text-on-scam-tint">
                Act fast — here&apos;s what to do
              </h1>
              <p className="font-body text-body-md text-light-on-surface">
                Stay calm. Quick action in the first 30 minutes can freeze unauthorized transfers.
              </p>
            </div>
          </div>
        </header>

        {/* Situation Selector Options */}
        <div className="flex flex-col gap-3">
          <span className="font-label text-label-lg text-light-on-surface">What happened?</span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {RECOVERY_SITUATIONS.map((situation) => {
              const isSelected = situation.id === selectedId;
              return (
                <button
                  key={situation.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(situation.id);
                    setCopied(false);
                  }}
                  className={`text-left p-5 rounded-xl bg-light-surface-container-lowest flex items-center gap-3 transition-all duration-150 ${
                    isSelected
                      ? 'border-2 border-scam-red shadow-sm'
                      : 'border border-light-outline-variant hover:border-scam-red'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${situation.iconBgClass}`}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {situation.icon}
                    </span>
                  </span>
                  <div>
                    <p
                      className={`font-title text-title-md ${
                        isSelected ? 'text-on-scam-tint' : 'text-light-on-surface'
                      }`}
                    >
                      {situation.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {situation.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Numbered Steps + Primary Emergency CTAs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {activeSituation.stepsHeading}
            </h2>
            <ol className="flex flex-col gap-4">
              {activeSituation.steps.map((step, index) => (
                <li key={step.title} className="flex items-start gap-3.5">
                  <span
                    className={`w-8 h-8 rounded-full font-label text-label-lg flex items-center justify-center shrink-0 tabular-nums ${
                      step.urgent
                        ? 'bg-light-error text-light-on-error'
                        : 'bg-light-primary text-light-on-primary'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">{step.title}</p>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="tel:1930"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-light-error hover:bg-on-scam-tint text-light-on-error font-label text-label-lg shadow-sm transition-colors duration-150 whitespace-nowrap"
              >
                <span>📞 Call 1930 now</span>
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
              >
                <span>Report at cybercrime.gov.in</span>
              </a>
            </div>
          </div>

          {/* Complaint Draft Box */}
          <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                Your complaint draft
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary-container hover:bg-peacock-teal hover:text-white text-light-on-primary-container font-label text-label-sm transition-colors"
              >
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <div className="p-4 rounded-lg bg-light-surface border border-light-outline-variant font-mono text-mono-sm text-light-on-surface leading-relaxed whitespace-pre-wrap break-words">
              {complaintText}
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Paste this directly into the National Cyber Crime Reporting Portal or read it to the
              1930 operator.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
