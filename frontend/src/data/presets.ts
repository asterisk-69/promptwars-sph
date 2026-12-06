import {
  InvestigationResult,
  LanguageCode,
  LiveCheckItem,
  RecoverySituation,
  SamplePreset,
  SpotChallenge,
} from '../types';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  te: 'తెలుగు',
  hi: 'हिन्दी',
};

export const UI_COPY: Record<
  LanguageCode,
  {
    navCheck: string;
    navHow: string;
    navGame: string;
    navRecovery: string;
    navCta: string;
    heroPill: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    checkerTitle: string;
    checkerSubtitle: string;
    messageLabel: string;
    linkLabel: string;
    screenshotTitle: string;
    screenshotBrowse: string;
    screenshotHint: string;
    languageLabel: string;
    clearBtn: string;
    investigateBtn: string;
    investigatingBtn: string;
  }
> = {
  en: {
    navCheck: 'Check',
    navHow: 'How it works',
    navGame: 'Spot the Scam',
    navRecovery: 'Recovery',
    navCta: 'Check a message',
    heroPill: 'AI SCAM SHIELD FOR INDIA',
    heroTitlePrefix: 'Spot the scam before you ',
    heroTitleHighlight: 'click.',
    heroSubtitle:
      "Paste any SMS, WhatsApp message, link or screenshot. Rakshana AI investigates it in seconds and tells you exactly why it's risky — in your language.",
    heroPrimaryCta: 'Check a message →',
    heroSecondaryCta: 'Try a demo',
    checkerTitle: 'Investigate a suspicious message',
    checkerSubtitle: 'Pick a sample below or paste your own message.',
    messageLabel: 'Paste SMS, WhatsApp or email text',
    linkLabel: 'Suspicious link (optional)',
    screenshotTitle: 'Drop a screenshot here or',
    screenshotBrowse: 'browse',
    screenshotHint: 'PNG, JPG, WEBP · max 4 MB',
    languageLabel: 'Explanation language',
    clearBtn: 'Clear',
    investigateBtn: '🔍 Investigate',
    investigatingBtn: 'Investigating…',
  },
  te: {
    navCheck: 'తనిఖీ',
    navHow: 'ఎలా పనిచేస్తుంది',
    navGame: 'స్కామ్ గుర్తించండి',
    navRecovery: 'రికవరీ',
    navCta: 'సందేశాన్ని తనిఖీ చేయండి',
    heroPill: 'భారతదేశం కోసం AI స్కామ్ షీల్డ్',
    heroTitlePrefix: 'క్లిక్ చేసే ముందే స్కామ్‌ను ',
    heroTitleHighlight: 'గుర్తించండి.',
    heroSubtitle:
      'ఏదైనా SMS, WhatsApp సందేశం, లింక్ లేదా స్క్రీన్‌షాట్ పేస్ట్ చేయండి. రక్షణ AI సెకన్లలో పరిశీలించి ఎందుకు ప్రమాదకరమో మీ భాషలో చెబుతుంది.',
    heroPrimaryCta: 'సందేశం తనిఖీ చేయండి →',
    heroSecondaryCta: 'డెమో చూడండి',
    checkerTitle: 'అనుమానాస్పద సందేశాన్ని తనిఖీ చేయండి',
    checkerSubtitle: 'కింది ఉదాహరణను ఎంచుకోండి లేదా మీ సందేశాన్ని పేస్ట్ చేయండి.',
    messageLabel: 'SMS, WhatsApp లేదా ఇమెయిల్ టెక్స్ట్ పేస్ట్ చేయండి',
    linkLabel: 'అనుమానాస్పద లింక్ (ఐచ్ఛికం)',
    screenshotTitle: 'స్క్రీన్‌షాట్‌ను ఇక్కడ వేయండి లేదా',
    screenshotBrowse: 'ఎంచుకోండి',
    screenshotHint: 'PNG, JPG, WEBP · గరిష్టంగా 4 MB',
    languageLabel: 'వివరణ భాష',
    clearBtn: 'క్లియర్',
    investigateBtn: '🔍 తనిఖీ చేయండి',
    investigatingBtn: 'పరిశీలిస్తోంది…',
  },
  hi: {
    navCheck: 'जाँच करें',
    navHow: 'यह कैसे काम करता है',
    navGame: 'स्कैम पहचानें',
    navRecovery: 'रिकवरी',
    navCta: 'मैसेज जाँचें',
    heroPill: 'भारत के लिए AI स्कैम शील्ड',
    heroTitlePrefix: 'क्लिक करने से पहले स्कैम ',
    heroTitleHighlight: 'पहचानें।',
    heroSubtitle:
      'कोई भी SMS, WhatsApp मैसेज, लिंक या स्क्रीनशॉट पेस्ट करें। रक्षणा AI सेकंडों में जाँच करके आपकी भाषा में बताता है कि यह क्यों खतरनाक है।',
    heroPrimaryCta: 'मैसेज जाँचें →',
    heroSecondaryCta: 'डेमो देखें',
    checkerTitle: 'संदिग्ध मैसेज की जाँच करें',
    checkerSubtitle: 'नीचे से एक उदाहरण चुनें या अपना मैसेज पेस्ट करें।',
    messageLabel: 'SMS, WhatsApp या ईमेल टेक्स्ट पेस्ट करें',
    linkLabel: 'संदिग्ध लिंक (वैकल्पिक)',
    screenshotTitle: 'यहाँ स्क्रीनशॉट ड्रॉप करें या',
    screenshotBrowse: 'ब्राउज़ करें',
    screenshotHint: 'PNG, JPG, WEBP · अधिकतम 4 MB',
    languageLabel: 'समझाने की भाषा',
    clearBtn: 'साफ़ करें',
    investigateBtn: '🔍 जाँच करें',
    investigatingBtn: 'जाँच हो रही है…',
  },
};

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'kyc',
    label: 'KYC scam',
    emoji: '🏦',
    message:
      'Dear customer your SBI KYC has expired, account will be blocked today. Update now: http://sbi-kyc-update.xyz/login',
    link: 'http://sbi-kyc-update.xyz/login',
  },
  {
    id: 'job',
    label: 'Job scam',
    emoji: '💼',
    message:
      'Earn ₹3,500 daily liking YouTube videos from home! Instant UPI payout. Join our Telegram HR desk now: https://t.me/yt-task-bonus-in',
    link: 'https://t.me/yt-task-bonus-in',
  },
  {
    id: 'courier',
    label: 'Courier scam',
    emoji: '📦',
    message:
      'India Post Alert: Your parcel #IN9042 is held at warehouse due to incomplete address. Pay ₹25 re-delivery fee within 12 hrs: http://indiapost-track-pay.top/fee',
    link: 'http://indiapost-track-pay.top/fee',
  },
  {
    id: 'digital-arrest',
    label: 'Digital arrest',
    emoji: '👮',
    message:
      'URGENT: Mumbai Customs & CBI Notice. A FedEx parcel linked to your Aadhaar contains illegal items. Join Skype video verification immediately or face arrest.',
    link: '',
  },
  {
    id: 'safe',
    label: 'Safe message',
    emoji: '✅',
    message: 'Hi, meeting moved to 4pm',
    link: '',
    isSafeSample: true,
  },
];

