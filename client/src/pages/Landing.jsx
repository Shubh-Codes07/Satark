import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useGuestDemo } from '../hooks/useGuestDemo';
import { apiFetch } from '../lib/api';
import { RISK_LEVELS } from '../lib/riskLevels';
import ThemeToggle from '../components/ThemeToggle/ThemeToggle';
import { Button, SkipToContent } from '../components/ui';
import styles from './Landing.module.css';

const HEALTH_PINGED_KEY = 'satark:health_pinged';

const PILLARS = [
  {
    icon: '🔍',
    title: 'Detect',
    desc: 'Paste suspicious SMS, WhatsApp messages, emails, or URLs. Our deterministic engine flags urgency, impersonation, UPI traps, and lookalike links.',
  },
  {
    icon: '💡',
    title: 'Explain',
    desc: 'See exactly why content looks risky—quoting the suspicious phrases and explaining the social-engineering tactic in plain English, Hindi, or Kannada.',
  },
  {
    icon: '🛡️',
    title: 'Prevent',
    desc: 'Get clear, actionable next steps: what not to click or share, how to verify through official channels, and where to report.',
  },
  {
    icon: '📚',
    title: 'Empower',
    desc: 'Explore the public Scam Library of common Indian and global scams and test your instincts with a quick awareness quiz.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'Paste the message, email, or link',
    desc: 'Drop in any suspicious text, offer, or URL. Sensitive values like OTPs, phone numbers, and card digits are redacted before analysis or storage.',
  },
  {
    step: '2',
    title: 'Deterministic signals + AI explanation',
    desc: 'Our rule engine scores red-flag signals first—and AI explains the evidence in your chosen language without ever lowering the engine’s risk level.',
  },
  {
    step: '3',
    title: 'Follow safe, actionable next steps',
    desc: 'Review the risk level, quoted clues, verification steps, and official reporting channels so you can act with confidence.',
  },
];

const RISK_PREVIEW = [
  RISK_LEVELS.low,
  RISK_LEVELS.medium,
  RISK_LEVELS.high,
  RISK_LEVELS.critical,
];

/**
 * Public Satark landing page with demo sign-in, 4 pillars, 3-step overview, and safety note.
 */
