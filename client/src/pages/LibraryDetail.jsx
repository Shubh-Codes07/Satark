import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getScamLibraryNeighbors, getScamTypeIcon } from '../lib/scamLibrary';
import PublicShell from '../components/layout/PublicShell/PublicShell';
import { Button, Card } from '../components/ui';
import styles from './LibraryDetail.module.css';

/**
 * Public Scam Library detail page (/library/:slug).
 */
export default function LibraryDetail() {
  const { slug } = useParams();
  const { item, prev, next } = getScamLibraryNeighbors(slug || '');

  useEffect(() => {
    document.title = item ? `${item.title} — Satark Scam Library` : 'Pattern Not Found — Satark';
  }, [item]);

  if (!item) {
    return (
      <PublicShell>
        <section className={styles.page} aria-labelledby="library-not-found-heading">
          <h1 id="library-not-found-heading" className={styles.title}>
            Scam pattern not found
          </h1>
          <Card className={styles.notFoundCard}>
            <p className={styles.bodyText}>
              We couldn&apos;t find a Scam Library entry for &ldquo;{slug}&rdquo;.
            </p>
            <Link to="/library">
              <Button variant="primary">← Back to Scam Library</Button>
            </Link>
          </Card>
        </section>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <article className={styles.page} aria-labelledby="library-detail-heading">
        <div className={styles.breadcrumb}>
          <Link to="/library" className={styles.backLink}>
            ← Back to Scam Library
          </Link>
        </div>

        <header className={styles.header}>
          <span className={styles.heroIcon} aria-hidden="true">
            {getScamTypeIcon(item.slug)}
          </span>
          <div>
            <h1 id="library-detail-heading" className={styles.title}>
              {item.title}
            </h1>
            <p className={styles.summary}>{item.summary}</p>
          </div>
        </header>

        <Card className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>How it works</h2>
          <p className={styles.bodyText}>{item.howItWorks}</p>
        </Card>

        <Card className={styles.sectionCard}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true">🚩 </span>Typical red flags
          </h2>
          <ul className={styles.bulletList}>
            {item.redFlags.map((flag, i) => (
              <li key={i}>{flag}</li>
            ))}
          </ul>
        </Card>

        <div className={styles.guidanceGrid}>
          <Card className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>
              <span aria-hidden="true">✅ </span>What to do
            </h2>
            <ul className={styles.iconList}>
              {item.whatToDo.map((step, i) => (
                <li key={i}>
                  <span aria-hidden="true">✓</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>
              <span aria-hidden="true">🚫 </span>What not to do
            </h2>
            <ul className={styles.iconList}>
              {item.whatNotToDo.map((avoid, i) => (
                <li key={i}>
                  <span aria-hidden="true">✕</span>
                  <span>{avoid}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className={styles.exampleCard}>
          <h2 className={styles.sectionTitle}>Example (fictional)</h2>
          <blockquote className={styles.exampleQuote}>{item.example}</blockquote>
          <div className={styles.ctaWrap}>
            <Link to="/check">
              <Button variant="primary">Check a message like this</Button>
            </Link>
          </div>
        </Card>

        <nav className={styles.prevNextNav} aria-label="Other scam patterns">
          <div>
            {prev && (
              <Link to={`/library/${prev.slug}`} className={styles.navLink}>
                ← Previous: {prev.title}
              </Link>
            )}
          </div>
          <div>
            {next && (
              <Link to={`/library/${next.slug}`} className={styles.navLink}>
                Next: {next.title} →
              </Link>
            )}
          </div>
        </nav>
      </article>
    </PublicShell>
  );
}
