/**
 * Curated catalog of 10 common scam types (India + global context).
 * Powers both deterministic fallback explanations and the public Scam Library.
 */

/**
 * @typedef {Object} ScamTypeDef
 * @property {string} slug
 * @property {string} title
 * @property {string} summary
 * @property {string} howItWorks
 * @property {string[]} redFlags
 * @property {string[]} whatToDo
 * @property {string[]} whatNotToDo
 * @property {string} example
 */

/** @type {ScamTypeDef[]} */
export const SCAM_TYPES = [
  {
    slug: 'kyc-suspension',
    title: 'KYC / Account Suspension Scam',
    summary:
      'Fake SMS or WhatsApp alerts claiming your bank account, PAN, or SIM card will be blocked unless you update KYC immediately.',
    howItWorks:
      'Scammers send urgent messages impersonating banks or telecom operators with a lookalike link. The link leads to a fake login page or triggers a call asking for your OTP, PIN, or remote-access app.',
    redFlags: [
      'Threatens account, card, or SIM blocking within hours',
      'Includes a shortened or lookalike URL instead of the bank’s official domain',
      'Asks for PAN, Aadhaar, OTP, or net-banking credentials',
    ],
    whatToDo: [
      'Open your official bank or telecom app directly to check if any KYC notice exists.',
      'Visit your nearest bank branch or call the number printed on the back of your card.',
      'Report suspicious messages on Chakshu (sancharsaathi.gov.in) or 1930.',
    ],
    whatNotToDo: [
      'Do not click links in unsolicited KYC messages.',
      'Do not share OTPs, PINs, or net-banking passwords.',
      'Do not install screen-sharing apps for "KYC verification".',
    ],
    example:
      'Dear customer, your bank KYC is pending and your account will be blocked today. Update immediately at http://sbi-kyc-update.example/verify or call [PHONE].',
  },
  {
    slug: 'upi-refund-collect',
    title: 'UPI Collect / Fake Refund Scam',
    summary:
      'Tricks you into approving a UPI "Collect Request" or scanning a QR code under the false promise of receiving a refund or payment.',
    howItWorks:
      'A caller or buyer claims they are sending you a refund or advance payment, then sends a UPI collect request or QR code and tells you to enter your UPI PIN to "receive" the money.',
    redFlags: [
      'Tells you to enter your UPI PIN to receive money or a refund',
      'Sends a QR code or collect request when you are supposed to be the recipient',
      'Pressures you to act quickly while staying on the phone',
    ],
    whatToDo: [
      'Decline any unexpected UPI collect request immediately.',
      'Verify refunds only inside the merchant’s official app or your bank statement.',
      'If money was debited, call 1930 and file a complaint at cybercrime.gov.in immediately.',
    ],
    whatNotToDo: [
      'Do not enter your UPI PIN to receive money—PINs are only for sending money.',
      'Do not scan a QR code sent by a stranger to "claim" a refund.',
    ],
    example:
      'Your refund of Rs 1,499 is approved. Accept the UPI collect request and enter your UPI PIN to receive the amount in your account.',
  },
  {
    slug: 'otp-customer-care',
    title: 'OTP & Fake Customer Care Fraud',
    summary:
      'Impersonates bank, wallet, or e-commerce support to steal OTPs or gain remote access to your phone.',
    howItWorks:
      'Scammers plant fake helpline numbers in search results or send alerts asking you to call. Once on the call, they ask for your OTP, card CVV, or instruct you to install AnyDesk/TeamViewer.',
    redFlags: [
      'Customer care number found via search ad or unsolicited SMS',
      'Asks you to read out an OTP or install AnyDesk, TeamViewer, or an APK',
      'Promises instant reversal or ticket closure if you share a code',
    ],
    whatToDo: [
      'Use only the official customer care number inside the verified app or on your physical card.',
      'Disconnect the call immediately if anyone asks for an OTP or screen sharing.',
      'Uninstall any unknown remote-access app and change your banking passwords.',
    ],
    whatNotToDo: [
      'Do not share OTPs, CVV, or card expiry dates with any caller.',
      'Do not install remote-access tools or APK files sent over WhatsApp.',
    ],
    example:
      'Support team calling regarding your blocked card. Please install QuickSupport and share the 6-digit OTP [OTP] to reactivate.',
  },
  {
    slug: 'parcel-customs-fee',
    title: 'Fake Parcel / Customs Fee Scam',
    summary:
      'Claims a courier or international parcel is held at customs and demands a small clearance fee.',
    howItWorks:
      'You receive an SMS or email saying your package cannot be delivered due to unpaid customs duty or an incomplete address, linking to a fake payment page that steals card details.',
    redFlags: [
      'Unexpected delivery notice when you did not order anything',
      'Demands a small fee (e.g., Rs 25–Rs 2,000) via an unofficial link',
      'Uses generic greetings and lookalike courier domains',
    ],
    whatToDo: [
      'Check your order status directly inside the shopping app or official courier website.',
      'Ignore and delete messages with suspicious payment links.',
    ],
    whatNotToDo: [
      'Do not enter card details or OTPs on links from unexpected courier texts.',
      'Do not pay customs fees over personal UPI IDs.',
    ],
    example:
      'IndiaPost: Your parcel is held at customs due to incomplete address. Pay Rs 45 clearance fee within 2 hours at http://indiapost-track.example/pay.',
  },
  {
    slug: 'fake-job-task-investment',
    title: 'Fake Job, Task & Investment Scam',
    summary:
      'Lures victims with easy work-from-home "like/review" tasks or guaranteed crypto/trading returns, then demands advance deposits.',
    howItWorks:
      'Scammers pay a tiny initial reward for simple social-media tasks on Telegram/WhatsApp to build trust, then require "prepaid tasks" or VIP trading deposits that can never be withdrawn.',
    redFlags: [
      'Unsolicited job offer via WhatsApp or Telegram promising high daily pay',
      'Requires a registration fee, recharge, or "prepaid task" deposit',
      'Promises guaranteed or risk-free trading/crypto profits',
    ],
    whatToDo: [
      'Verify job openings on the company’s official careers portal.',
      'Check investment advisors against SEBI’s registered intermediary list.',
      'Stop sending money immediately if a platform asks for fees to withdraw earnings.',
    ],
    whatNotToDo: [
      'Do not pay money to earn money or unlock "frozen" task payouts.',
      'Do not trust screenshots of fake profits in Telegram groups.',
    ],
    example:
      'Part-time WFH opportunity! Earn Rs 3,000 daily by liking videos. Join our Telegram manager and complete a Rs 1,000 prepaid task to withdraw.',
  },
  {
    slug: 'lottery-prize',
    title: 'Lottery, Prize & Cashback Scam',
    summary:
      'Announces you won a lucky draw, KBC prize, or bumper cashback and asks for a processing fee or tax deposit.',
    howItWorks:
      'Victims are told they won a large cash prize or car, then asked to pay "GST", "file charges", or buy gift cards before the prize can be released.',
    redFlags: [
      'You won a contest or lottery you never entered',
      'Requests an advance processing fee, tax, or gift card payment',
      'Sends forged certificates or celebrity photos on WhatsApp',
    ],
    whatToDo: [
      'Ignore and block the sender.',
      'Remember that genuine prizes deduct applicable taxes rather than asking for upfront transfers.',
    ],
    whatNotToDo: [
      'Do not send processing fees, gift cards, or bank details to claim a prize.',
    ],
    example:
      'Congratulations! You won Rs 25,00,000 in our lucky draw. Pay Rs 2,500 processing fee today to release your prize.',
  },
  {
    slug: 'digital-arrest',
    title: '"Digital Arrest" & Fake Authority Scam',
    summary:
      'Impersonates police, CBI, NCB, or TRAI on phone/video calls, accusing you of a crime and demanding money to avoid arrest.',
    howItWorks:
      'Callers claim your Aadhaar or phone number is linked to an illegal parcel or money laundering, keep you isolated on a Skype/WhatsApp video call ("digital arrest"), and demand "verification transfers".',
    redFlags: [
      'Claims to be CBI, NCB, ED, TRAI, or Cyber Crime on a video call',
      'Tells you not to tell family or friends ("confidential investigation")',
      'Demands money transfer to an "RBI/court escrow" account to clear your name',
    ],
    whatToDo: [
      'Hang up immediately—Indian police and agencies NEVER conduct "digital arrests" over video calls.',
      'Talk to a trusted family member or visit your local police station to verify.',
      'Report the number at cybercrime.gov.in or call 1930.',
    ],
    whatNotToDo: [
      'Do not stay on the video call or follow isolation instructions.',
      'Do not transfer money to "prove innocence" or clear an alleged warrant.',
    ],
    example:
      'This is Mumbai Crime Branch. An illegal parcel was linked to your ID. Stay on WhatsApp video call for digital arrest verification and do not tell anyone.',
  },
  {
    slug: 'utility-disconnection',
    title: 'Electricity / Utility Disconnection Scam',
    summary:
      'Threatens to cut off your electricity, gas, or water tonight unless you call a fake officer or pay immediately.',
    howItWorks:
      'An SMS or WhatsApp message warns that your previous bill was not updated and power will be disconnected at 9:30 PM, instructing you to call a mobile number where the scammer asks for remote access or UPI payment.',
    redFlags: [
      'Threatens same-night disconnection via a personal mobile number',
      'Asks you to call a 10-digit number instead of using the DISCOM app',
      'Asks you to download an APK or screen-sharing app to "update" the bill',
    ],
    whatToDo: [
      'Check your bill status on your official electricity board app or website.',
      'Pay utility bills only through official portals or trusted UPI billers.',
    ],
    whatNotToDo: [
      'Do not call the mobile number listed in the threat SMS.',
      'Do not install APKs or share OTPs with anyone claiming to be a utility officer.',
    ],
    example:
      'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM because last month bill was not updated. Immediately call officer at [PHONE].',
  },
  {
    slug: 'phishing-login',
    title: 'Phishing Email & Fake Login Page',
    summary:
      'Mimics trusted brands (banks, streaming, email, e-commerce) to steal your username, password, or card details.',
    howItWorks:
      'Emails or texts warn of "unusual sign-in activity" or "payment declined" and link to a lookalike login page (typosquatting, extra hyphens, or suspicious TLDs) designed to harvest credentials.',
    redFlags: [
      'Sender domain or link does not match the brand’s official domain',
      'Urgent claim of unauthorized login or suspended subscription',
      'Login URL uses HTTP, IP addresses, or lookalike spelling',
    ],
    whatToDo: [
      'Navigate to the service by typing its official URL or using its official app.',
      'Enable two-factor authentication (2FA) on email and financial accounts.',
      'If you entered a password on a suspicious page, change it immediately.',
    ],
    whatNotToDo: [
      'Do not log in through links in unexpected security or billing emails.',
    ],
    example:
      'Unusual sign-in detected on your account. Verify your identity within 30 minutes at http://amaz0n-secure-login.xyz/signin.',
  },
  {
    slug: 'romance-sextortion',
    title: 'Romance & Sextortion Pressure Scam',
    summary:
      'Uses fake emotional relationships or blackmail threats over private/fabricated videos to extort money.',
    howItWorks:
      'Scammers build fast online intimacy or record/fabricate compromising video calls, then threaten to send clips to your contacts unless you pay via UPI or gift cards.',
    redFlags: [
      'Requests urgent money for travel, customs, or medical emergencies',
      'Threatens to leak videos/photos to your contacts unless paid immediately',
      'Demands secrecy and repeated payments',
    ],
    whatToDo: [
      'Stop all contact and block the person immediately—paying never stops the demands.',
      'Take screenshots of threats and report to cybercrime.gov.in or local police.',
      'Lock down social media privacy settings so strangers cannot view your contact list.',
    ],
    whatNotToDo: [
      'Do not pay money or gift cards under blackmail pressure.',
      'Do not delete evidence before reporting.',
    ],
    example:
      'I recorded your video call and will send it to your contacts unless you pay Rs 10,000 via gift card within 1 hour. Do not tell anyone.',
  },
];

/** @type {Map<string, ScamTypeDef>} */
export const SCAM_TYPE_BY_SLUG = new Map(SCAM_TYPES.map((t) => [t.slug, t]));

/**
 * Looks up a scam type definition by slug.
 *
 * @param {string} slug
 * @returns {ScamTypeDef | undefined}
 */
export function getScamTypeBySlug(slug) {
  return SCAM_TYPE_BY_SLUG.get(slug);
}

