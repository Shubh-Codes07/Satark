/**
 * Deterministic catalog of text scam signals for Satark.
 * Covers Indian and global scam patterns in English and common Hinglish phrasing.
 */

export const SIGNAL_CATEGORIES = /** @type {const} */ ([
  'urgency',
  'threat',
  'reward',
  'payment_request',
  'credential_request',
  'impersonation',
  'contact_channel',
  'secrecy',
  'too_good_to_be_true',
]);

/**
 * @typedef {Object} ScamSignalDef
 * @property {string} id
 * @property {typeof SIGNAL_CATEGORIES[number]} category
 * @property {number} weight
 * @property {RegExp[]} patterns
 * @property {string} explanation
 * @property {string} safeHint
 * @property {string[]} [scamTypes]
 */

/** @type {ScamSignalDef[]} */
export const SCAM_SIGNALS = [
  {
    id: 'account_blocked_or_suspended',
    category: 'threat',
    weight: 18,
    patterns: [
      /\b(?:account|card|upi|wallet|sim|number)\s+(?:will be|has been|is)\s+(?:blocked|suspended|deactivated|closed|frozen|terminated)\b/i,
      /\b(?:khata|account)\s+(?:band|block|suspend)\s+(?:ho jayega|hoga|kar diya)\b/i,
    ],
    explanation: 'Threatens sudden account, card, or SIM suspension to trigger panic.',
    safeHint: 'Check your account status directly inside your official bank or service app.',
    scamTypes: ['kyc-suspension', 'phishing-login'],
  },
  {
    id: 'kyc_or_pan_pending',
    category: 'impersonation',
    weight: 18,
    patterns: [
      /\b(?:kyc|e-?kyc|re-?kyc|pan\s*card?|aadhaar)\s+(?:update|verification|verify|pending|expired|incomplete|mandatory)\b/i,
      /\b(?:update|complete|verify)\s+(?:your\s+)?(?:kyc|pan|aadhaar)\b/i,
      /\bkyc\s+(?:karein|karo|karwayein|update\s+karein)\b/i,
    ],
    explanation: 'Claims urgent KYC, PAN, or Aadhaar update is required via a message or link.',
    safeHint: 'Banks and telecom providers never ask for KYC updates via random SMS/WhatsApp links.',
    scamTypes: ['kyc-suspension'],
  },
  {
    id: 'share_otp_pin_cvv',
    category: 'credential_request',
    weight: 30,
    patterns: [
      /\b(?:share|send|enter|tell|provide|forward|batao|bhejo|do)\s+(?:your\s+|the\s+)?(?:otp|pin|upi\s*pin|cvv|password|mpin|passcode)\b/i,
      /\b(?:otp|upi\s*pin|cvv|mpin)\s+(?:bhejein|bataiye|share\s+karein|dena)\b/i,
    ],
    explanation: 'Asks you to share or enter an OTP, PIN, CVV, or password.',
    safeHint: 'Never share an OTP, UPI PIN, CVV, or password with anyone, including callers claiming to be support.',
    scamTypes: ['otp-customer-care', 'upi-refund-collect', 'kyc-suspension'],
  },
  {
    id: 'upi_collect_or_pin_to_receive',
    category: 'payment_request',
    weight: 28,
    patterns: [
      /\b(?:enter|type|put)\s+(?:your\s+)?(?:upi\s*)?pin\s+to\s+(?:receive|get|claim|accept)\s+(?:money|amount|cash|refund|payment)\b/i,
      /\b(?:accept|approve)\s+(?:the\s+)?(?:upi\s+)?(?:collect|payment)\s+request\s+to\s+(?:receive|get)\b/i,
      /\b(?:paise|refund)\s+(?:lene|milne|paane)\s+ke\s+liye\s+(?:pin|request)\b/i,
    ],
    explanation: 'Claims you must enter your UPI PIN or approve a collect request to receive money.',
    safeHint: 'You NEVER need to enter a UPI PIN or approve a collect request to receive money—doing so sends money out.',
    scamTypes: ['upi-refund-collect'],
  },
  {
    id: 'parcel_or_customs_fee',
    category: 'payment_request',
    weight: 22,
    patterns: [
      /\b(?:parcel|package|courier|shipment|consignment)\s+(?:is\s+)?(?:held|stuck|detained|seized|pending)\b/i,
      /\b(?:pay|deposit)\s+(?:a\s+)?(?:customs|clearance|delivery|redelivery|processing)\s+(?:fee|charge|duty|tax)\b/i,
      /\bcustoms\s+(?:duty|fee|clearance)\b/i,
    ],
    explanation: 'Claims a parcel is held and demands a customs or redelivery fee.',
    safeHint: 'Verify tracking numbers only on the official courier website; never pay fees via unknown links.',
    scamTypes: ['parcel-customs-fee'],
  },
  {
    id: 'prize_or_lottery_winner',
    category: 'reward',
    weight: 24,
    patterns: [
      /\b(?:congratulations|congrats|you\s+have\s+won|winner\s+of|lucky\s+draw|kbc\s+lottery)\b/i,
      /\b(?:lottery|jackpot|cash\s+prize|bumper\s+prize)\s+(?:winner|won|claimed?)\b/i,
      /\b(?:jeeta\s+hai|inam|lottery\s+lagi)\b/i,
    ],
    explanation: 'Announces an unexpected lottery, lucky draw, or prize win.',
    safeHint: 'Legitimate prizes never require an advance fee, tax deposit, or bank login to claim.',
    scamTypes: ['lottery-prize'],
  },
  {
    id: 'task_or_wfh_advance_deposit',
    category: 'too_good_to_be_true',
    weight: 25,
    patterns: [
      /\b(?:work\s+from\s+home|part[- ]time\s+job|online\s+task|like\s+and\s+subscribe|review\s+tasks?)\b.*\b(?:earn|income|daily|rs\.?|inr|₹)\b/i,
      /\b(?:prepaid\s+task|recharge\s+task|security\s+deposit|registration\s+fee)\b/i,
      /\bghar\s+baithe\s+(?:kamai|paise\s+kamayein)\b/i,
    ],
    explanation: 'Offers easy work-from-home or task-based earnings that often lead to advance-fee traps.',
    safeHint: 'Never pay a registration fee, recharge, or "prepaid task" deposit to unlock job earnings.',
    scamTypes: ['fake-job-task-investment'],
  },
  {
    id: 'guaranteed_returns_investment',
    category: 'too_good_to_be_true',
    weight: 24,
    patterns: [
      /\b(?:guaranteed|assured|risk[- ]free|100%|double\s+your\s+money)\s+(?:returns?|profit|income)\b/i,
      /\b(?:vip\s+trading|crypto\s+signals?|stock\s+tips|telegram\s+trading)\b/i,
      /\b(?:paise\s+double|pakka\s+munafa)\b/i,
    ],
    explanation: 'Promises guaranteed, risk-free, or unusually high investment/trading returns.',
    safeHint: 'No legitimate SEBI-registered investment can guarantee fixed high returns or double money quickly.',
    scamTypes: ['fake-job-task-investment'],
  },
  {
    id: 'digital_arrest_authority_threat',
    category: 'impersonation',
    weight: 30,
    patterns: [
      /\b(?:digital\s+arrest|cyber\s+crime|cbi|ncb|ed|enforcement\s+directorate|crime\s+branch|trai|mumbai\s+police|delhi\s+police)\b/i,
      /\b(?:arrest\s+warrant|money\s+laundering|illegal\s+parcel|drugs\s+found)\b/i,
      /\b(?:stay\s+on\s+video\s+call|skype\s+verification|whatsapp\s+video\s+statement)\b/i,
    ],
    explanation: 'Impersonates police, CBI, NCB, or TRAI and threatens "digital arrest" or legal action.',
    safeHint: 'Indian law enforcement NEVER conducts "digital arrests" or demands money over WhatsApp/Skype video calls.',
    scamTypes: ['digital-arrest'],
  },
  {
    id: 'electricity_bill_disconnection',
    category: 'threat',
    weight: 24,
    patterns: [
      /\b(?:electricity|power|light|meter|bijli)\s+(?:bill|connection)\b.*\b(?:disconnect(?:ed|ion)?|cut\s+off|tonight|today)\b/i,
      /\bbijli\s+(?:ka\s+)?(?:connection|meter)\s+(?:kat|band)\b/i,
    ],
    explanation: 'Threatens immediate electricity disconnection tonight unless you call or pay.',
    safeHint: 'Check your electricity bill only on your official DISCOM app or consumer portal.',
    scamTypes: ['utility-disconnection'],
  },
  {
    id: 'install_remote_access_or_apk',
    category: 'credential_request',
    weight: 30,
    patterns: [
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*share)\b/i,
      /\b(?:download|install)\s+(?:this\s+|the\s+)?(?:apk|\.apk|support\s+app)\b/i,
    ],
    explanation: 'Asks you to install a remote-access app (like AnyDesk/TeamViewer) or an APK file.',
    safeHint: 'Never install screen-sharing apps or APKs sent over chat—attackers use them to see OTPs and drain accounts.',
    scamTypes: ['otp-customer-care', 'utility-disconnection'],
  },
  {
    id: 'secrecy_isolation_demand',
    category: 'secrecy',
    weight: 20,
    patterns: [
      /\b(?:do\s+not|don't|never)\s+(?:tell|inform|discuss\s+with|share\s+with)\s+(?:anyone|family|friends|bank)\b/i,
      /\b(?:keep\s+(?:this|it)\s+(?:secret|confidential)|kisi\s+ko\s+mat\s+batana)\b/i,
    ],
    explanation: 'Pressures you to keep the conversation secret from family, friends, or your bank.',
    safeHint: 'Secrecy is a classic manipulation tactic—always pause and consult someone you trust.',
    scamTypes: ['digital-arrest', 'romance-sextortion'],
  },
  {
    id: 'time_pressure_minutes_hours',
    category: 'urgency',
    weight: 16,
    patterns: [
      /\b(?:within|in\s+the\s+next)\s+\d+\s*(?:mins?|minutes?|hrs?|hours?)\b/i,
      /\b(?:act\s+now|immediately|urgent|last\s+chance|final\s+warning|expires?\s+today|abhi\s+karein|turant)\b/i,
    ],
    explanation: 'Creates artificial countdown pressure to rush you into acting without thinking.',
    safeHint: 'Legitimate institutions give reasonable notice and do not force instant payment under threat.',
    scamTypes: ['kyc-suspension', 'utility-disconnection', 'digital-arrest'],
  },
  {
    id: 'call_unverified_number_now',
    category: 'contact_channel',
    weight: 15,
    patterns: [
      /\b(?:call|contact|whatsapp)\s+(?:us\s+|immediately\s+|now\s+|our\s+officer\s+)?(?:on|at)\s+(?:\+?\d|this\s+number|helpline)\b/i,
      /\b(?:customer\s+care|helpline)\s+(?:number|no\.?)\s*[:\-]?\s*(?:\+?\d|\[PHONE\])/i,
    ],
    explanation: 'Directs you to call or WhatsApp an unverified phone number included in the message.',
    safeHint: 'Look up customer care numbers only on the back of your card or on the official app/website.',
    scamTypes: ['otp-customer-care', 'utility-disconnection'],
  },
  {
    id: 'click_link_avoid_penalty',
    category: 'urgency',
    weight: 16,
    patterns: [
      /\b(?:click|tap|open|visit)\s+(?:the\s+|this\s+)?(?:link|url)\s+(?:to\s+)?(?:avoid|prevent|update|verify|claim|unblock)\b/i,
      /\b(?:link\s+par\s+click\s+karein|niche\s+diye\s+link)\b/i,
    ],
    explanation: 'Urges you to click an embedded link to avoid a penalty or unblock an account.',
    safeHint: 'Avoid clicking links in unsolicited messages; type the official website address yourself.',
    scamTypes: ['kyc-suspension', 'phishing-login'],
  },
  {
    id: 'refund_pending_lure',
    category: 'reward',
    weight: 18,
    patterns: [
      /\b(?:refund|cashback|tax\s+refund|excess\s+amount)\s+(?:is\s+)?(?:pending|approved|ready|credited)\b/i,
      /\b(?:claim\s+your\s+refund|click\s+to\s+receive\s+refund)\b/i,
    ],
    explanation: 'Uses a pending refund or cashback lure to get you to click a link or approve a payment.',
    safeHint: 'Real refunds are credited automatically to the original payment method without links or PINs.',
    scamTypes: ['upi-refund-collect', 'phishing-login'],
  },
  {
    id: 'gift_cards_payment',
    category: 'payment_request',
    weight: 24,
    patterns: [
      /\b(?:gift\s*card|google\s+play\s+card|itunes\s+card|amazon\s+voucher)\b/i,
      /\b(?:pay\s+(?:via|using|with)\s+gift\s*cards?)\b/i,
    ],
    explanation: 'Requests payment via gift cards or vouchers, which are untraceable and non-refundable.',
    safeHint: 'No government agency, bank, or legitimate business ever accepts gift cards as payment.',
    scamTypes: ['lottery-prize', 'romance-sextortion'],
  },
  {
    id: 'unusual_payment_channel',
    category: 'payment_request',
    weight: 18,
    patterns: [
      /\b(?:transfer\s+to\s+(?:personal|rbi|court|escrow)\s+account|send\s+(?:usdt|bitcoin|crypto)\s+to)\b/i,
      /\b(?:pay\s+via\s+qr\s+code|scan\s+(?:this\s+)?qr\s+to\s+receive)\b/i,
    ],
    explanation: 'Asks to scan a QR code to receive money or transfer funds to a personal/crypto account.',
    safeHint: 'Scanning a QR code only sends money out; legitimate agencies never ask for crypto or personal transfers.',
    scamTypes: ['upi-refund-collect', 'digital-arrest'],
  },
  {
    id: 'processing_or_advance_fee',
    category: 'payment_request',
    weight: 22,
    patterns: [
      /\b(?:processing|clearance|verification|file|tax)\s+(?:fee|charge)\s+(?:of\s+)?(?:rs\.?|inr|₹|\$)?\s*\d+/i,
      /\b(?:pay\s+small\s+fee|token\s+amount)\b/i,
    ],
    explanation: 'Demands a small "processing", "verification", or "tax" fee before releasing funds or goods.',
    safeHint: 'Advance fees to unlock a larger payout or prize are a hallmark of fraud.',
    scamTypes: ['lottery-prize', 'parcel-customs-fee', 'fake-job-task-investment'],
  },
  {
    id: 'sextortion_or_blackmail_threat',
    category: 'threat',
    weight: 28,
    patterns: [
      /\b(?:recorded\s+your\s+(?:video|screen)|intimate\s+(?:video|photos?)|send\s+to\s+your\s+contacts|upload\s+on\s+youtube)\b/i,
      /\b(?:pay\s+or\s+i\s+will\s+(?:leak|share|post)|viral\s+kar\s+dunga)\b/i,
    ],
    explanation: 'Threatens to leak private or fabricated videos/photos to your contacts unless you pay.',
    safeHint: 'Do not pay—payment leads to more demands. Block, preserve evidence, and report to cybercrime.gov.in.',
    scamTypes: ['romance-sextortion'],
  },
  {
    id: 'romance_or_emergency_money_plea',
    category: 'payment_request',
    weight: 18,
    patterns: [
      /\b(?:stuck\s+at\s+(?:airport|customs)|hospital\s+emergency|send\s+money\s+urgently\s+my\s+love)\b/i,
    ],
    explanation: 'Uses emotional closeness or a sudden travel/medical emergency to request urgent money.',
    safeHint: 'Never send money or gift cards to someone you have only met online.',
    scamTypes: ['romance-sextortion'],
  },
  {
    id: 'fake_login_verify_account',
    category: 'credential_request',
    weight: 18,
    patterns: [
      /\b(?:unusual\s+(?:login|sign[- ]in|activity)|verify\s+your\s+(?:identity|account)|reset\s+your\s+password\s+immediately)\b/i,
      /\b(?:confirm\s+your\s+billing|payment\s+declined.*update)\b/i,
    ],
    explanation: 'Claims unusual login or billing failure to lure you into entering credentials on a fake page.',
    safeHint: 'Open the service directly in a new tab or official app instead of following email/SMS login links.',
    scamTypes: ['phishing-login'],
  },
  {
    id: 'bank_or_gov_impersonation_cue',
    category: 'impersonation',
    weight: 14,
    patterns: [
      /\b(?:rbi|reserve\s+bank|income\s+tax\s+department|epfo|sbi|hdfc|icici|uidai)\s+(?:notice|alert|refund|officer|department)\b/i,
    ],
    explanation: 'Uses the name of a major bank or government agency to create false authority.',
    safeHint: 'Verify any official notice directly on the agency’s .gov.in website or official banking app.',
    scamTypes: ['kyc-suspension', 'digital-arrest'],
  },
  {
    id: 'telegram_or_whatsapp_redirect',
    category: 'contact_channel',
    weight: 14,
    patterns: [
      /\b(?:join\s+(?:our\s+)?telegram|message\s+(?:on\s+)?(?:telegram|whatsapp)\s+(?:hr|manager|mentor|admin))\b/i,
    ],
    explanation: 'Moves the conversation onto Telegram or WhatsApp where scammers operate anonymously.',
    safeHint: 'Legitimate employers and banks do not conduct onboarding or support via random Telegram channels.',
    scamTypes: ['fake-job-task-investment'],
  },
  {
    id: 'generic_bank_txn_alert_note',
    category: 'impersonation',
    weight: 4,
    patterns: [
      /\b(?:debited|credited)\s+(?:with|by|for)\s+(?:rs\.?|inr|₹)\s*[\d,]+/i,
    ],
    explanation: 'Mentions a bank debit or credit amount.',
    safeHint: 'If you recognize the transaction and there is no link or urgent request, verify inside your bank app.',
  },
];

