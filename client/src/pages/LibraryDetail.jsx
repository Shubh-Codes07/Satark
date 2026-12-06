import { useParams, Link } from 'react-router-dom';
import PublicShell from '../components/layout/PublicShell/PublicShell';
import { Card } from '../components/ui';

/**
 * Public Scam Library detail page (placeholder for Step 2+).
 */
export default function LibraryDetail() {
  const { slug } = useParams();

  return (
    <PublicShell>
      <section aria-labelledby="library-detail-heading">
        <h1 id="library-detail-heading">Scam Pattern: {slug}</h1>
        <Card>
          <p>Red flags, real-world examples, and how to stay safe will appear here.</p>
          <p>
            <Link to="/library">← Back to Scam Library</Link>
          </p>
        </Card>
      </section>
    </PublicShell>
  );
}

