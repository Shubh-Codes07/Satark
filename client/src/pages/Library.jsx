import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { filterScamTypes, getScamTypeIcon } from '../lib/scamLibrary';
import PublicShell from '../components/layout/PublicShell/PublicShell';
import { Card, Input } from '../components/ui';
import styles from './Library.module.css';

/**
 * Public Scam Library page (/library).
 */
export default function Library() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    document.title = 'Scam Library — Satark';
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const items = filterScamTypes(debouncedQuery);

  return (
    <PublicShell>
      <section className={styles.page} aria-labelledby="library-heading">
        <header className={styles.header}>
          <h1 id="library-heading" className={styles.title}>
            Scam Library
          </h1>
          <p className={styles.subtitle}>
            Learn how common digital scams work across India and globally—spot the red flags before
            you click, pay, or share an OTP.
          </p>
        </header>

        <div className={styles.searchWrap}>
          <Input
            id="library-search"
            name="search"
            type="search"
            label="Search scams"
            placeholder="Search by keyword (e.g., KYC, UPI, parcel, arrest, OTP)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <p className={styles.resultsCount} aria-live="polite">
            Showing {items.length} {items.length === 1 ? 'scam pattern' : 'scam patterns'}
          </p>
        </div>

        {items.length === 0 ? (
          <Card className={styles.emptyCard}>
            <h2 className={styles.emptyTitle}>No matching scam patterns found</h2>
            <p className={styles.emptyText}>
              Try another keyword like &ldquo;UPI&rdquo;, &ldquo;KYC&rdquo;, or
              &ldquo;parcel&rdquo;, or clear the search box to browse all patterns.
            </p>
          </Card>
        ) : (
          <div className={styles.grid}>
            {items.map((item) => (
              <Link
                key={item.slug}
                to={`/library/${item.slug}`}
                className={styles.cardLink}
              >
                <Card className={styles.card}>
                  <span className={styles.cardIcon} aria-hidden="true">
                    {getScamTypeIcon(item.slug)}
                  </span>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <p className={styles.cardSummary}>{item.summary}</p>
                  <span className={styles.readMore}>Read guide →</span>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
