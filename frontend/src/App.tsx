import { useEffect, useState } from 'react';
import {
  AppView,
  InvestigationResult,
  LanguageCode,
  LiveCheckItem,
  SamplePreset,
} from './types';
import {
  DEFAULT_SCAM_RESULT,
  SAFE_DEMO_RESULT,
  SAMPLE_PRESETS,
  UI_COPY,
} from './data/presets';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { CheckerSection } from './components/CheckerSection';
import { FeaturesAndFooter } from './components/FeaturesAndFooter';
import { RecoveryView } from './components/RecoveryView';
import { SpotTheScamGame } from './components/SpotTheScamGame';
import { WarnFamilyModal } from './components/WarnFamilyModal';
import { investigate } from './api';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');

  const [selectedPresetId, setSelectedPresetId] = useState<string>('kyc');
  const [messageText, setMessageText] = useState<string>(SAMPLE_PRESETS[0].message);
  const [linkText, setLinkText] = useState<string>(SAMPLE_PRESETS[0].link);

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const [isInvestigating, setIsInvestigating] = useState<boolean>(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<InvestigationResult | null>(DEFAULT_SCAM_RESULT);
  const [warnModalOpen, setWarnModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isInvestigating) return;
    setActiveStepIndex(0);
    const interval = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev < 6 ? prev + 1 : prev));
    }, 320);
    return () => window.clearInterval(interval);
  }, [isInvestigating]);

  const scrollToElement = (id: string) => {
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setCurrentView(view);
    if (view === 'home' && sectionId) {
      scrollToElement(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const runInvestigation = async (
    msgOverride?: string,
    linkOverride?: string,
    langOverride?: LanguageCode,
  ) => {
    const msgToSend = (msgOverride ?? messageText).trim();
    const linkToSend = (linkOverride ?? linkText).trim();
    const langToSend = langOverride ?? language;

    if (!msgToSend && !linkToSend && !imageBase64) {
      setErrorMessage('Please paste a message, enter a link, or attach a screenshot first.');
      return;
    }

    setErrorMessage(null);
    setIsInvestigating(true);

    try {
      const data = await investigate({
        message: msgToSend,
        link: linkToSend,
        language: langToSend,
        imageBase64,
        imageMimeType,
      });
      setResult(data);
      scrollToElement('result-card');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the investigation service. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsInvestigating(false);
    }
  };

  const handleSelectPreset = (preset: SamplePreset) => {
    setSelectedPresetId(preset.id);
    setMessageText(preset.message);
    setLinkText(preset.link);
    setErrorMessage(null);

    if (preset.id === 'kyc' && language === 'en') {
      setResult(DEFAULT_SCAM_RESULT);
    } else if (preset.isSafeSample && language === 'en') {
      setResult(SAFE_DEMO_RESULT);
    } else {
      void runInvestigation(preset.message, preset.link, language);
    }
  };

  const handleSelectLiveCheck = (item: LiveCheckItem) => {
    setSelectedPresetId('');
    setMessageText(item.fullText);
    setLinkText(item.link);
    setErrorMessage(null);
    scrollToElement('checker');
    void runInvestigation(item.fullText, item.link, language);
  };

  const handleSelectScamTopic = (sampleMessage: string, link?: string) => {
    setSelectedPresetId('');
    setMessageText(sampleMessage);
    setLinkText(link ?? '');
    setErrorMessage(null);
    scrollToElement('checker');
    void runInvestigation(sampleMessage, link ?? '', language);
  };

  const handleImageSelect = (file: File) => {
    if (file.size > 4 * 1024 * 1024) {
      setErrorMessage('Screenshot must be 4 MB or smaller.');
      return;
    }
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setErrorMessage('Please upload a PNG, JPG, or WEBP screenshot.');
      return;
    }
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const base64 = dataUrl.split(',')[1] ?? '';
      setImagePreviewUrl(dataUrl);
      setImageBase64(base64);
      setImageMimeType(file.type);
      setImageFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleImageClear = () => {
    setImageBase64(null);
    setImageMimeType(null);
    setImagePreviewUrl(null);
    setImageFileName(null);
  };

  const handleClearAll = () => {
    setSelectedPresetId('');
    setMessageText('');
    setLinkText('');
    handleImageClear();
    setErrorMessage(null);
    setResult(null);
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    setLanguage(newLang);
    if (messageText.trim() || linkText.trim() || imageBase64) {
      void runInvestigation(messageText, linkText, newLang);
    }
  };

  const copy = UI_COPY[language];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        currentView={currentView}
        language={language}
        onLanguageChange={handleLanguageChange}
        onNavigate={handleNavigate}
      />

      {currentView === 'recovery' ? (
        <RecoveryView
          lastResult={result}
          lastLink={linkText}
          onBackToChecker={() => handleNavigate('home', 'checker')}
        />
      ) : currentView === 'game' ? (
        <SpotTheScamGame onBackToChecker={() => handleNavigate('home', 'checker')} />
      ) : (
        <main className="flex-1">
          <HeroSection
            language={language}
            onScrollToChecker={() => scrollToElement('checker')}
            onTryDemo={() => scrollToElement('result-card')}
            onSelectLiveCheck={handleSelectLiveCheck}
          />

          <HowItWorksSection />

          <CheckerSection
            language={language}
            onLanguageChange={handleLanguageChange}
            messageText={messageText}
            onMessageTextChange={(val) => {
              setSelectedPresetId('');
              setMessageText(val);
            }}
            linkText={linkText}
            onLinkTextChange={setLinkText}
            selectedPresetId={selectedPresetId}
            onSelectPreset={handleSelectPreset}
            imagePreviewUrl={imagePreviewUrl}
            imageFileName={imageFileName}
            onImageSelect={handleImageSelect}
            onImageClear={handleImageClear}
            onClearAll={handleClearAll}
            onInvestigate={() => void runInvestigation()}
            isInvestigating={isInvestigating}
            activeStepIndex={activeStepIndex}
            errorMessage={errorMessage}
            result={result}
            onOpenRecovery={() => handleNavigate('recovery')}
            onOpenWarnFamily={() => setWarnModalOpen(true)}
            onResetToNewCheck={() => {
              handleClearAll();
              scrollToElement('checker');
            }}
          />

          <FeaturesAndFooter
            onScrollToChecker={() => scrollToElement('checker')}
            onNavigate={handleNavigate}
            onSelectScamTopic={handleSelectScamTopic}
          />

          {/* Mobile Sticky Bottom Investigate Button (compact <= 15% mobile height) */}
          <div className="md:hidden fixed bottom-0 inset-x-0 z-30 p-3 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant">
            <button
              type="button"
              disabled={isInvestigating}
              onClick={() => {
                if (!messageText.trim() && !linkText.trim() && !imageBase64) {
                  scrollToElement('checker');
                } else {
                  void runInvestigation();
                }
              }}
              className="w-full py-3 rounded-full bg-light-primary hover:bg-deep-teal-surface disabled:opacity-70 text-light-on-primary font-label text-label-lg shadow-sm transition-colors"
            >
              {isInvestigating ? copy.investigatingBtn : copy.investigateBtn}
            </button>
          </div>
        </main>
      )}

      <WarnFamilyModal
        isOpen={warnModalOpen}
        onClose={() => setWarnModalOpen(false)}
        initialLanguage={language}
        messages={result?.familyWarning ?? DEFAULT_SCAM_RESULT.familyWarning}
      />
    </div>
  );
}
