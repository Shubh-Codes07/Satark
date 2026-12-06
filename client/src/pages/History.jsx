import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SCAM_TYPE_BY_SLUG } from '@shared/scamTypes';
import { useChecks } from '../hooks/useChecks';
import RiskBadge from '../components/RiskBadge/RiskBadge';
import { Button, Card, Skeleton } from '../components/ui';
import styles from './History.module.css';

function formatCheckDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/**
 * Protected Check History page (/history).
 */
export default function History() {
  const {
    checks,
    hasMore,
    loading,
    loadingMore,
    error,
    deletingId,
    loadMore,
    deleteCheck,
    refresh,
  } = useChecks();

  const [confirmId, setConfirmId] = useState(null);

  const handleConfirmDelete = async (id) => {
    const ok = await deleteCheck(id);
    if (ok) {
      setConfirmId(null);
    }
  };

  return (
    <section className={styles.page} aria-labelledby="history-heading">
      <header className={styles.header}>
        <div>
          <h1 id="history-heading" className={styles.title}>
            Check History
          </h1>
          <p className={styles.subtitle}>
            Your past redacted scam checks and risk assessments.
          </p>
        </div>
        <Link to="/check">
          <Button variant="primary" size="sm">
            New check
          </Button>
        </Link>
      </header>

      {loading ? (
        <div className={styles.skeletonStack} aria-busy="true" aria-label="Loading check history">
          <Skeleton variant="card" height="110px" />
          <Skeleton variant="card" height="110px" />
          <Skeleton variant="card" height="110px" />
        </div>
      ) : error && checks.length === 0 ? (
        <Card className={styles.stateCard}>
          <p role="alert" className={styles.errorText}>
            {error}
          </p>
          <Button type="button" variant="outline" onClick={refresh}>
            Retry
          </Button>
        </Card>
      ) : checks.length === 0 ? (
        <Card className={styles.stateCard}>
          <h2 className={styles.emptyTitle}>No saved checks yet</h2>
          <p className={styles.emptyText}>
            Analyze a suspicious message, email, or link to see your history here.
          </p>
          <Link to="/check">
            <Button variant="primary">Check something suspicious</Button>
          </Link>
        </Card>
      ) : (
        <>
          {error && (
            <div role="alert" className={styles.inlineError}>
              <span>{error}</span>
              <Button type="button" variant="ghost" size="sm" onClick={refresh}>
                Retry
              </Button>
            </div>
          )}

          <ul className={styles.list}>
            {checks.map((item) => {
              const typeDef = item.scam_type ? SCAM_TYPE_BY_SLUG.get(item.scam_type) : undefined;
              const isConfirming = confirmId === item.id;
              const isDeleting = deletingId === item.id;

              return (
                <li key={item.id}>
                  <Card className={styles.itemCard}>
                    <div className={styles.itemTop}>
                      <div className={styles.itemBadges}>
                        <RiskBadge level={item.risk_level} size="sm" />
                        <span className={styles.scamTypeLabel}>
                          {typeDef ? typeDef.title : item.scam_type || 'General check'}
                        </span>
                      </div>
                      <time className={styles.itemDate} dateTime={item.created_at}>
                        {formatCheckDate(item.created_at)}
                      </time>
                    </div>

                    <p className={styles.excerpt}>{item.input_excerpt}</p>

                    <div className={styles.itemActions}>
                      <Link to={`/check/${item.id}`} className={styles.openLink}>
                        Open assessment →
                      </Link>

                      {isConfirming ? (
                        <div className={styles.confirmGroup}>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(item.id)}
                          >
                            {isDeleting ? 'Deleting...' : 'Confirm delete'}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isDeleting}
                            onClick={() => setConfirmId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmId(item.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>

          {hasMore && (
            <div className={styles.loadMoreWrap}>
              <Button
                type="button"
                variant="outline"
                onClick={loadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading more...' : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
