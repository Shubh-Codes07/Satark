import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SCAM_TYPE_BY_SLUG } from '@shared/scamTypes';
import { getRiskLevelMeta } from '../../lib/riskLevels';
import { Button, Card } from '../../components/ui';
import styles from '../CheckResult.module.css';

/**
 * Renders What to do, What NOT to do, Report it, Warn your family,
 * Check another, Delete with confirmation, and the footer disclaimer.
 *
 * @param {{
 *   check: any,
 *   onDelete: () => Promise<void>,
 *   deleting: boolean
 * }} props
 */
export default function CheckResultActions({ check, onDelete, deleting }) {
  const [copyStatus, setCopyStatus] = useState({ type: '', message: '' });
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const meta = getRiskLevelMeta(check.risk_level || 'medium');
  const scamTypeDef = check.scam_type ? SCAM_TYPE_BY_SLUG.get(check.scam_type) : undefined;
  const whatToDo = Array.isArray(check.what_to_do) ? check.what_to_do : [];
  const whatNotToDo = Array.isArray(check.what_not_to_do) ? check.what_not_to_do : [];

  const handleWarnFamily = async () => {
    const tips = whatToDo.slice(0, 3).map((tip, i) => `${i + 1}. ${tip}`).join('\n');
    const summaryText = [
      `Satark Scam Alert: ${meta.verdict}`,
      `Pattern: ${scamTypeDef ? scamTypeDef.title : 'Suspicious message or link'}`,
      'Tips to stay safe:',
      tips,
      'Always verify via official apps before clicking links or sharing OTPs/PINs.',
    ].join('\n');

    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(summaryText);
      setCopyStatus({
        type: 'success',
        message: 'Safe warning summary copied to clipboard.',
      });
    } catch {
      setCopyStatus({
        type: 'error',
        message: 'Could not copy automatically. Please copy the tips manually.',
      });
    }
  };

  return (
    <>
      <div className={styles.guidanceGrid}>
        <Card className={styles.guidanceCard}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true">✅ </span>What to do now
          </h2>
          <ol className={styles.orderedList}>
            {whatToDo.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </Card>

        <Card className={styles.guidanceCard}>
          <h2 className={styles.sectionTitle}>
            <span aria-hidden="true">🚫 </span>What NOT to do
          </h2>
          <ul className={styles.avoidList}>
            {whatNotToDo.map((item, idx) => (
              <li key={idx}>
                <span aria-hidden="true">✕ </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className={styles.reportCard}>
        <h2 className={styles.sectionTitle}>
          <span aria-hidden="true">📣 </span>Report it
        </h2>
        <p className={styles.sectionText}>
          In India, report cyber fraud at{' '}
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.externalLink}
          >
            cybercrime.gov.in
          </a>{' '}
          or call <strong>1930</strong> immediately if money was lost. Also report the sender
          number or message inside the messaging app and to your bank.
        </p>
        <p className={styles.urgentBankNote}>
          If you already shared an OTP, PIN, or transferred money, contact your bank right away to
          freeze your card or account.
        </p>
      </Card>

      <div className={styles.actionsBar}>
        <div className={styles.actionsLeft}>
          <Button type="button" variant="accent" onClick={handleWarnFamily}>
            Warn your family
          </Button>
          <Link to="/check">
            <Button type="button" variant="outline">
              Check another
            </Button>
          </Link>
        </div>

        <div className={styles.actionsRight}>
          {confirmingDelete ? (
            <div className={styles.confirmGroup}>
              <span className={styles.confirmText}>Delete this check?</span>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={onDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Confirm delete'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete this check
            </Button>
          )}
        </div>
      </div>

      {copyStatus.message && (
        <div
          role="status"
          className={copyStatus.type === 'error' ? styles.copyError : styles.copySuccess}
        >
          {copyStatus.message}
        </div>
      )}

      <footer className={styles.disclaimer}>
        Satark provides guidance to help you spot red flags—not a guarantee. Nothing here replaces
        official verification or reporting to cybercrime authorities.
      </footer>
    </>
  );
}

