import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SCAM_TYPES } from '@shared/scamTypes';
import { useAuth } from '../context/AuthContext';
import { useGuestDemo } from '../hooks/useGuestDemo';
import { apiFetch } from '../lib/api';
import { getScamTypeIcon } from '../lib/scamLibrary';
import ThemeToggle from '../components/ThemeToggle/ThemeToggle';
import HeroShieldScene from '../components/HeroShieldScene/HeroShieldScene';
import { Button, SkipToContent } from '../components/ui';
import styles from './Landing.module.css';

const HEALTH_PINGED_KEY = 'satark:health_pinged';

const PILLARS = [
  {
    icon: '🔍',
    title: 'Detect',
    desc: 'Paste suspicious SMS, WhatsApp messages, emails, or URLs. Our deterministic engine flags urgency, impersonation, UPI traps, and lookalike links.',
    to: '/check',
    linkLabel: 'Open Scam Analyzer →',
  },
  {
    icon: '💡',
    title: 'Explain',
    desc: 'See exactly why content looks risky—quoting masked evidence and explaining the tactic in English, Hindi, or Kannada.',
    to: '/check',
    linkLabel: 'Try an example →',
  },
  {
    icon: '🛡️',
    title: 'Prevent',
    desc: 'Get clear, actionable next steps: what not to click or share, how to verify through official channels, and where to report.',
    to: '/library',
    linkLabel: 'View prevention guides →',
  },
  {
    icon: '🎯',
    title: 'Empower',
    desc: 'Explore the public Scam Library of common scams and test your instincts with a 10-question awareness quiz.',
    to: '/quiz',
    linkLabel: 'Take the quiz →',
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

const PRIVACY_POINTS = [
  'Submitted links are analyzed as text only—Satark never opens, fetches, or visits them.',
  'Sensitive numbers (OTPs, card numbers, Aadhaar/PAN IDs, phones, emails) are masked before AI analysis.',
  'Only a short redacted excerpt and the structured result are saved—never your raw message.',
  'AI can raise a risk level by at most one step for caution, but can NEVER lower the deterministic engine’s risk level.',
];

/**
 * Public Satark landing page with hero illustration, 4 pillars, 3-step overview,
 * privacy guarantees, scam chips, and India reporting footer.
 */
export default function Landing() {
  const { user } = useAuth();
  const { startDemo, isStartingDemo: isSigningIn } = useGuestDemo();

  useEffect(() => {
    document.title = 'Satark — AI Scam Shield: Think before you click';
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

                <Link to="/library" className={styles.secondaryAnchor}>
                  Browse the Scam Library
                </Link>
              </div>
            </div>

            <HeroShieldScene />
          </div>
        </section>

        {/* Detect. Explain. Prevent. Empower. */}
        <section className={styles.sectionContainer} aria-labelledby="what-it-does-heading">
          <div className={styles.sectionHeader}>
            <h2 id="what-it-does-heading" className={styles.sectionTitle}>
              Detect. Explain. Prevent. Empower.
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
                <Link to={item.to} className={styles.pillarLink}>
                  {item.linkLabel}
                </Link>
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
              How it works
            </h2>
            <p className={styles.sectionSubtitle}>
              Three calm steps from suspicious message to clear, verified action.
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

        {/* Your privacy */}
        <section className={styles.sectionContainer} aria-labelledby="privacy-heading">
          <aside className={styles.safetyCard}>
            <h2 id="privacy-heading" className={styles.safetyTitle}>
              <span aria-hidden="true">🔒</span> Your privacy
            </h2>
            <ul className={styles.privacyList}>
              {PRIVACY_POINTS.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </aside>
        </section>

        {/* Scams we cover */}
        <section className={styles.sectionContainer} aria-labelledby="scams-covered-heading">
          <div className={styles.sectionHeader}>
            <h2 id="scams-covered-heading" className={styles.sectionTitle}>
              Scams we cover
            </h2>
            <p className={styles.sectionSubtitle}>
              Explore real-world red flags and prevention steps for common Indian and global scams.
            </p>
          </div>
          <div className={styles.chipsWrap}>
            {SCAM_TYPES.map((type) => (
              <Link key={type.slug} to={`/library/${type.slug}`} className={styles.scamChip}>
                <span aria-hidden="true">{getScamTypeIcon(type.slug)}</span>
                <span>{type.title}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerText}>
            Satark provides educational guidance, not a guarantee. In India, report cyber fraud at{' '}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
            >
              cybercrime.gov.in
            </a>{' '}
            or call <strong>1930</strong>.
          </div>

          <div className={styles.footerLinks}>
            <Link to="/library" className={styles.footerLink}>
              Scam Library
            </Link>
            <Link to="/quiz" className={styles.footerLink}>
              Quiz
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
