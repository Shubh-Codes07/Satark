import { Link } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell/PublicShell';
import { Card } from '../components/ui';

/**
 * Public Scam Library page (placeholder for Step 2+).
 */
export default function Library() {
  return (
    <PublicShell>
      <section aria-labelledby="library-heading">
        <h1 id="library-heading">Scam Library</h1>
        <p>
          Learn how common digital scams work—from KYC and UPI traps to digital arrest calls and
          phishing links.
        </p>
        <Card>
          <p>Scam pattern guides will appear here.</p>
          <p>
            <Link to="/library/upi-collect-scam">Preview sample entry</Link>
          </p>
        </Card>
      </section>
    </PublicShell>
  );
}

