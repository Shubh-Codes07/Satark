import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { getRiskLevelMeta } from '../lib/riskLevels';
import { Button, Card, Skeleton } from '../components/ui';
import CheckResultDetails from './checkResult/CheckResultDetails';
import CheckResultActions from './checkResult/CheckResultActions';
import styles from './CheckResult.module.css';

/**
 * Protected Check Result page (/check/:id).
 * Uses router state when navigated from /check, or fetches by ID on refresh/direct visit.
 */
export default function CheckResult() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const headingRef = useRef(null);

  const initialCheck = location.state?.check?.id === id ? location.state.check : null;
  const [check, setCheck] = useState(initialCheck);
  const [loading, setLoading] = useState(!initialCheck);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (initialCheck) {
      return undefined;
    }

    let cancelled = false;
    apiFetch(`/checks/${id}`)
      .then((res) => {
        if (!cancelled) {
          setCheck(res?.data || null);
          setNotFound(false);
          setError('');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404 || err.status === 400) {
          setNotFound(true);
        } else {
          setError('Unable to load this assessment right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, initialCheck]);

  useEffect(() => {
    if (!loading && check && headingRef.current) {
      headingRef.current.focus();
    }
  }, [loading, check]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/checks/${id}`, { method: 'DELETE' });
      navigate('/history', { replace: true });
    } catch {
      setError('Could not delete this check. Please try again.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <section className={styles.page} aria-busy="true" aria-label="Loading assessment result">
        <Skeleton variant="title" />
        <Skeleton variant="card" height="160px" />
        <Skeleton variant="card" height="140px" />
      </section>
    );
  }

  if (notFound) {
    return (
      <section className={styles.page} aria-labelledby="not-found-heading">
        <h1 id="not-found-heading" className={styles.title}>
          Check not found
        </h1>
        <Card>
          <p className={styles.sectionText}>
            This check does not exist or belongs to another account.
          </p>
          <div className={styles.actionsLeft}>
            <Link to="/check">
              <Button variant="primary">Run a new check</Button>
            </Link>
            <Link to="/history">
              <Button variant="outline">View history</Button>
            </Link>
          </div>
        </Card>
      </section>
    );
  }

  if (error || !check) {
    return (
      <section className={styles.page} aria-labelledby="result-error-heading">
        <h1 id="result-error-heading" className={styles.title}>
          Assessment unavailable
        </h1>
        <Card>
          <p role="alert" className={styles.copyError}>
            {error || 'Unable to display this check.'}
          </p>
          <Link to="/check">
            <Button variant="primary">Back to analyzer</Button>
          </Link>
        </Card>
      </section>
    );
  }

  const meta = getRiskLevelMeta(check.risk_level);

  return (
    <section className={styles.page} aria-labelledby="check-result-heading">
      <div className={styles.liveRegion} aria-live="polite">
        {`Verdict: ${meta.verdict}. Risk score ${check.risk_score ?? 0} out of 100.`}
      </div>

      <h1 id="check-result-heading" ref={headingRef} tabIndex={-1} className={styles.title}>
        Assessment Result
      </h1>

      <CheckResultDetails check={check} />
      <CheckResultActions check={check} onDelete={handleDelete} deleting={deleting} />
    </section>
  );
}