export const LIVE_CHECKS: LiveCheckItem[] = [
  {
    id: 'live-1',
    icon: 'sms',
    iconBgClass: 'bg-scam-tint text-on-scam-tint',
    snippet: 'Dear customer your SBI KYC has expired...',
    fullText:
      'Dear customer your SBI KYC has expired, account will be blocked today. Update now: http://sbi-kyc-update.xyz/login',
    link: 'http://sbi-kyc-update.xyz/login',
    sourceTime: 'SMS · Just now',
    badgeText: '92 · SCAM · Fake KYC',
    badgeVariant: 'scam',
  },
  {
    id: 'live-2',
    icon: 'account_balance',
    iconBgClass: 'bg-safe-tint text-on-safe-tint',
    snippet: '482910 is your HDFC Bank OTP for UPI...',
    fullText:
      '482910 is your HDFC Bank OTP for UPI transaction of Rs 450. Valid for 10 mins. Do not share OTP with anyone.',
    link: '',
    sourceTime: 'SMS · 1m ago',
    badgeText: '6 · SAFE · Bank OTP alert',
    badgeVariant: 'safe',
  },
  {
    id: 'live-3',
    icon: 'chat',
    iconBgClass: 'bg-warning-tint text-on-warning-tint',
    snippet: 'Earn ₹3,500 daily liking YouTube videos...',
    fullText:
      'Earn ₹3,500 daily liking YouTube videos from home! Instant UPI payout. Join our Telegram HR desk now: https://t.me/yt-task-bonus-in',
    link: 'https://t.me/yt-task-bonus-in',
    sourceTime: 'WhatsApp · 2m ago',
    badgeText: '68 · SUSPICIOUS · Job offer',
    badgeVariant: 'warning',
  },
  {
    id: 'live-4',
    icon: 'mail',
    iconBgClass: 'bg-scam-tint text-on-scam-tint',
    snippet: 'Mumbai Customs: Aadhaar linked to parcel...',
    fullText:
      'URGENT: Mumbai Customs & CBI Notice. A FedEx parcel linked to your Aadhaar contains illegal items. Join video verification immediately or face digital arrest.',
    link: '',
    sourceTime: 'Email · 4m ago',
    badgeText: '96 · SCAM · Digital arrest',
    badgeVariant: 'scam',
  },
  {
    id: 'live-5',
    icon: 'local_shipping',
    iconBgClass: 'bg-safe-tint text-on-safe-tint',
    snippet: 'India Post: Parcel #IN88421 out for delivery',
    fullText:
      'India Post: Article #IN88421 is out for delivery today via Postman Ramesh. Track official status at indiapost.gov.in',
    link: 'https://indiapost.gov.in',
    sourceTime: 'Link · 5m ago',
    badgeText: '5 · SAFE · Delivery update',
    badgeVariant: 'safe',
  },
];

