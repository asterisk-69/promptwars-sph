import { useState } from 'react';
import { SPOT_THE_SCAM_CHALLENGES } from '../data/presets';

interface SpotTheScamGameProps {
  onBackToChecker: () => void;
}

export function SpotTheScamGame({ onBackToChecker }: SpotTheScamGameProps) {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [selectedChipIds, setSelectedChipIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalRedFlagsSeen, setTotalRedFlagsSeen] = useState(0);
  const [totalRedFlagsSpotted, setTotalRedFlagsSpotted] = useState(0);
  const [completed, setCompleted] = useState(false);

  const challenge = SPOT_THE_SCAM_CHALLENGES[challengeIndex];
  const redFlagChips = challenge.segments.filter((s) => s.isChip && s.isRedFlag);

  const accuracyPercent =
    totalRedFlagsSeen === 0
      ? 100
      : Math.round((totalRedFlagsSpotted / totalRedFlagsSeen) * 100);
  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius; // ~150.8
  const ringOffset = ringCircumference * (1 - accuracyPercent / 100);

  const toggleChip = (chipId: string) => {
    if (checked) return;
    setSelectedChipIds((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId],
    );
  };

  const handleCheckAnswer = () => {
    if (checked) return;
    const spottedCount = redFlagChips.filter((c) => selectedChipIds.includes(c.id)).length;
    const falseAlarms = challenge.segments.filter(
      (s) => s.isChip && !s.isRedFlag && selectedChipIds.includes(s.id),
    ).length;

    const roundPoints = Math.max(0, spottedCount * 25 - falseAlarms * 10);
    setScore((prev) => prev + roundPoints);
    setTotalRedFlagsSeen((prev) => prev + redFlagChips.length);
    setTotalRedFlagsSpotted((prev) => prev + spottedCount);

    if (spottedCount >= Math.max(1, redFlagChips.length - 1)) {
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }

    setChecked(true);
  };

  const handleNext = () => {
    if (challengeIndex + 1 >= SPOT_THE_SCAM_CHALLENGES.length) {
      setCompleted(true);
      return;
    }
    setChallengeIndex((prev) => prev + 1);
    setSelectedChipIds([]);
    setChecked(false);
  };

  const handleSkip = () => {
    setStreak(0);
    handleNext();
  };

  const handlePlayAgain = () => {
    setChallengeIndex(0);
    setSelectedChipIds([]);
    setChecked(false);
    setScore(0);
    setStreak(0);
    setTotalRedFlagsSeen(0);
    setTotalRedFlagsSpotted(0);
    setCompleted(false);
  };

  const spottedInRound = redFlagChips.filter((c) => selectedChipIds.includes(c.id)).length;
  const roundPointsPreview = Math.max(
    0,
    spottedInRound * 25 -
      challenge.segments.filter(
        (s) => s.isChip && !s.isRedFlag && selectedChipIds.includes(s.id),
      ).length *
        10,
  );

  const iqRank =
    accuracyPercent >= 85
      ? 'Pro Scam Spotter'
      : accuracyPercent >= 60
        ? 'Alert Guardian'
        : 'Beginner';

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col gap-8">
      {/* Game Header: Scam IQ Level, Score Ring, Streak */}
      <header className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 md:p-6 soft-card-shadow flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToChecker}
            aria-label="Back to message checker"
            className="w-10 h-10 rounded-full bg-light-surface border border-light-outline-variant hover:border-peacock-teal flex items-center justify-center text-light-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined" aria-hidden="true">
              shield
            </span>
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-headline text-headline-md text-light-on-surface">Spot the Scam</h1>
              <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm whitespace-nowrap">
                Scam IQ: {iqRank}
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Train your eye on real Indian SMS and WhatsApp scams
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="px-4 py-2 rounded-full bg-warning-tint border border-warning-amber/30 text-on-warning-tint font-label text-label-lg tabular-nums whitespace-nowrap">
            🔥 {streak} streak
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                <circle cx="30" cy="30" r={ringRadius} stroke="#E7E2D9" strokeWidth="6" fill="none" />
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  stroke="#0B4F5C"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute font-label text-label-sm text-light-on-surface tabular-nums">
                {accuracyPercent}%
              </span>
            </div>
            <div>
              <p className="font-label text-label-lg text-light-on-surface tabular-nums">
                {score} pts
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Challenge {challengeIndex + 1} of {SPOT_THE_SCAM_CHALLENGES.length}
              </p>
            </div>
          </div>
        </div>
      </header>

      {completed ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 md:p-10 soft-card-shadow text-center flex flex-col items-center gap-5">
          <span className="w-16 h-16 rounded-full bg-safe-tint text-on-safe-tint flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
              verified_user
            </span>
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            Training complete! Your Scam IQ: {iqRank}
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant max-w-xl">
            You spotted <strong className="text-light-on-surface">{totalRedFlagsSpotted}</strong>{' '}
            of <strong className="text-light-on-surface">{totalRedFlagsSeen}</strong> red flags
            across {SPOT_THE_SCAM_CHALLENGES.length} real Indian scam scenarios and scored{' '}
            <strong className="text-peacock-teal">{score} points</strong>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handlePlayAgain}
              className="px-7 py-3.5 rounded-full bg-light-primary hover:bg-deep-teal-surface text-light-on-primary font-label text-label-lg shadow-sm transition-colors"
            >
              Play again
            </button>
            <button
              type="button"
              onClick={onBackToChecker}
              className="px-7 py-3.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-peacock-teal text-light-on-surface font-label text-label-lg transition-colors"
            >
              Check a real message
            </button>
          </div>
        </section>
      ) : (
        /* Two Columns: Interactive Phone Mockup + Result State */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Phone Mockup with Tappable Phrase Chips */}
          <section className="lg:col-span-6 flex flex-col items-center gap-5">
            <div className="w-full max-w-md bg-deep-teal-surface rounded-xl p-4 shadow-lg">
              <div className="bg-light-surface-container-lowest rounded-lg overflow-hidden flex flex-col">
                {/* Phone Status & SMS Header */}
                <div className="px-5 py-4 bg-light-surface border-b border-light-outline-variant flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg flex items-center justify-center shrink-0">
                      {challenge.senderCode}
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {challenge.senderName}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {challenge.channelTime}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm whitespace-nowrap shrink-0">
                    Tap chips
                  </span>
                </div>

                {/* SMS Bubble with Tappable Chips */}
                <div className="p-5 md:p-6 flex flex-col gap-4">
                  <p className="font-label text-label-sm text-peacock-teal">
                    Tap the parts that look suspicious ({selectedChipIds.length} selected)
                  </p>

                  <div className="p-4 md:p-5 rounded-xl rounded-tl-none bg-light-surface border border-light-outline-variant font-body text-body-md leading-loose text-light-on-surface flex flex-wrap items-center gap-1.5">
                    {challenge.segments.map((seg) => {
                      if (!seg.isChip) {
                        return <span key={seg.id}>{seg.text}</span>;
                      }

                      const isSelected = selectedChipIds.includes(seg.id);
                      let chipStyle =
                        'bg-light-surface-container-lowest border border-light-outline-variant hover:border-peacock-teal text-light-on-surface';

                      if (checked) {
                        if (seg.isRedFlag && isSelected) {
                          chipStyle =
                            'bg-safe-tint border border-safe-green text-on-safe-tint font-semibold';
                        } else if (seg.isRedFlag && !isSelected) {
                          chipStyle =
                            'bg-scam-tint border border-scam-red text-on-scam-tint font-semibold';
                        } else if (!seg.isRedFlag && isSelected) {
                          chipStyle =
                            'bg-warning-tint border border-warning-amber text-on-warning-tint font-semibold';
                        }
                      } else if (isSelected) {
                        chipStyle =
                          'bg-electric-lime text-on-electric-lime ring-4 ring-electric-lime/40 font-semibold';
                      }

                      return (
                        <button
                          key={seg.id}
                          type="button"
                          disabled={checked}
                          onClick={() => toggleChip(seg.id)}
                          className={`px-2.5 py-1 rounded-md text-left transition-all duration-150 ${
                            seg.isMono ? 'font-mono text-mono-sm break-all' : ''
                          } ${chipStyle}`}
                        >
                          {seg.text}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="px-5 py-3 rounded-full border border-light-outline-variant hover:border-peacock-teal text-light-on-surface font-label text-label-lg whitespace-nowrap"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      disabled={checked || selectedChipIds.length === 0}
                      onClick={handleCheckAnswer}
                      className="px-6 py-3 rounded-full bg-light-primary hover:bg-deep-teal-surface disabled:opacity-50 text-light-on-primary font-label text-label-lg shadow-sm whitespace-nowrap"
                    >
                      Check my answer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right: Result State Card */}
          <section className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 md:p-7 soft-card-shadow flex flex-col gap-6">
            {!checked ? (
              <div className="py-8 flex flex-col items-center text-center gap-4">
                <span className="w-14 h-14 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    touch_app
                  </span>
                </span>
                <div>
                  <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                    {challenge.scamType}
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface mt-3">
                    Inspect the message on the left
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-md mt-1">
                    Tap the suspicious phrases—like fake urgency, lookalike links, or PIN
                    requests—then click <strong>Check my answer</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <header className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
                  <div>
                    <span className="px-3 py-1 rounded-full bg-safe-tint text-on-safe-tint font-label text-label-sm">
                      Answer breakdown
                    </span>
                    <h2 className="font-title text-title-lg text-light-on-surface mt-2">
                      You spotted {spottedInRound} of {redFlagChips.length} red flags!
                    </h2>
                  </div>
                  <span className="font-headline text-headline-md text-peacock-teal tabular-nums shrink-0">
                    +{roundPointsPreview} pts
                  </span>
                </header>

                {/* Flag Breakdown: Correct (Green) vs Missed (Red) */}
                <div className="flex flex-col gap-3">
                  {challenge.segments
                    .filter((s) => s.isChip && (s.isRedFlag || selectedChipIds.includes(s.id)))
                    .map((seg) => {
                      const isSelected = selectedChipIds.includes(seg.id);
                      if (seg.isRedFlag && isSelected) {
                        return (
                          <div
                            key={seg.id}
                            className="p-4 rounded-lg bg-safe-tint border border-safe-green/30 flex items-start gap-3"
                          >
                            <span
                              className="material-symbols-outlined text-on-safe-tint mt-0.5 shrink-0"
                              aria-hidden="true"
                            >
                              check_circle
                            </span>
                            <div>
                              <p className="font-label text-label-lg text-on-safe-tint">
                                Correct · &ldquo;{seg.text}&rdquo;
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface">
                                {seg.explanation}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      if (seg.isRedFlag && !isSelected) {
                        return (
                          <div
                            key={seg.id}
                            className="p-4 rounded-lg bg-scam-tint border border-scam-red/30 flex items-start gap-3"
                          >
                            <span
                              className="material-symbols-outlined text-on-scam-tint mt-0.5 shrink-0"
                              aria-hidden="true"
                            >
                              error
                            </span>
                            <div>
                              <p className="font-label text-label-lg text-on-scam-tint">
                                Missed · &ldquo;{seg.text}&rdquo;
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface">
                                {seg.explanation}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={seg.id}
                          className="p-4 rounded-lg bg-warning-tint border border-warning-amber/30 flex items-start gap-3"
                        >
                          <span
                            className="material-symbols-outlined text-on-warning-tint mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            info
                          </span>
                          <div>
                            <p className="font-label text-label-lg text-on-warning-tint">
                              Not a primary red flag · &ldquo;{seg.text}&rdquo;
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface">
                              {seg.explanation}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>

                <footer className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-7 py-3.5 rounded-full bg-light-primary hover:bg-deep-teal-surface text-light-on-primary font-label text-label-lg shadow-sm whitespace-nowrap"
                  >
                    {challengeIndex + 1 >= SPOT_THE_SCAM_CHALLENGES.length
                      ? 'See final score →'
                      : 'Next challenge →'}
                  </button>
                </footer>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