export default function Landing() {
  const { user } = useAuth();
  const { startDemo, isStartingDemo: isSigningIn } = useGuestDemo();

  useEffect(() => {
    try {
      if (sessionStorage.getItem(HEALTH_PINGED_KEY)) return;
      sessionStorage.setItem(HEALTH_PINGED_KEY, '1');
    } catch {
      // Proceed if sessionStorage is unavailable
    }
    apiFetch('/health').catch(() => {});
  }, []);

  const handleTryDemo = () => startDemo();

  return (
    <div className={styles.pageWrapper}>
      <SkipToContent targetId="main-content" />

      <header className={styles.header} id="top">
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <span className={styles.brandIcon} aria-hidden="true">
              🛡️
            </span>
            <span>Satark</span>
          </Link>

          <nav className={styles.headerNav} aria-label="Public resources">
            <Link to="/library" className={styles.headerSignInLink}>
              Scam Library
            </Link>
            <Link to="/quiz" className={styles.headerSignInLink}>
              Quiz
            </Link>
          </nav>

          <div className={styles.headerActions}>
            <ThemeToggle />
            {user ? (
              <Link to="/check">
                <Button variant="primary" size="sm">
                  Open analyzer →
                </Button>
              </Link>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTryDemo}
                  disabled={isSigningIn}
                >
                  {isSigningIn ? 'Loading demo...' : 'Try the demo'}
                </Button>
                <Link to="/login" className={styles.headerSignInLink}>
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className={styles.main}>
        {/* Hero */}
        <section className={`${styles.sectionContainer} ${styles.hero}`} aria-labelledby="hero-heading">
          <div className={styles.heroGrid}>
            <div className={styles.heroContent}>
              <div className={styles.taglineBadge}>
                <span aria-hidden="true">🛡️</span>
                <span>AI Scam Shield · English, हिन्दी, ಕನ್ನಡ</span>
              </div>

              <h1 id="hero-heading" className={styles.heroHeadline}>
                Think before you click.
              </h1>

              <p className={styles.heroSubline}>
                Phishing links, fake KYC alerts, UPI collect traps, and &ldquo;digital arrest&rdquo;
                calls rely on panic. Satark inspects suspicious messages, emails, and URLs,
                explains why they look risky, and gives you clear, safer next steps.
              </p>

              <div className={styles.heroCtas}>
                {user ? (
                  <Link to="/check">
                    <Button variant="accent" size="lg">
                      Check a message →
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="accent"
                    size="lg"
                    onClick={handleTryDemo}
                    disabled={isSigningIn}
                  >
                    {isSigningIn ? 'Starting demo...' : 'Try the demo'}
                  </Button>
                )}

                <a href="#how-it-works" className={styles.secondaryAnchor}>
                  See how it works
                </a>
              </div>
            </div>

            <aside className={styles.heroVisualCard} aria-label="Risk level scale overview">
              <p className={styles.heroVisualTitle}>Clear 4-level risk guidance</p>
              <ul className={styles.riskScaleList}>
                {RISK_PREVIEW.map((item) => (
                  <li
                    key={item.key}
                    className={styles.riskScaleItem}
                    style={{
                      color: `var(${item.fgVar})`,
                      backgroundColor: `var(${item.bgVar})`,
                      borderColor: `var(${item.borderVar})`,
                    }}
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    <span className={styles.riskScaleLabel}>{item.label}</span>
                  </li>
                ))}
              </ul>
              <p className={styles.heroVisualCaption}>
                Every assessment pairs a deterministic signal score with plain-language evidence.
              </p>
            </aside>
          </div>
        </section>

        {/* What Satark does */}
        <section className={styles.sectionContainer} aria-labelledby="what-it-does-heading">
          <div className={styles.sectionHeader}>
            <h2 id="what-it-does-heading" className={styles.sectionTitle}>
              Detect, Explain, Prevent, Empower
            </h2>
            <p className={styles.sectionSubtitle}>
              Built for everyday digital safety across India and beyond—from UPI and KYC alerts to
              classic phishing emails.
            </p>
          </div>

          <div className={styles.featuresGrid}>
            {PILLARS.map((item) => (
              <article key={item.title} className={styles.featureCard}>
                <span className={styles.featureIcon} aria-hidden="true">
                  {item.icon}
                </span>
                <h3 className={styles.featureTitle}>{item.title}</h3>
                <p className={styles.featureDesc}>{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works in 3 steps */}
        <section
          id="how-it-works"
          className={styles.sectionContainer}
          aria-labelledby="how-it-works-heading"
        >
          <div className={styles.sectionHeader}>
            <h2 id="how-it-works-heading" className={styles.sectionTitle}>
              How Satark works in 3 steps
            </h2>
            <p className={styles.sectionSubtitle}>
              Privacy-first analysis that never visits submitted links and redacts sensitive details
              before AI processing.
            </p>
          </div>

          <div className={styles.howItWorksGrid}>
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className={styles.stepCard}>
                <div className={styles.stepBadge} aria-hidden="true">
                  {item.step}
                </div>
                <h3 className={styles.stepTitle}>{item.title}</h3>
                <p className={styles.stepDesc}>{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety & Privacy Note */}
        <section className={styles.sectionContainer} aria-labelledby="safety-note-heading">
          <aside className={styles.safetyCard}>
            <h2 id="safety-note-heading" className={styles.safetyTitle}>
              <span aria-hidden="true">🔒</span> Safety &amp; Privacy Note
            </h2>
            <p className={styles.safetyText}>
              Satark provides guidance to help you spot red flags—it is not a guarantee and does not
              replace reporting cybercrime to authorities. Never click suspicious links, call
              unverified numbers, or share OTPs/PINs. Satark never fetches or visits submitted URLs
              on the server, and automatically redacts OTPs, card digits, Aadhaar-like numbers,
              phone numbers, and email addresses before AI analysis or storage.
            </p>
          </aside>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerText}>
            Satark — AI Scam Shield · Google PromptWars × Sphoorthy Hackathon
          </div>

          <div className={styles.footerLinks}>
            <Link to="/library" className={styles.footerLink}>
              Scam Library
            </Link>
            <Link to="/quiz" className={styles.footerLink}>
              Awareness Quiz
            </Link>
            <Link to="/login" className={styles.footerLink}>
              Sign in
            </Link>
            <a href="#top" className={styles.footerLink}>
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