export const DEFAULT_SCAM_RESULT: InvestigationResult = {
  verdict: 'SCAM',
  riskScore: 92,
  category: 'Bank KYC phishing',
  extractedMessage:
    'Dear customer your SBI KYC has expired, account will be blocked today. Update now: http://sbi-kyc-update.xyz/login',
  summary:
    'This message pretends to be SBI and pushes you to a fake website to steal your login.',
  whyRiskyOrSafe:
    'If you tap this link, it opens a fake SBI login page designed to capture your net-banking password, ATM PIN, and OTP. Once entered, scammers can empty your account within minutes.',
  annotatedSegments: [
    { text: 'Dear customer your ', severity: 'none' },
    {
      text: 'SBI KYC has expired',
      severity: 'scam',
      tooltip: 'Fake authority: SBI never asks for KYC via SMS links',
    },
    { text: ', account will be ', severity: 'none' },
    {
      text: 'blocked today',
      severity: 'warning',
      tooltip: 'Urgency pressure: designed to make you panic and click',
    },
    { text: '. Update now: ', severity: 'none' },
    {
      text: 'http://sbi-kyc-update.xyz/login',
      severity: 'scam',
      tooltip: 'Lookalike domain: official SBI only uses sbi.co.in',
    },
  ],
  redFlags: [
    {
      title: 'Fake bank domain',
      snippet: 'sbi-kyc-update.xyz',
      explanation: 'Official SBI websites only end with sbi.co.in or onlinesbi.sbi.',
      severity: 'scam',
      icon: 'language',
    },
    {
      title: 'Urgency pressure',
      snippet: '"blocked today"',
      explanation: 'Scammers create artificial panic so you act without checking.',
      severity: 'warning',
      icon: 'timer',
    },
    {
      title: 'Account-block threat',
      snippet: '"SBI KYC has expired"',
      explanation: 'Banks never suspend accounts via unverified SMS links.',
      severity: 'scam',
      icon: 'account_balance',
    },
  ],
  checksPassed: [],
  whatToDoNow: [
    { text: "Don't click the link", icon: 'block' },
    { text: "Don't share OTP / PIN", icon: 'pin' },
    { text: 'Block the sender', icon: 'person_off' },
    { text: 'Report at cybercrime.gov.in or call 1930', icon: 'support_agent' },
  ],
  steps: [
    {
      stepNumber: 1,
      name: 'Input check',
      detail: 'SMS text + 1 URL extracted',
      statusLabel: '✓ Pass',
      statusType: 'pass',
    },
    {
      stepNumber: 2,
      name: 'AI-manipulation guard',
      detail: 'No hidden prompt injection found',
      statusLabel: '✓ Safe',
      statusType: 'pass',
    },
    {
      stepNumber: 3,
      name: 'Rule engine',
      detail: 'Matched "KYC expired" + "blocked today"',
      statusLabel: '⚠ 2 flags',
      statusType: 'warning',
    },
    {
      stepNumber: 4,
      name: 'Link intelligence',
      detail: 'Domain 3 days old · Flagged by Safe Browsing',
      statusLabel: '✕ Malicious',
      statusType: 'scam',
    },
    {
      stepNumber: 5,
      name: 'Custom scam model',
      detail: '94% match with Indian bank KYC phishing',
      statusLabel: '✕ Scam',
      statusType: 'scam',
    },
    {
      stepNumber: 6,
      name: 'Gemini AI analyst',
      detail: 'Generated plain-language breakdown',
      statusLabel: '✓ Done',
      statusType: 'pass',
    },
    {
      stepNumber: 7,
      name: 'Final score',
      detail: 'Verdict: SCAM (92 / 100)',
      statusLabel: '92 / 100',
      statusType: 'scam',
    },
  ],
  familyWarning: {
    en: '⚠️ Family Alert (SBI KYC Scam): Do not trust SMS messages claiming "Your SBI KYC has expired, account will be blocked". Never click links like sbi-kyc-update.xyz or share your OTP or PIN. If in doubt, call 1930.',
    te: '⚠️ కుటుంబ హెచ్చరిక (SBI KYC స్కామ్): "మీ SBI KYC గడువు ముగిసింది, ఖాతా బ్లాక్ అవుతుంది" అని వచ్చే SMS లను నమ్మకండి. అలాంటి లింక్‌లపై క్లిక్ చేయవద్దు, OTP లేదా PIN ఎవరికీ చెప్పవద్దు. అనుమానం ఉంటే 1930 కు కాల్ చేయండి.',
    hi: '⚠️ परिवार चेतावनी (SBI KYC स्कैम): "आपका SBI KYC समाप्त हो गया है, खाता ब्लॉक हो जाएगा" वाले SMS पर भरोसा न करें। ऐसे लिंक पर क्लिक न करें और न ही OTP या PIN साझा करें। संदेह होने पर 1930 पर कॉल करें।',
  },
  complaintDraft:
    'Subject: Urgent Cyber Fraud Report — Fake SBI KYC Phishing\n\nI received a fraudulent SMS claiming my SBI KYC expired with link http://sbi-kyc-update.xyz/login. After clicking, an unauthorized transfer of ₹[AMOUNT] occurred on [DATE/TIME] via UPI/Bank. UTR Ref: [12-DIGIT UTR]. Kindly freeze the beneficiary account immediately.',
  durationSeconds: 1.8,
  language: 'en',
};

