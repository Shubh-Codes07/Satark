import { Link } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell/PublicShell';
import { Card } from '../components/ui';

/**
 * Public Scam Awareness Quiz page (placeholder for Step 2+).
 */
export default function Quiz() {
  return (
    <PublicShell>
      <section aria-labelledby="quiz-heading">
        <h1 id="quiz-heading">Scam Awareness Quiz</h1>
        <p>Test your ability to spot phishing links, urgency traps, and impersonation scams.</p>
        <Card>
          <p>Interactive awareness quiz coming next.</p>
          <p>
            <Link to="/check">Try the Scam Analyzer</Link>
          </p>
        </Card>
      </section>
    </PublicShell>
  );
}

