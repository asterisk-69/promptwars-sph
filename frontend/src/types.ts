export type LanguageCode = 'en' | 'te' | 'hi';

export type AppView = 'home' | 'recovery' | 'game';

export type VerdictType = 'SCAM' | 'SUSPICIOUS' | 'SAFE';

export interface AnnotatedSegment {
  text: string;
  severity: 'none' | 'warning' | 'scam';
  tooltip?: string;
}

export interface RedFlagItem {
  title: string;
  snippet: string;
  explanation: string;
  severity: 'scam' | 'warning';
  icon: 'language' | 'timer' | 'account_balance' | 'payments' | 'gavel' | 'link_off';
}

export interface ActionItem {
  text: string;
  icon: 'block' | 'pin' | 'person_off' | 'support_agent' | 'verified_user';
}

export interface InvestigatorStep {
  stepNumber: number;
  name: string;
  detail: string;
  statusLabel: string;
  statusType: 'pass' | 'warning' | 'scam';
}

export interface FamilyWarningMessages {
  en: string;
  te: string;
  hi: string;
}

export interface InvestigationResult {
  verdict: VerdictType;
  riskScore: number;
  category: string;
  extractedMessage: string;
  summary: string;
  whyRiskyOrSafe: string;
  annotatedSegments: AnnotatedSegment[];
  redFlags: RedFlagItem[];
  checksPassed: string[];
  whatToDoNow: ActionItem[];
  steps: InvestigatorStep[];
  familyWarning: FamilyWarningMessages;
  complaintDraft: string;
  durationSeconds?: number;
  language: LanguageCode;
}

export interface SamplePreset {
  id: string;
  label: string;
  emoji: string;
  message: string;
  link: string;
  isSafeSample?: boolean;
}

export interface LiveCheckItem {
  id: string;
  icon: string;
  iconBgClass: string;
  snippet: string;
  fullText: string;
  link: string;
  sourceTime: string;
  badgeText: string;
  badgeVariant: 'scam' | 'safe' | 'warning';
}

export type RecoverySituationId = 'clicked' | 'otp' | 'paid';

export interface RecoverySituation {
  id: RecoverySituationId;
  title: string;
  subtitle: string;
  icon: string;
  iconBgClass: string;
  stepsHeading: string;
  steps: Array<{
    title: string;
    description: string;
    urgent?: boolean;
  }>;
  draftSubject: string;
  draftBodyTemplate: string;
}

export interface SpotChallengeSegment {
  id: string;
  text: string;
  isChip: boolean;
  isMono?: boolean;
  isRedFlag?: boolean;
  explanation?: string;
}

export interface SpotChallenge {
  id: string;
  senderCode: string;
  senderName: string;
  channelTime: string;
  scamType: string;
  segments: SpotChallengeSegment[];
}