export const SAFE_DEMO_RESULT: InvestigationResult = {
  verdict: 'SAFE',
  riskScore: 4,
  category: 'Personal message',
  extractedMessage: 'Hi, meeting moved to 4pm',
  summary: 'This looks like a normal personal message.',
  whyRiskyOrSafe:
    'There are no suspicious links, no requests for money, OTPs, or personal details, and no artificial urgency or threats.',
  annotatedSegments: [{ text: 'Hi, meeting moved to 4pm', severity: 'none' }],
  redFlags: [],
  checksPassed: [
    'No phishing or lookalike links',
    'No UPI, PIN, or KYC request',
    'No panic or threat language',
  ],
  whatToDoNow: [
    { text: 'Safe to reply normally', icon: 'verified_user' },
    { text: 'Never share OTPs even with known contacts', icon: 'pin' },
  ],
  steps: [
    {
      stepNumber: 1,
      name: 'Input check',
      detail: 'SMS text analyzed · 0 URLs found',
      statusLabel: '✓ Pass',
      statusType: 'pass',
    },
    {
      stepNumber: 2,
      name: 'AI-manipulation guard',
      detail: 'No hidden prompt injection found',
      statusLabel: '✓ Safe',
      statusType: 'pass',
    },
    {
      stepNumber: 3,
      name: 'Rule engine',
      detail: '0 scam triggers matched',
      statusLabel: '✓ Clean',
      statusType: 'pass',
    },
    {
      stepNumber: 4,
      name: 'Link intelligence',
      detail: 'No external links present',
      statusLabel: '✓ Clear',
      statusType: 'pass',
    },
    {
      stepNumber: 5,
      name: 'Custom scam model',
      detail: '2% scam probability (benign scheduling)',
      statusLabel: '✓ Safe',
      statusType: 'pass',
    },
    {
      stepNumber: 6,
      name: 'Gemini AI analyst',
      detail: 'Confirmed everyday personal message',
      statusLabel: '✓ Done',
      statusType: 'pass',
    },
    {
      stepNumber: 7,
      name: 'Final score',
      detail: 'Verdict: SAFE (4 / 100)',
      statusLabel: '4 / 100',
      statusType: 'pass',
    },
  ],
  familyWarning: {
    en: '✅ Verified Safe: The message "Hi, meeting moved to 4pm" shows no phishing links or payment traps.',
    te: '✅ సురక్షితమైనది: "Hi, meeting moved to 4pm" సందేశంలో ఎలాంటి మోసపూరిత లింకులు లేవు.',
    hi: '✅ सुरक्षित संदेश: "Hi, meeting moved to 4pm" में कोई फिशिंग लिंक या धोखाधड़ी के संकेत नहीं हैं।',
  },
  complaintDraft:
    'No complaint required — this message appears safe and contains no phishing links or financial requests.',
  durationSeconds: 1.1,
  language: 'en',
};

