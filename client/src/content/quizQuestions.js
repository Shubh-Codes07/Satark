/**
 * Typed content module for the 10-question "Spot the scam" awareness quiz.
 * Mixes 6 common scam scenarios with 4 genuine messages so users learn
 * to recognize both red flags and safe communications.
 *
 * @typedef {Object} QuizQuestion
 * @property {string} id
 * @property {'SMS' | 'Email' | 'Call Script' | 'Link' | 'App Permission'} channel
 * @property {string} scenario
 * @property {boolean} isScam
 * @property {string} explanation
 * @property {string | null} scamTypeSlug
 */

/** @type {QuizQuestion[]} */
export const QUIZ_QUESTIONS = [
  {
    id: 'q-kyc-link',
    channel: 'SMS',
    scenario:
      'Fictional SMS: "Dear customer, your bank KYC is suspended. Your account will be blocked in 2 hours. Update now at http://sbi-kyc-update.example/verify"',
    isScam: true,
    explanation:
      'Urgent account-blocking threats combined with a lookalike link are classic KYC phishing. Always check inside your official bank app instead of clicking SMS links.',
    scamTypeSlug: 'kyc-suspension',
  },
  {
    id: 'q-genuine-txn',
    channel: 'SMS',
    scenario:
      'Fictional SMS: "Your A/c XX4821 is debited for Rs 350.00 on 06-12-26 at Metro Rail. Avl Bal Rs 12,450.00. If not done by you, call the helpline on the back of your card."',
    isScam: false,
    explanation:
      'This is a standard transaction alert: it includes no clickable link, asks for no OTP or PIN, and directs you to the official number on your card.',
    scamTypeSlug: null,
  },
  {
    id: 'q-upi-collect',
    channel: 'Call Script',
    scenario:
      'Fictional call: "I am sending your Rs 1,200 marketplace refund on UPI. Open your UPI app, accept the collect request, and enter your UPI PIN to receive the money."',
    isScam: true,
    explanation:
      'You never enter your UPI PIN or approve a collect request to receive money—doing so authorizes a debit from your account.',
    scamTypeSlug: 'upi-refund-collect',
  },
  {
    id: 'q-genuine-otp',
    channel: 'SMS',
    scenario:
      'Fictional SMS (after you placed an order): "Your delivery verification code for Order #4021 is [OTP]. Share this only with the delivery partner at your doorstep. Never share it over a phone call."',
    isScam: false,
    explanation:
      'When you actively requested a delivery and the message contains no links and explicitly warns against sharing over phone calls, it matches genuine delivery OTP practice.',
    scamTypeSlug: null,
  },
  {
    id: 'q-parcel-customs',
    channel: 'Link',
    scenario:
      'Fictional message & link: "IndiaPost: Your international parcel is held at customs. Pay Rs 49 clearance fee within 3 hours at http://indiapost-fee.example/pay"',
    isScam: true,
    explanation:
      'Unexpected courier alerts demanding a small customs fee via an unofficial lookalike link are a common card-theft scam.',
    scamTypeSlug: 'parcel-customs-fee',
  },
  {
    id: 'q-task-job',
    channel: 'SMS',
    scenario:
      'Fictional WhatsApp: "Part-time WFH! Earn Rs 2,500 daily liking videos. Join our Telegram HR and deposit Rs 1,000 for prepaid tasks to unlock your payout."',
    isScam: true,
    explanation:
      'Legitimate jobs do not recruit via random WhatsApp/Telegram messages or require advance "prepaid task" deposits to withdraw earnings.',
    scamTypeSlug: 'fake-job-task-investment',
  },
  {
    id: 'q-genuine-friend',
    channel: 'SMS',
    scenario:
      'Fictional message: "Hey! Are we still meeting at 6 PM near the metro station? Let me know if you want me to pick up coffee on the way."',
    isScam: false,
    explanation:
      'A normal casual message with no urgency, financial request, credential request, or suspicious link.',
    scamTypeSlug: null,
  },
  {
    id: 'q-digital-arrest',
    channel: 'Call Script',
    scenario:
      'Fictional video call: "This is CBI Cyber Cell. Drugs were found in a parcel linked to your Aadhaar. Stay on this Skype video call under digital arrest and do not tell your family."',
    isScam: true,
    explanation:
      'Indian police and agencies never conduct "digital arrests" over video calls or demand secrecy from your family.',
    scamTypeSlug: 'digital-arrest',
  },
  {
    id: 'q-utility-disconnect',
    channel: 'App Permission',
    scenario:
      'Fictional SMS + request: "Electricity power will be disconnected tonight at 9:30 PM. Call officer at [PHONE] and install QuickSupport screen-share app to update your bill."',
    isScam: true,
    explanation:
      'Threatening same-night power disconnection and asking you to install a remote-access app gives scammers control over your phone and OTPs.',
    scamTypeSlug: 'utility-disconnection',
  },
  {
    id: 'q-genuine-notice',
    channel: 'Email',
    scenario:
      'Fictional email: "Security reminder: We updated our privacy policy. No action is required. If you wish to review your settings, open the official app directly or call the number on the back of your card."',
    isScam: false,
    explanation:
      'There is no pressure, no embedded login link, and it advises using the official app or verified card number directly.',
    scamTypeSlug: null,
  },
];

/**
 * Pure Fisher-Yates shuffle returning a new array without mutating input.
 *
 * @template T
 * @param {T[]} items
 * @param {() => number} [rng=Math.random]
 * @returns {T[]}
 */
export function shuffleQuestions(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

