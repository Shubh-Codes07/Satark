import { useRef } from 'react';
import { MAX_CHECK_TEXT_LENGTH, MAX_CHECK_URL_LENGTH } from '@shared/checkSchemas';
import { LANGUAGE_OPTIONS } from '../lib/languages';
import { useCheckAnalyzer } from '../hooks/useCheckAnalyzer';
import { useSlowLoading } from '../hooks/useSlowLoading';
import SlowServerNotice from '../components/SlowServerNotice/SlowServerNotice';
import { Button, Card, Input, Select, Skeleton } from '../components/ui';
import { EXAMPLE_SCENARIOS } from './check/exampleScenarios';
import styles from './Check.module.css';

/**
 * Protected Scam Analyzer page (/check).
 */
export default function Check() {
  const textRef = useRef(null);
  const urlRef = useRef(null);

  const {
    text,
    setText,
    url,
    setUrl,
    language,
    setLanguage,
    fieldErrors,
    submitError,
    isSubmitting,
    applyExample,
    submitCheck,
  } = useCheckAnalyzer();

  const isSlow = useSlowLoading(isSubmitting);
  const remaining = Math.max(0, MAX_CHECK_TEXT_LENGTH - text.length);

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCheck({
      onInvalidField: (field) => {
        if (field === 'url') {
          urlRef.current?.focus();
        } else {
          textRef.current?.focus();
        }
      },
    });
  };

  return (
    <section className={styles.page} aria-labelledby="check-heading">
      <header className={styles.header}>
        <h1 id="check-heading" className={styles.title}>
          Check something suspicious
        </h1>
        <p className={styles.subtitle}>
          Paste a message, email, or link below. Satark checks for scam patterns and explains what
          to do next.
        </p>
      </header>

      <aside className={styles.privacyBanner} aria-label="Privacy and link safety notice">
        <span className={styles.privacyIcon} aria-hidden="true">
          🔒
        </span>
        <p className={styles.privacyText}>
          We never open links. Sensitive numbers like OTPs, card numbers and phone numbers are
          hidden before analysis, and we only keep a short masked excerpt.
        </p>
      </aside>

      <Card className={styles.examplesCard}>
        <div className={styles.examplesHeader}>
          <h2 className={styles.examplesTitle}>Try an example</h2>
          <span className={styles.examplesNote}>Fictional scenarios to test how Satark works</span>
        </div>
        <div className={styles.examplesList} role="group" aria-label="Fictional example scenarios">
          {EXAMPLE_SCENARIOS.map((ex) => (
            <Button
              key={ex.id}
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={() => applyExample(ex)}
            >
              {ex.label}
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <fieldset disabled={isSubmitting} className={styles.fieldset}>
            <legend className={styles.srLegend}>Suspicious content details</legend>

            {submitError && (
              <div className={styles.errorAlert} role="alert">
                <span aria-hidden="true">⚠️</span>
                <span>{submitError}</span>
              </div>
            )}

            <div className={styles.fieldGroup}>
              <Input
                ref={textRef}
                id="check-text"
                name="text"
                label="Paste the message or email"
                multiline
                rows={5}
                maxLength={MAX_CHECK_TEXT_LENGTH}
                placeholder="Paste the SMS, WhatsApp message, or email text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                error={fieldErrors.text}
              />
              <div className={styles.charCount} aria-live="polite">
                {remaining} characters remaining (max {MAX_CHECK_TEXT_LENGTH})
              </div>
            </div>

            <Input
              ref={urlRef}
              id="check-url"
              name="url"
              type="url"
              label="Paste a link (optional)"
              maxLength={MAX_CHECK_URL_LENGTH}
              placeholder="https://example.com/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              error={fieldErrors.url}
              hint="Analyzed as text only—Satark never visits or fetches links."
            />

            <div className={styles.controlsRow}>
              <div className={styles.langSelect}>
                <Select
                  id="check-language"
                  name="language"
                  label="Explanation language"
                  options={LANGUAGE_OPTIONS}
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                />
              </div>

              <div className={styles.submitWrap}>
                <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? 'Analyzing...' : 'Analyze'}
                </Button>
              </div>
            </div>
          </fieldset>
        </form>

        <div aria-live="polite" className={styles.liveStatus}>
          {isSubmitting && <span>Analyzing...</span>}
        </div>

        {isSubmitting && (
          <div className={styles.loadingArea} aria-busy="true" aria-label="Analyzing content">
            <Skeleton variant="title" />
            <Skeleton variant="text" />
            <Skeleton variant="card" height="100px" />
            <SlowServerNotice show={isSlow} />
          </div>
        )}
      </Card>
    </section>
  );
}
