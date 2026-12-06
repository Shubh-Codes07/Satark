import { useEffect, useState } from 'react';
import styles from './HeroShieldScene.module.css';

const THREAT_CARDS = [
  { id: 'phishing', label: 'Phishing email', status: 'Blocked' },
  { id: 'link', label: 'Fake link', status: 'Blocked' },
  { id: 'offer', label: 'Fraud offer', status: 'Blocked' },
  { id: 'sms', label: 'Urgent SMS', status: 'Blocked' },
];

/**
 * Pure CSS + inline SVG hero illustration showing a central shield with pulsing
 * ring and floating threat cards being blocked. Respects prefers-reduced-motion
 * and pauses cycling when the browser tab is hidden. Never uses aria-live.
 */
export default function HeroShieldScene() {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHidden, setIsHidden] = useState(
    () => typeof document !== 'undefined' && Boolean(document.hidden),
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVisibility = () => setIsHidden(Boolean(document.hidden));
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (reducedMotion || isHidden) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % THREAT_CARDS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [reducedMotion, isHidden]);

  return (
    <div
      className={styles.scene}
      role="region"
      aria-label="Illustration: Satark shield blocking phishing and scam messages"
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-paused={isHidden ? 'true' : 'false'}
    >
      <div className={styles.shieldStage} aria-hidden="true">
        <div className={styles.pulseRing} />
        <div className={styles.shieldCore}>
          <svg
            viewBox="0 0 64 64"
            className={styles.shieldSvg}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 6 10 15v15c0 13.8 9.2 25.2 22 28 12.8-2.8 22-14.2 22-28V15L32 6Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="m23 32 6 6 13-13"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <ul className={styles.cardsGrid} aria-hidden="true">
        {THREAT_CARDS.map((card, idx) => {
          const isActive = reducedMotion || idx === activeIndex;
          return (
            <li
              key={card.id}
              className={`${styles.threatCard} ${isActive ? styles['threatCard--active'] : ''}`}
            >
              <span className={styles.threatLabel}>{card.label}</span>
              <span className={styles.blockedBadge}>
                <span aria-hidden="true">✓</span> {card.status}
              </span>
            </li>
          );
        })}
      </ul>

      <p className={styles.caption}>Illustration: Scam patterns detected &amp; blocked</p>
    </div>
  );
}

