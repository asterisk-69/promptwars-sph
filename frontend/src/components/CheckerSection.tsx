import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { sendFeedback } from '../api';
import { InvestigationResult, LanguageCode, SamplePreset } from '../types';
import { LANGUAGE_LABELS, SAMPLE_PRESETS, UI_COPY } from '../data/presets';

interface CheckerSectionProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  messageText: string;
  onMessageTextChange: (val: string) => void;
  linkText: string;
  onLinkTextChange: (val: string) => void;
  selectedPresetId: string;
  onSelectPreset: (preset: SamplePreset) => void;
  imagePreviewUrl: string | null;
  imageFileName: string | null;
  onImageSelect: (file: File) => void;
  onImageClear: () => void;
  onClearAll: () => void;
  onInvestigate: () => void;
  isInvestigating: boolean;
  activeStepIndex: number;
  errorMessage: string | null;
  result: InvestigationResult | null;
  onOpenRecovery: () => void;
  onOpenWarnFamily: () => void;
  onResetToNewCheck: () => void;
}

export function CheckerSection({
  language,
  onLanguageChange,
  messageText,
  onMessageTextChange,
  linkText,
  onLinkTextChange,
  selectedPresetId,
  onSelectPreset,
  imagePreviewUrl,
  imageFileName,
  onImageSelect,
  onImageClear,
  onClearAll,
  onInvestigate,
  isInvestigating,
  activeStepIndex,
  errorMessage,
  result,
  onOpenRecovery,
  onOpenWarnFamily,
  onResetToNewCheck,
}: CheckerSectionProps) {
  const copy = UI_COPY[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTooltipIdx, setActiveTooltipIdx] = useState<number | null>(1);
  const [feedbackGiven, setFeedbackGiven] = useState<'up' | 'down' | null>(null);

  const giveFeedback = (vote: 'up' | 'down') => {
    setFeedbackGiven(vote);
    const id = (result as { analysisId?: string } | null)?.analysisId;
    if (!id || !result) return;
    const saidScam = result.verdict !== 'SAFE';
    const userSaysScam = vote === 'up' ? saidScam : !saidScam;
    void sendFeedback(id, userSaysScam ? 'scam' : 'not_scam').catch(() => undefined);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const isSafe = result?.verdict === 'SAFE';
  const isSuspicious = result?.verdict === 'SUSPICIOUS';
  const riskScore = result?.riskScore ?? 0;
  const gaugeRadius = 42;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius; // ~263.89
  const gaugeOffset = gaugeCircumference * (1 - Math.min(100, Math.max(0, riskScore)) / 100);

  return (
    <section id="checker" className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        {/* Left Input Card */}
        <article className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 md:p-7 soft-card-shadow flex flex-col gap-4 md:gap-5">
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
              {copy.checkerTitle}
            </h2>
            <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
              {copy.checkerSubtitle}
            </p>
          </header>

          {/* Sample Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              const styleClass = preset.isSafeSample
                ? isSelected
                  ? 'bg-light-safe text-light-on-safe border-safe-green'
                  : 'bg-safe-tint text-on-safe-tint border-safe-green/30 hover:border-safe-green'
                : isSelected
                  ? 'bg-light-primary-container text-light-on-primary-container border-peacock-teal/40'
                  : 'bg-light-surface border-light-outline-variant hover:border-peacock-teal text-light-on-surface';
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setFeedbackGiven(null);
                    onSelectPreset(preset);
                  }}
                  className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 ${styleClass}`}
                >
                  {preset.emoji} {preset.label}
                </button>
              );
            })}
          </div>

          {/* Textarea */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="message-input" className="font-label text-label-lg text-light-on-surface">
                {copy.messageLabel}
              </label>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                {messageText.length} / 5000
              </span>
            </div>
            <textarea
              id="message-input"
              rows={4}
              maxLength={5000}
              value={messageText}
              onChange={(e) => onMessageTextChange(e.target.value)}
              placeholder="Paste any suspicious SMS, WhatsApp forward, or email here..."
              className="w-full rounded-md bg-light-surface border border-light-outline-variant p-3.5 md:p-4 font-body text-body-md text-light-on-surface focus:outline-none focus:border-peacock-teal focus:ring-2 focus:ring-peacock-teal/20"
            />
          </div>

          {/* Optional Link Input */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">{copy.linkLabel}</span>
            <input
              type="url"
              value={linkText}
              onChange={(e) => onLinkTextChange(e.target.value)}
              placeholder="https://example-kyc-update.xyz/login"
              className="w-full px-4 py-3 rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-mono text-mono-sm focus:outline-none focus:border-peacock-teal focus:ring-2 focus:ring-peacock-teal/20"
            />
          </label>

          {/* Screenshot Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-lg border-2 border-dashed p-4 md:p-5 flex items-center justify-between gap-4 transition-colors duration-150 ${
              isDragging
                ? 'border-peacock-teal bg-light-primary-container/30'
                : 'border-light-outline-variant bg-light-surface'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Upload screenshot"
            />

            {imagePreviewUrl ? (
              <div className="flex items-center justify-between gap-4 w-full">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={imagePreviewUrl}
                    alt="Uploaded screenshot preview"
                    className="w-14 h-14 rounded-md object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-label text-label-lg text-light-on-surface truncate">
                      {imageFileName ?? 'Screenshot attached'}
                    </p>
                    <p className="font-body text-body-sm text-on-safe-tint">
                      Ready for Gemini vision scan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onImageClear}
                  className="px-3.5 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-scam-red text-light-on-surface font-label text-label-sm shrink-0"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full text-left flex items-center gap-3 focus-visible:outline-none"
              >
                <span className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    add_photo_alternate
                  </span>
                </span>
                <div>
                  <p className="font-label text-label-lg text-light-on-surface">
                    {copy.screenshotTitle}{' '}
                    <span className="text-peacock-teal underline">{copy.screenshotBrowse}</span>
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {copy.screenshotHint}
                  </p>
                </div>
              </button>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-lg bg-scam-tint border border-scam-red/30 text-on-scam-tint flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined shrink-0 mt-0.5" aria-hidden="true">
                  error
                </span>
                <p className="font-body text-body-sm">{errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={onInvestigate}
                className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-scam-red/30 font-label text-label-sm shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Language Dropdown & Actions */}
          <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
            <label className="flex flex-col gap-1.5 min-w-[200px]">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {copy.languageLabel}
              </span>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="rounded-md bg-light-surface border border-light-outline-variant px-4 py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-peacock-teal focus:ring-2 focus:ring-peacock-teal/20"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setFeedbackGiven(null);
                  onClearAll();
                }}
                className="px-6 py-3.5 rounded-full bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {copy.clearBtn}
              </button>
              <button
                type="button"
                disabled={isInvestigating}
                onClick={() => {
                  setFeedbackGiven(null);
                  onInvestigate();
                }}
                className="px-7 py-3.5 rounded-full bg-light-primary hover:bg-deep-teal-surface disabled:opacity-70 text-light-on-primary shadow-sm font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 inline-flex items-center gap-2"
              >
                {isInvestigating ? (
                  <>
                    <span className="material-symbols-outlined text-title-md animate-spin" aria-hidden="true">
                      progress_activity
                    </span>
                    <span>{copy.investigatingBtn}</span>
                  </>
                ) : (
                  <span>{copy.investigateBtn}</span>
                )}
              </button>
            </div>
          </div>
        </article>

        {/* Right AI Investigator 7-Step Timeline Card */}
        <article className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 md:p-7 soft-card-shadow flex flex-col gap-4">
          <header className="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant">
            <div>
              <h3 className="font-title text-title-lg text-light-on-surface">AI Investigator</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {isInvestigating
                  ? `Running step ${Math.min(7, activeStepIndex + 1)} of 7…`
                  : result
                    ? `7-step verification complete in ${result.durationSeconds ?? 1.8}s`
                    : 'Ready to run 7-step verification'}
              </p>
            </div>
            {isInvestigating ? (
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm whitespace-nowrap">
                Scanning
              </span>
            ) : result ? (
              <span
                className={`px-3 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${
                  result.verdict === 'SCAM'
                    ? 'bg-scam-tint text-on-scam-tint'
                    : result.verdict === 'SUSPICIOUS'
                      ? 'bg-warning-tint text-on-warning-tint'
                      : 'bg-safe-tint text-on-safe-tint'
                }`}
              >
                {result.verdict === 'SCAM'
                  ? 'High risk'
                  : result.verdict === 'SUSPICIOUS'
                    ? 'Medium risk'
                    : 'Low risk'}
              </span>
            ) : null}
          </header>

          <ol className="flex flex-col gap-2.5 md:gap-3">
            {(result?.steps ?? [
              { stepNumber: 1, name: 'Input check', detail: 'Waiting for message or screenshot', statusLabel: 'Pending', statusType: 'pass' as const },
              { stepNumber: 2, name: 'AI-manipulation guard', detail: 'Prompt-injection shield standing by', statusLabel: 'Pending', statusType: 'pass' as const },
              { stepNumber: 3, name: 'Rule engine', detail: 'RBI, TRAI & KYC scam pattern scan', statusLabel: 'Pending', statusType: 'pass' as const },
              { stepNumber: 4, name: 'Link intelligence', detail: 'Domain age & lookalike check', statusLabel: 'Pending', statusType: 'pass' as const },
              { stepNumber: 5, name: 'Custom scam model', detail: 'Indian fraud classifier', statusLabel: 'Pending', statusType: 'pass' as const },
              { stepNumber: 6, name: 'Gemini AI analyst', detail: 'Multilingual plain-language explanation', statusLabel: 'Pending', statusType: 'pass' as const },
              { stepNumber: 7, name: 'Final score', detail: 'Risk score (0–100)', statusLabel: '—', statusType: 'pass' as const },
            ]).map((step, idx) => {
              const stepRunning = isInvestigating && idx === activeStepIndex;
              const stepPending = isInvestigating && idx > activeStepIndex;
              const isFinal = step.stepNumber === 7 && !isInvestigating && Boolean(result);

              let rowBg = 'bg-light-surface';
              let iconName = 'fact_check';
              let iconColor = 'text-on-safe-tint';
              let titleColor = 'text-light-on-surface';
              let detailColor = 'text-light-on-surface-variant';
              let pillClass = 'bg-safe-tint text-on-safe-tint';

              if (stepRunning) {
                rowBg = 'bg-light-primary-container/50 border border-peacock-teal/30';
                iconName = 'progress_activity';
                iconColor = 'text-peacock-teal animate-spin';
                pillClass = 'bg-light-surface-container-lowest text-peacock-teal border border-peacock-teal/30';
              } else if (stepPending || !result) {
                rowBg = 'bg-light-surface opacity-75';
                iconName = 'hourglass_empty';
                iconColor = 'text-light-on-surface-variant';
                pillClass = 'bg-light-surface-container text-light-on-surface-variant';
              } else if (step.statusType === 'warning') {
                rowBg = 'bg-warning-tint/60';
                iconName = 'rule';
                iconColor = 'text-on-warning-tint';
                detailColor = 'text-on-warning-tint';
                pillClass = 'bg-warning-tint text-on-warning-tint';
              } else if (step.statusType === 'scam') {
                rowBg = isFinal
                  ? 'bg-scam-tint border border-scam-red/25'
                  : 'bg-scam-tint/70';
                iconName =
                  step.stepNumber === 4
                    ? 'captive_portal'
                    : step.stepNumber === 5
                      ? 'model_training'
                      : 'gpp_bad';
                iconColor = 'text-on-scam-tint';
                titleColor = isFinal ? 'text-on-scam-tint' : 'text-light-on-surface';
                detailColor = 'text-on-scam-tint';
                pillClass = isFinal
                  ? 'bg-light-error text-light-on-error tabular-nums'
                  : 'bg-scam-tint text-on-scam-tint';
              } else {
                iconName =
                  step.stepNumber === 2
                    ? 'security'
                    : step.stepNumber === 6
                      ? 'auto_awesome'
                      : step.stepNumber === 7
                        ? 'verified_user'
                        : 'fact_check';
                iconColor = step.stepNumber === 6 ? 'text-peacock-teal' : 'text-on-safe-tint';
                if (isFinal) {
                  rowBg = 'bg-safe-tint border border-safe-green/25';
                  pillClass = 'bg-light-safe text-light-on-safe tabular-nums';
                }
              }

              return (
                <li
                  key={step.stepNumber}
                  className={`flex items-start justify-between gap-3 p-3 rounded-lg transition-colors duration-150 ${rowBg}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`material-symbols-outlined mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true">
                      {iconName}
                    </span>
                    <div className="min-w-0">
                      <p className={`font-label text-label-lg ${titleColor}`}>
                        {step.stepNumber}. {step.name}
                      </p>
                      <p className={`font-body text-body-sm ${detailColor}`}>{step.detail}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${pillClass}`}
                  >
                    {stepRunning ? 'Running…' : stepPending ? 'Queued' : step.statusLabel}
                  </span>
                </li>
              );
            })}
          </ol>
        </article>
      </div>

      {/* Full-Width Result Card */}
      {result && !isInvestigating && (
        isSafe ? (
          /* SAFE Result Card — matches Checker_Result__SAFE_Example_.html */
          <article
            id="result-card"
            className="mt-8 md:mt-10 bg-safe-tint/45 border border-safe-green/35 rounded-xl p-6 md:p-8 soft-card-shadow flex flex-col gap-7 md:gap-8"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-safe-green/20">
              <div className="flex items-center gap-5 md:gap-6">
                <div className="relative w-24 h-24 md:w-28 md:h-28 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r={gaugeRadius} stroke="#ECFDF5" strokeWidth="10" fill="#FFFFFF" />
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      stroke="#15803D"
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-headline text-title-md md:text-title-lg text-on-safe-tint tabular-nums">
                      {result.riskScore} / 100
                    </span>
                    <span className="font-label text-label-sm text-on-safe-tint">Risk score</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-safe text-light-on-safe font-label text-label-lg whitespace-nowrap">
                      <span>✅ SAFE</span>
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest text-on-safe-tint border border-safe-green/25 font-label text-label-sm">
                      {result.category}
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-sm">
                      {LANGUAGE_LABELS[result.language]}
                    </span>
                  </div>
                  <p className="font-title text-title-md md:text-title-lg text-light-on-surface">
                    {result.summary}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">Message checked</h3>
              <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-safe-green/25 font-body text-body-lg text-light-on-surface">
                &ldquo;{result.extractedMessage}&rdquo;
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-safe-green/25 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-on-safe-tint">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    verified_user
                  </span>
                  <h4 className="font-title text-title-md">Why it looks safe</h4>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {result.whyRiskyOrSafe}
                </p>
              </div>

              <div className="p-5 rounded-lg bg-light-surface-container-lowest border border-safe-green/25 flex flex-col gap-3">
                <h4 className="font-title text-title-md text-light-on-surface">Checks passed</h4>
                <ul className="flex flex-col gap-2 font-body text-body-md text-light-on-surface">
                  {(result.checksPassed.length > 0
                    ? result.checksPassed
                    : [
                        'No phishing or lookalike links',
                        'No UPI, PIN, or KYC request',
                        'No panic or threat language',
                      ]
                  ).map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-on-safe-tint shrink-0" aria-hidden="true">
                        check_circle
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-safe-green/20">
              <button
                type="button"
                onClick={onResetToNewCheck}
                className="px-6 py-3 rounded-full bg-light-primary hover:bg-deep-teal-surface text-light-on-primary font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
              >
                Check another message
              </button>
              <div className="flex items-center gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {feedbackGiven ? 'Thanks for your feedback!' : 'Was this right?'}
                </span>
                <button
                  type="button"
                  aria-label="Thumbs up"
                  onClick={() => giveFeedback('up')}
                  className={`px-3.5 py-2 rounded-full border font-label text-label-sm transition-colors ${
                    feedbackGiven === 'up'
                      ? 'bg-safe-tint border-safe-green text-on-safe-tint'
                      : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-peacock-teal'
                  }`}
                >
                  👍
                </button>
                <button
                  type="button"
                  aria-label="Thumbs down"
                  onClick={() => giveFeedback('down')}
                  className={`px-3.5 py-2 rounded-full border font-label text-label-sm transition-colors ${
                    feedbackGiven === 'down'
                      ? 'bg-warning-tint border-warning-amber text-on-warning-tint'
                      : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-peacock-teal'
                  }`}
                >
                  👎
                </button>
              </div>
            </footer>
          </article>
        ) : (
          /* SCAM / SUSPICIOUS Result Card — matches Landing___Checker__SCAM_Result_.html */
          <article
            id="result-card"
            className={`mt-8 md:mt-10 bg-light-surface-container-lowest rounded-xl p-6 md:p-8 soft-card-shadow flex flex-col gap-7 md:gap-8 border ${
              isSuspicious ? 'border-warning-amber/40' : 'border-scam-red/30'
            }`}
          >
            {/* Top Verdict Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-light-outline-variant">
              <div className="flex items-center gap-5 md:gap-6">
                <div className="relative w-24 h-24 md:w-28 md:h-28 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      stroke={isSuspicious ? '#FFF7ED' : '#FEF2F2'}
                      strokeWidth="10"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      stroke={isSuspicious ? '#C2410C' : '#BE123C'}
                      strokeWidth="10"
                      fill="none"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={`font-headline text-title-md md:text-title-lg tabular-nums ${
                        isSuspicious ? 'text-on-warning-tint' : 'text-on-scam-tint'
                      }`}
                    >
                      {result.riskScore} / 100
                    </span>
                    <span
                      className={`font-label text-label-sm ${
                        isSuspicious ? 'text-on-warning-tint' : 'text-on-scam-tint'
                      }`}
                    >
                      Risk score
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-label-lg whitespace-nowrap ${
                        isSuspicious
                          ? 'bg-warning-amber text-white'
                          : 'bg-light-error text-light-on-error'
                      }`}
                    >
                      <span>{isSuspicious ? '⚠ SUSPICIOUS' : '🚨 SCAM'}</span>
                    </span>
                    <span
                      className={`px-3.5 py-1.5 rounded-full font-label text-label-sm ${
                        isSuspicious
                          ? 'bg-warning-tint text-on-warning-tint'
                          : 'bg-scam-tint text-on-scam-tint'
                      }`}
                    >
                      {result.category}
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-sm">
                      {LANGUAGE_LABELS[result.language]}
                    </span>
                  </div>
                  <p className="font-title text-title-md md:text-title-lg text-light-on-surface max-w-2xl">
                    {result.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Annotated Message */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-title text-title-md text-light-on-surface">
                  Your message, annotated
                </h3>
                <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
                  Tap a highlighted phrase to inspect
                </span>
              </div>
              <div className="relative p-5 md:p-6 pt-12 md:pt-12 rounded-lg bg-light-surface border border-light-outline-variant font-body text-body-md md:text-body-lg leading-relaxed text-light-on-surface">
                {result.annotatedSegments.map((seg, idx) => {
                  if (seg.severity === 'none') {
                    return <span key={idx}>{seg.text}</span>;
                  }
                  const isScamSeg = seg.severity === 'scam';
                  const showTooltip = activeTooltipIdx === idx && Boolean(seg.tooltip);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveTooltipIdx(showTooltip ? null : idx)}
                      onMouseEnter={() => setActiveTooltipIdx(idx)}
                      className={`relative inline-block text-left px-2 py-0.5 mx-0.5 rounded border-b-2 font-semibold transition-colors ${
                        isScamSeg
                          ? 'bg-scam-tint text-on-scam-tint border-scam-red'
                          : 'bg-warning-tint text-on-warning-tint border-warning-amber'
                      }`}
                    >
                      {seg.text}
                      {showTooltip && seg.tooltip && (
                        <span className="hidden sm:inline-block absolute -top-11 left-0 z-20 whitespace-nowrap px-3 py-1.5 rounded-sm bg-deep-teal-surface text-on-deep-teal-surface font-label text-label-sm shadow-lg pointer-events-none">
                          {seg.tooltip}
                        </span>
                      )}
                    </button>
                  );
                })}
                {activeTooltipIdx !== null &&
                  result.annotatedSegments[activeTooltipIdx]?.tooltip && (
                    <p className="sm:hidden mt-3 px-3 py-2 rounded-sm bg-deep-teal-surface text-on-deep-teal-surface font-label text-label-sm">
                      {result.annotatedSegments[activeTooltipIdx].tooltip}
                    </p>
                  )}
              </div>
            </div>

            {/* Red Flags Grid */}
            {result.redFlags.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md text-light-on-surface">Red flags found</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.redFlags.map((flag, idx) => {
                    const isWarning = flag.severity === 'warning';
                    return (
                      <div
                        key={idx}
                        className={`p-5 rounded-lg bg-light-surface border flex flex-col gap-2 ${
                          isWarning ? 'border-warning-amber/35' : 'border-scam-red/30'
                        }`}
                      >
                        <div
                          className={`flex items-center gap-2 ${
                            isWarning ? 'text-on-warning-tint' : 'text-on-scam-tint'
                          }`}
                        >
                          <span className="material-symbols-outlined shrink-0" aria-hidden="true">
                            {flag.icon}
                          </span>
                          <h4 className="font-title text-title-md">{flag.title}</h4>
                        </div>
                        <p className="font-mono text-mono-sm bg-light-surface-container-lowest px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface break-all">
                          {flag.snippet}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {flag.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Why risky + What to do now */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 p-5 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-2">
                <h3 className="font-title text-title-md text-light-on-surface">Why this is risky</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {result.whyRiskyOrSafe}
                </p>
              </div>

              <div className="lg:col-span-7 p-5 rounded-lg bg-light-primary-container/35 border border-peacock-teal/20 flex flex-col gap-3">
                <h3 className="font-title text-title-md text-light-on-surface">What to do now</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.whatToDoNow.map((action, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 font-body text-body-md text-light-on-surface"
                    >
                      <span
                        className={`material-symbols-outlined shrink-0 ${
                          action.icon === 'block' || action.icon === 'pin'
                            ? 'text-on-scam-tint'
                            : 'text-peacock-teal'
                        }`}
                        aria-hidden="true"
                      >
                        {action.icon}
                      </span>
                      <span>{action.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <footer className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-light-outline-variant">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenRecovery}
                  className="px-5 py-3 rounded-full bg-scam-tint hover:bg-light-error hover:text-light-on-error text-on-scam-tint border border-scam-red/30 font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
                >
                  🚨 I already clicked / paid
                </button>
                <button
                  type="button"
                  onClick={onOpenWarnFamily}
                  className="px-5 py-3 rounded-full bg-light-primary hover:bg-deep-teal-surface text-light-on-primary font-label text-label-lg transition-colors duration-150 whitespace-nowrap"
                >
                  👨‍👩‍👧 Warn my family
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {feedbackGiven ? 'Thanks for your feedback!' : 'Was this right?'}
                </span>
                <button
                  type="button"
                  aria-label="Thumbs up"
                  onClick={() => giveFeedback('up')}
                  className={`px-3.5 py-2 rounded-full border font-label text-label-sm transition-colors ${
                    feedbackGiven === 'up'
                      ? 'bg-safe-tint border-safe-green text-on-safe-tint'
                      : 'bg-light-surface border-light-outline-variant hover:border-peacock-teal'
                  }`}
                >
                  👍
                </button>
                <button
                  type="button"
                  aria-label="Thumbs down"
                  onClick={() => giveFeedback('down')}
                  className={`px-3.5 py-2 rounded-full border font-label text-label-sm transition-colors ${
                    feedbackGiven === 'down'
                      ? 'bg-warning-tint border-warning-amber text-on-warning-tint'
                      : 'bg-light-surface border-light-outline-variant hover:border-peacock-teal'
                  }`}
                >
                  👎
                </button>
              </div>
            </footer>
          </article>
        )
      )}
    </section>
  );
}
