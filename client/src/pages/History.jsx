import { Link } from 'react-router-dom';
import { Card } from '../components/ui';

/**
 * Protected Check History page (placeholder for Step 2+).
 */
export default function History() {
  return (
    <section aria-labelledby="history-heading">
      <h1 id="history-heading">Check History</h1>
      <p>Review your past redacted scam checks and risk assessments.</p>
      <Card>
        <p>No saved checks yet.</p>
        <p>
          <Link to="/check">Analyze a message or link</Link>
        </p>
      </Card>
    </section>
  );
}

