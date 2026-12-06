/**
 * Bridges the Rakshana AI React UI to the FastAPI backend.
 * Calls /api/analyze (Investigator Agent), then /api/family-warning and /api/recovery,
 * and maps the backend's snake_case schema onto the UI's InvestigationResult shape.
 */
import {
  ActionItem,
  AnnotatedSegment,
  FamilyWarningMessages,
  InvestigationResult,
  InvestigatorStep,
  LanguageCode,
  RedFlagItem,
} from './types';

interface ApiRedFlag {
  title: string;
  evidence: string;
  severity: 'low' | 'medium' | 'high';
}

interface ApiStep {
  step: string;
  status: 'ok' | 'warning' | 'danger' | 'skipped';
  detail: string;
}

export interface ApiAnalysis {
  analysis_id: string;
  risk_score: number;
  verdict: 'SAFE' | 'SUSPICIOUS' | 'SCAM';
  scam_type: string;
  summary: string;
  red_flags: ApiRedFlag[];
  explanation: string;
  actions: string[];
  investigation_steps: ApiStep[];
  language: LanguageCode;
}

export interface InvestigateInput {
  message: string;
  link: string;
  language: LanguageCode;
  imageBase64?: string | null;
  imageMimeType?: string | null;
}

const STATUS_MAP: Record<ApiStep['status'], { type: InvestigatorStep['statusType']; label: string }> = {
  ok: { type: 'pass', label: '✓ Pass' },
  warning: { type: 'warning', label: '⚠ Warning' },
  danger: { type: 'scam', label: '✕ Risk' },
  skipped: { type: 'pass', label: '– Skipped' },
};

function flagIcon(text: string): RedFlagItem['icon'] {
  const t = text.toLowerCase();
  if (/domain|link|url|safe browsing|website/.test(t)) return 'link_off';
  if (/urgen|deadline|hour|today|immediate/.test(t)) return 'timer';
  if (/bank|kyc|account|upi|card/.test(t)) return 'account_balance';
  if (/pay|fee|money|refund|prize|lottery|₹|rs/.test(t)) return 'payments';
  if (/police|cbi|court|arrest|legal|government|tax|customs/.test(t)) return 'gavel';
  return 'language';
}

function actionIcon(text: string): ActionItem['icon'] {
  const t = text.toLowerCase();
  if (/otp|pin|password|cvv/.test(t)) return 'pin';
  if (/block|delete|ignore/.test(t)) return 'block';
  if (/report|1930|cybercrime|call|helpline/.test(t)) return 'support_agent';
  if (/sender|number|contact/.test(t)) return 'person_off';
  return 'verified_user';
}

/** Highlight red-flag evidence phrases inside the original message. */
export function buildAnnotatedSegments(message: string, flags: ApiRedFlag[]): AnnotatedSegment[] {
  if (!message) return [];
  type Hit = { start: number; end: number; severity: AnnotatedSegment['severity']; tooltip: string };
  const hits: Hit[] = [];
  const lower = message.toLowerCase();

  for (const flag of flags) {
    const phrase = flag.evidence.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
    if (phrase.length < 3) continue;
    const idx = lower.indexOf(phrase.toLowerCase());
    if (idx === -1) continue;
    const end = idx + phrase.length;
    if (hits.some((h) => idx < h.end && end > h.start)) continue;
    hits.push({
      start: idx,
      end,
      severity: flag.severity === 'high' ? 'scam' : 'warning',
      tooltip: flag.title,
    });
  }

  hits.sort((a, b) => a.start - b.start);
  const segments: AnnotatedSegment[] = [];
  let cursor = 0;
  for (const h of hits) {
    if (h.start > cursor) segments.push({ text: message.slice(cursor, h.start), severity: 'none' });
    segments.push({ text: message.slice(h.start, h.end), severity: h.severity, tooltip: h.tooltip });
    cursor = h.end;
  }
  if (cursor < message.length) segments.push({ text: message.slice(cursor), severity: 'none' });
  return segments;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { detail?: string }).detail || 'Request failed.');
  return data as T;
}

