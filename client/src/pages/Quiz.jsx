import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SCAM_TYPE_BY_SLUG } from '@shared/scamTypes';
import { QUIZ_QUESTIONS, shuffleQuestions } from '../content/quizQuestions';
import PublicShell from '../components/layout/PublicShell/PublicShell';
import { Button, Card, ProgressBar } from '../components/ui';
import styles from './Quiz.module.css';

function getScoreMessage(score, total) {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.9) return 'Sharp instincts! You spotted nearly every trap and genuine message.';
  if (ratio >= 0.7) return 'Good awareness—review the missed patterns below to stay even safer.';
  return 'Scammers rely on urgency and lookalikes—explore the Scam Library to sharpen your radar.';
}

/**
 * Public "Spot the scam" awareness quiz page (/quiz).
 */
export default function Quiz() {
  const [questions, setQuestions] = useState(() => QUIZ_QUESTIONS);
  const [index, setIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [missed, setMissed] = useState([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    document.title = 'Spot the Scam Quiz — Satark';
  }, []);

  const current = questions[index];
  const hasAnswered = selectedAnswer !== null;
  const isCorrect = hasAnswered && selectedAnswer === current?.isScam;

  const handleAnswer = (choiceIsScam) => {
    if (hasAnswered || !current) return;
    setSelectedAnswer(choiceIsScam);
    if (choiceIsScam === current.isScam) {
      setScore((prev) => prev + 1);
    } else {
      setMissed((prev) => [...prev, current]);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    }
  };

  const handleTryAgain = () => {
    setQuestions(shuffleQuestions(QUIZ_QUESTIONS));
    setIndex(0);
    setSelectedAnswer(null);
    setMissed([]);
    setScore(0);
    setFinished(false);
  };

  const missedSlugs = Array.from(
    new Set(missed.map((q) => q.scamTypeSlug).filter((slug) => slug && SCAM_TYPE_BY_SLUG.has(slug))),
  );

  return (
    <PublicShell>
      <section className={styles.page} aria-labelledby="quiz-heading">
        <header className={styles.header}>
          <h1 id="quiz-heading" className={styles.title}>
            Spot the Scam Quiz
          </h1>
          <p className={styles.subtitle}>
            Decide whether each fictional scenario is a scam or looks genuine. Nothing is saved.
          </p>
        </header>

        {finished ? (
          <Card className={styles.resultCard}>
            <h2 className={styles.resultTitle}>
              Your score: {score} out of {questions.length}
            </h2>
            <p className={styles.resultMessage}>{getScoreMessage(score, questions.length)}</p>

            {missedSlugs.length > 0 && (
              <div className={styles.missedSection}>
                <h3 className={styles.missedHeading}>Review patterns you missed:</h3>
                <ul className={styles.missedList}>
                  {missedSlugs.map((slug) => {
                    const def = SCAM_TYPE_BY_SLUG.get(slug);
                    return (
                      <li key={slug}>
                        <Link to={`/library/${slug}`} className={styles.libraryLink}>
                          {def.title} →
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className={styles.endActions}>
              <Button type="button" variant="primary" onClick={handleTryAgain}>
                Try again
              </Button>
              <Link to="/library">
                <Button type="button" variant="outline">
                  Browse Scam Library
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className={styles.questionCard}>
            <div className={styles.progressHeader}>
              <span className={styles.progressText}>
                Question {index + 1} of {questions.length}
              </span>
              <span className={styles.channelBadge}>{current.channel}</span>
            </div>

            <ProgressBar
              value={index + (hasAnswered ? 1 : 0)}
              max={questions.length}
              label="Quiz progress"
            />

            <blockquote className={styles.scenarioBox}>{current.scenario}</blockquote>

            <div className={styles.choicesRow} role="group" aria-label="Your verdict">
              <Button
                type="button"
                variant={selectedAnswer === true ? 'danger' : 'outline'}
                size="lg"
                disabled={hasAnswered}
                onClick={() => handleAnswer(true)}
              >
                Scam
              </Button>
              <Button
                type="button"
                variant={selectedAnswer === false ? 'primary' : 'outline'}
                size="lg"
                disabled={hasAnswered}
                onClick={() => handleAnswer(false)}
              >
                Looks genuine
              </Button>
            </div>

            <div aria-live="polite" className={styles.feedbackRegion}>
              {hasAnswered && (
                <div
                  className={`${styles.feedbackBox} ${
                    isCorrect ? styles.feedbackCorrect : styles.feedbackWrong
                  }`}
                >
                  <p className={styles.feedbackVerdict}>
                    <span aria-hidden="true">{isCorrect ? '✅ ' : '❌ '}</span>
                    {isCorrect ? 'Correct!' : 'Not quite.'}{' '}
                    {current.isScam ? 'This is a scam.' : 'This looks genuine.'}
                  </p>
                  <p className={styles.feedbackExplanation}>{current.explanation}</p>
                  {current.scamTypeSlug && SCAM_TYPE_BY_SLUG.has(current.scamTypeSlug) && (
                    <p className={styles.feedbackLinkWrap}>
                      <Link to={`/library/${current.scamTypeSlug}`} className={styles.libraryLink}>
                        Read more in Scam Library →
                      </Link>
                    </p>
                  )}
                  <div className={styles.nextWrap}>
                    <Button type="button" variant="primary" onClick={handleNext}>
                      {index + 1 >= questions.length ? 'See results' : 'Next'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </section>
    </PublicShell>
  );
}
