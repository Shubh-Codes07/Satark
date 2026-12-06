import { useParams, Link } from 'react-router-dom';
import { Card } from '../components/ui';

/**
 * Protected Check Result page (placeholder for Step 2+).
 */
export default function CheckResult() {
  const { id } = useParams();

  return (
    <section aria-labelledby="check-result-heading">
      <h1 id="check-result-heading">Assessment Result</h1>
      <p>Viewing check ID: {id}</p>
      <Card>
        <p>Detailed signal breakdown, quoted evidence, and prevention steps will appear here.</p>
        <p>
          <Link to="/check">Run another check</Link>
        </p>
      </Card>
    </section>
  );
}