function base64ToBlob(base64: string, mime: string): Blob {
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

async function callAnalyze(input: InvestigateInput): Promise<ApiAnalysis> {
  let res: Response;
  if (input.imageBase64 && input.imageMimeType) {
    const form = new FormData();
    form.append('text', input.message);
    form.append('url', input.link);
    form.append('language', input.language);
    const ext = input.imageMimeType.split('/')[1] || 'png';
    form.append('image', base64ToBlob(input.imageBase64, input.imageMimeType), `screenshot.${ext}`);
    res = await fetch('/api/analyze', { method: 'POST', body: form });
  } else {
    res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input.message, url: input.link, language: input.language }),
    });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { detail?: string }).detail || 'Could not complete the investigation.');
  }
  return data as ApiAnalysis;
}

const SAFE_FAMILY: FamilyWarningMessages = {
  en: '✅ Checked with Rakshana AI: this message looks safe. Still, never share OTP, UPI PIN or bank details with anyone. Report fraud at 1930.',
  te: '✅ రక్షణ AI తో తనిఖీ చేశాను: ఈ సందేశం సురక్షితంగా ఉంది. అయినా OTP, UPI PIN ఎవరికీ చెప్పవద్దు. మోసం జరిగితే 1930 కు కాల్ చేయండి.',
  hi: '✅ रक्षणा AI से जांचा: यह संदेश सुरक्षित लगता है। फिर भी OTP, UPI PIN किसी से साझा न करें। धोखाधड़ी पर 1930 पर कॉल करें।',
};

async function fetchFamilyWarnings(a: ApiAnalysis): Promise<FamilyWarningMessages> {
  if (a.verdict === 'SAFE') return SAFE_FAMILY;
  const langs: LanguageCode[] = ['en', 'te', 'hi'];
  const results = await Promise.all(
    langs.map((language) =>
      postJson<{ warning_text: string }>('/api/family-warning', {
        scam_type: a.scam_type.slice(0, 120),
        summary: a.summary.slice(0, 500),
        red_flags: a.red_flags.slice(0, 3),
        language,
      })
        .then((r) => r.warning_text)
        .catch(() => SAFE_FAMILY[language]),
    ),
  );
  return { en: results[0], te: results[1], hi: results[2] };
}

async function fetchComplaintDraft(a: ApiAnalysis): Promise<string> {
  try {
    const r = await postJson<{ complaint_draft: string }>('/api/recovery', {
      analysis: a,
      actions_taken: ['clicked'],
    });
    return r.complaint_draft;
  } catch {
    return '';
  }
}

/** Send user feedback (👍/👎) for the Adaption retraining dataset. */
export async function sendFeedback(analysisId: string, label: 'scam' | 'not_scam'): Promise<void> {
  await postJson('/api/feedback', { analysis_id: analysisId, user_label: label });
}

/** Run the full investigation and return a UI-ready result. */
export async function investigate(input: InvestigateInput): Promise<InvestigationResult & { analysisId: string }> {
  const started = performance.now();
  const a = await callAnalyze(input);
  const [familyWarning, complaintDraft] = await Promise.all([fetchFamilyWarnings(a), fetchComplaintDraft(a)]);

  const steps: InvestigatorStep[] = a.investigation_steps.map((s, i) => ({
    stepNumber: i + 1,
    name: s.step,
    detail: s.detail,
    statusLabel: STATUS_MAP[s.status].label,
    statusType: STATUS_MAP[s.status].type,
  }));

  const message = input.message || input.link || 'Screenshot analysed';

  return {
    analysisId: a.analysis_id,
    verdict: a.verdict,
    riskScore: a.risk_score,
    category: a.scam_type,
    extractedMessage: message,
    summary: a.summary,
    whyRiskyOrSafe: a.explanation,
    annotatedSegments: buildAnnotatedSegments(message, a.red_flags),
    redFlags: a.red_flags.map((f) => ({
      title: f.title,
      snippet: f.evidence,
      explanation:
        f.severity === 'high'
          ? 'High-risk indicator found by the investigator.'
          : f.severity === 'medium'
            ? 'Suspicious pattern worth double-checking.'
            : 'Minor caution signal.',
      severity: f.severity === 'high' ? 'scam' : 'warning',
      icon: flagIcon(`${f.title} ${f.evidence}`),
    })),
    checksPassed: a.investigation_steps.filter((s) => s.status === 'ok').map((s) => `${s.step}: ${s.detail}`),
    whatToDoNow: a.actions.map((text) => ({ text, icon: actionIcon(text) })),
    steps,
    familyWarning,
    complaintDraft,
    durationSeconds: Math.round((performance.now() - started) / 100) / 10,
    language: a.language,
  };
}
