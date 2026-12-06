/**
 * Clearly fictional example messages for the "Try an example" presets on /check.
 */
export const EXAMPLE_SCENARIOS = [
  {
    id: 'kyc',
    label: 'KYC suspension SMS',
    text: 'Fictional example: Dear customer, your bank KYC update is pending and your account will be blocked within 2 hours. Update immediately at the link below.',
    url: 'http://sbi-kyc-update.example/verify',
  },
  {
    id: 'upi',
    label: 'UPI collect request',
    text: 'Fictional example: Your refund of Rs 1,499 is approved. Accept the UPI collect request and enter your UPI PIN to receive money in your account.',
    url: '',
  },
  {
    id: 'parcel',
    label: 'Parcel customs fee',
    text: 'Fictional example: Courier Alert: Your parcel is held at customs due to incomplete address. Pay customs fee of Rs 45 within 2 hours to avoid return.',
    url: 'http://indiapost-clearance.example/pay',
  },
  {
    id: 'task',
    label: 'Task-based job offer',
    text: 'Fictional example: Work from home part-time job! Earn Rs 3,000 daily by liking videos. Join our Telegram HR and complete a Rs 1,000 prepaid task to withdraw.',
    url: '',
  },
  {
    id: 'genuine',
    label: 'Genuine-looking bank alert',
    text: 'Fictional example: Your A/c XX1234 is debited with Rs 420.00 on 06-12-2026 at Metro Transit. Available balance Rs 14,200.00.',
    url: '',
  },
];

