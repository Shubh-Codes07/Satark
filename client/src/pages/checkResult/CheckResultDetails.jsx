import { Link } from 'react-router-dom';
import { SCAM_SIGNALS } from '@shared/scamSignals';
import { SCAM_TYPE_BY_SLUG } from '@shared/scamTypes';
import { getRiskLevelMeta } from '../../lib/riskLevels';
import RiskBadge from '../../components/RiskBadge/RiskBadge';
import { Card } from '../../components/ui';
import styles from '../CheckResult.module.css';

const SIGNAL_MAP = new Map(SCAM_SIGNALS.map((s) => [s.id, s]));

/**
 * Renders the risk banner, 0-100 score meter, summary, signal cards,
 * plain-text URL findings, and scam type link.
 *
 * @param {{ check: any }} props
 */
export default function CheckResultDetails({ check }) {
  const level = check.risk_level || 'medium';
  const score = typeof check.risk_score === 'number' ? check.risk_score : 0;
  const meta = getRiskLevelMeta(level);
  const scamTypeDef = check.scam_type ? SCAM_TYPE_BY_SLUG.get(check.scam_type) : undefined;
  const explanationMap = new Map(
    (check.explanations || []).map((e) => [e.signal_id, e.why_risky]),
  );

  const signals = Array.isArray(check.signals) ? check.signals : [];
  const urlEntries = Array.isArray(check.url_findings) ? check.url_findings : [];
  const hasUrlFindings = urlEntries.some((u) => Array.isArray(u.findings) && u.findings.length > 0);

  return (
    <>
      <Card className={`${styles.riskBanner} ${styles[`riskBanner--${meta.key}`]}`}>
        <div className={styles.riskBannerTop}>
          <RiskBadge level={level} showVerdict size="lg" />
          <span className={styles.sourceBadge}>
            {check.source === 'gemini' ? 'AI-assisted analysis' : 'Standard guidance'}
          </span>
        </div>

        <div className={styles.meterWrap}>
          <div className={styles.meterHeader}>
            <span id="risk-score-label" className={styles.meterLabel}>
              Risk score {score} out of 100
            </span>
          </div>
          <div
            role="meter"
            aria-labelledby="risk-score-label"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={score}
            className={styles.meterTrack}
          >
            <div
              className={`${styles.meterFill} ${styles[`meterFill--${meta.key}`]}`}
              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            />
          </div>
        </div>

        <p className={styles.summary}>{check.summary}</p>

        {level === 'low' && (
          <p className={styles.notGuaranteeNote}>
            This is not a guarantee that it is safe. Always verify unexpected requests through
            official channels.
          </p>
        )}

        {check.language_note && (
          <p className={styles.languageNote} role="note">
            {check.language_note}
          </p>
        )}
      </Card>

      {scamTypeDef && (
        <Card className={styles.scamTypeCard}>
          <h2 className={styles.sectionTitle}>Likely pattern: {scamTypeDef.title}</h2>
          <p className={styles.sectionText}>{scamTypeDef.summary}</p>
          <Link to={`/library/${scamTypeDef.slug}`} className={styles.libraryLink}>
            Learn how {scamTypeDef.title} works →
          </Link>
        </Card>
      )}

      {signals.length > 0 && (
        <section aria-labelledby="why-risky-heading" className={styles.sectionBlock}>
          <h2 id="why-risky-heading" className={styles.sectionTitle}>
            Why this looks risky
          </h2>
          <div className={styles.signalsGrid}>
            {signals.map((sig) => {
              const def = SIGNAL_MAP.get(sig.id);
              const whyRisky =
                explanationMap.get(sig.id) || def?.explanation || 'Suspicious pattern detected.';
              return (
                <Card key={sig.id} className={styles.signalCard}>
                  <div className={styles.signalCategory}>
                    {String(sig.category || 'signal').replace(/_/g, ' ')}
                  </div>
                  {sig.evidence && (
                    <blockquote className={styles.evidenceQuote}>{sig.evidence}</blockquote>
                  )}
                  <p className={styles.signalReason}>{whyRisky}</p>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {hasUrlFindings && (
        <section aria-labelledby="about-link-heading" className={styles.sectionBlock}>
          <h2 id="about-link-heading" className={styles.sectionTitle}>
            About the link
          </h2>
          <Card className={styles.urlCard}>
            <p className={styles.urlSafetyNote}>
              Safety note: This link was analyzed as text only and was NOT opened or visited.
            </p>
            {urlEntries.map((entry, idx) => (
              <div key={`${entry.url}-${idx}`} className={styles.urlEntry}>
                <div className={styles.urlPlainText}>{entry.url}</div>
                <ul className={styles.urlFindingsList}>
                  {(entry.findings || []).map((f) => (
                    <li key={f.id}>
                      <strong>{f.title}</strong>
                      {f.evidence ? ` (${f.evidence})` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Card>
        </section>
      )}
    </>
  );
}