export const RECOVERY_SITUATIONS: RecoverySituation[] = [
  {
    id: 'clicked',
    title: 'I clicked the link',
    subtitle: "Opened page, didn't enter details",
    icon: 'ads_click',
    iconBgClass: 'bg-warning-tint text-on-warning-tint',
    stepsHeading: 'Immediate steps if you only clicked the link',
    steps: [
      {
        title: 'Close the browser tab immediately',
        description:
          'Do not enter any mobile number, password, or download any APK file that the site prompts you to install.',
        urgent: true,
      },
      {
        title: 'Check Downloads for unknown APK files',
        description:
          'If an app file like "SBI_KYC.apk" or "Support.apk" downloaded, delete it immediately without opening or installing it.',
      },
      {
        title: 'Run Google Play Protect & clear browser cache',
        description:
          'Clear site data in Chrome settings and block the SMS sender so you do not receive follow-up phishing texts.',
      },
    ],
    draftSubject: 'Subject: Phishing Link Report — Suspicious Fraud URL',
    draftBodyTemplate:
      'I received a suspicious message ({{MESSAGE_SUMMARY}}) containing the link {{LINK}}. I opened the link accidentally on [DATE/TIME] without sharing OTP or PIN. Reporting the domain and sender number [SENDER NUMBER] to block further fraud.',
  },
  {
    id: 'otp',
    title: 'I shared my OTP',
    subtitle: 'Entered PIN, password, or OTP',
    icon: 'pin',
    iconBgClass: 'bg-scam-tint text-on-scam-tint',
    stepsHeading: 'Immediate steps after sharing PIN, password, or OTP',
    steps: [
      {
        title: 'Call your bank & 1930 right away',
        description:
          'Tell your bank helpline to temporarily freeze internet banking, debit/credit cards, and UPI access before funds move.',
        urgent: true,
      },
      {
        title: 'Change your NetBanking & UPI PIN',
        description:
          'Log in via your official bank app (never via SMS links) and reset your login password, transaction password, and UPI PIN.',
      },
      {
        title: 'Watch for SIM swap or call forwarding',
        description:
          'Dial ##21# on your phone to cancel any hidden call forwarding, and check if your mobile signal suddenly drops.',
      },
    ],
    draftSubject: 'Subject: Urgent Account Compromise Alert — Credentials / OTP Shared',
    draftBodyTemplate:
      'I was tricked by a fraudulent message ({{MESSAGE_SUMMARY}}) into entering my credentials/OTP on [DATE/TIME]. Kindly place an immediate debit freeze on my bank account ending [LAST 4 DIGITS] and block the phishing domain {{LINK}}.',
  },
  {
    id: 'paid',
    title: 'I paid money',
    subtitle: 'Sent via UPI, card, or net banking',
    icon: 'currency_rupee',
    iconBgClass: 'bg-light-error text-light-on-error',
    stepsHeading: 'Immediate steps for UPI / Bank payment',
    steps: [
      {
        title: 'Call 1930 immediately',
        description:
          "Report the transaction to the National Cyber Crime Helpline so they can place a lien on the scammer's account.",
        urgent: true,
      },
      {
        title: 'Freeze your bank card & UPI',
        description:
          "Open your SBI YONO / HDFC app or call your bank's toll-free number to temporarily block net banking.",
      },
      {
        title: 'Save screenshots & UTR number',
        description:
          "Keep the 12-digit UPI UTR reference, SMS alert, and scammer's phone number ready.",
      },
    ],
    draftSubject: 'Subject: Urgent Cyber Fraud Report — Unauthorized Payment',
    draftBodyTemplate:
      'I received a fraudulent message ({{MESSAGE_SUMMARY}}) with link {{LINK}}. After interacting, an unauthorized transfer of ₹[AMOUNT] occurred on [DATE/TIME] via UPI/Bank. UTR Ref: [12-DIGIT UTR]. Kindly freeze the beneficiary account immediately.',
  },
];

export const SPOT_THE_SCAM_CHALLENGES: SpotChallenge[] = [
  {
    id: 'hdfc-pan',
    senderCode: 'VM',
    senderName: 'VM-HDFCBK',
    channelTime: 'SMS · Today, 11:42 AM',
    scamType: 'Bank PAN Phishing',
    segments: [
      { id: 't1', text: 'Dear Customer, your', isChip: false },
      {
        id: 'c1',
        text: 'HDFC PAN update is pending',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Fake bank urgency. HDFC never asks for PAN updates via random SMS links.',
      },
      { id: 't2', text: 'and your NetBanking will be', isChip: false },
      {
        id: 'c2',
        text: 'suspended within 2 hours.',
        isChip: true,
        isRedFlag: true,
        explanation: 'Artificial 2-hour countdown is a classic panic tactic.',
      },
      { id: 't3', text: 'Verify immediately at', isChip: false },
      {
        id: 'c3',
        text: 'http://hdfc-pan-verify.in/kyc',
        isChip: true,
        isMono: true,
        isRedFlag: true,
        explanation:
          'Lookalike domain! Official HDFC links always use hdfcbank.com.',
      },
      { id: 't4', text: 'or call', isChip: false },
      {
        id: 'c4',
        text: '+91-98765-43210',
        isChip: true,
        isMono: true,
        isRedFlag: false,
        explanation:
          'While suspicious in context, banks also publish toll-free numbers—always verify the domain and urgency first.',
      },
    ],
  },
  {
    id: 'sbi-kyc',
    senderCode: 'AD',
    senderName: 'AD-SBIKYC',
    channelTime: 'SMS · Today, 09:15 AM',
    scamType: 'SBI KYC Freeze Trap',
    segments: [
      { id: 't1', text: 'SBI Alert:', isChip: false },
      {
        id: 'c1',
        text: 'Your YONO account is blocked',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Fear trigger claiming your account is already blocked to stop you from thinking clearly.',
      },
      { id: 't2', text: 'due to incomplete Aadhaar.', isChip: false },
      {
        id: 'c2',
        text: 'Click bit.ly/sbi-kyc24',
        isChip: true,
        isMono: true,
        isRedFlag: true,
        explanation:
          'Banks never use shortened bit.ly links for sensitive KYC verification.',
      },
      { id: 't3', text: 'and enter', isChip: false },
      {
        id: 'c3',
        text: 'ATM PIN & OTP to reactivate.',
        isChip: true,
        isRedFlag: true,
        explanation:
          'No genuine bank employee or portal ever asks for your ATM PIN or OTP to unlock an account.',
      },
    ],
  },
  {
    id: 'bescom-bill',
    senderCode: 'JD',
    senderName: '+91 91234 88776',
    channelTime: 'WhatsApp · Yesterday',
    scamType: 'Electricity Cutoff Scam',
    segments: [
      { id: 't1', text: 'Dear consumer, your', isChip: false },
      {
        id: 'c1',
        text: 'electricity power will be disconnected tonight at 9:30 PM',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Same-night disconnection threats are a hallmark of utility bill scams.',
      },
      { id: 't2', text: 'because last month bill was not updated.', isChip: false },
      {
        id: 'c2',
        text: 'Call our Electricity Officer on this personal number',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Power boards send automated reminders from verified sender IDs, never personal WhatsApp mobile numbers.',
      },
      { id: 't3', text: 'and install', isChip: false },
      {
        id: 'c3',
        text: 'QuickSupport screen-share app.',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Screen-sharing apps (AnyDesk / QuickSupport) let scammers watch your UPI PIN and steal money.',
      },
    ],
  },
  {
    id: 'yt-job',
    senderCode: 'HR',
    senderName: 'HR-Media Desk',
    channelTime: 'WhatsApp · 2 days ago',
    scamType: 'Part-Time Task Fraud',
    segments: [
      { id: 't1', text: 'Hello! Part-time offer:', isChip: false },
      {
        id: 'c1',
        text: 'Earn ₹3,500 to ₹8,000 daily liking YouTube videos',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Unrealistic pay for simple likes is a bait to lure you into prepaid "VIP task" deposits.',
      },
      { id: 't2', text: 'Work 20 mins from mobile.', isChip: false },
      {
        id: 'c2',
        text: 'First deposit ₹1,000 to unlock VIP tasks',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Legitimate jobs pay you—they never ask you to deposit money first to unlock earnings.',
      },
      { id: 't3', text: 'and contact', isChip: false },
      {
        id: 'c3',
        text: 't.me/bonus_hr_desk',
        isChip: true,
        isMono: true,
        isRedFlag: true,
        explanation:
          'Moving recruitment onto anonymous Telegram channels hides scammer identities.',
      },
    ],
  },
  {
    id: 'customs-arrest',
    senderCode: 'MC',
    senderName: 'Mumbai Customs',
    channelTime: 'Email · 3 days ago',
    scamType: 'Digital Arrest Extortion',
    segments: [
      { id: 't1', text: 'NOTICE:', isChip: false },
      {
        id: 'c1',
        text: 'A parcel with 5 passports & MDMA is linked to your Aadhaar.',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Fabricated narcotics/customs allegations are used to terrify victims into compliance.',
      },
      { id: 't2', text: 'Stay on', isChip: false },
      {
        id: 'c2',
        text: '24-hour Skype video "digital arrest" without telling family',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Indian police and courts NEVER conduct "digital arrest" over Skype or isolate you from family.',
      },
      { id: 't3', text: 'and transfer', isChip: false },
      {
        id: 'c3',
        text: '₹48,000 to RBI verification account.',
        isChip: true,
        isRedFlag: true,
        explanation:
          'Police or RBI never ask citizens to transfer money for "clearance" or "verification".',
      },
    ],
  },
];
