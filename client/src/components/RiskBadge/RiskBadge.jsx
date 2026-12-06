import { getRiskLevelMeta } from '../../lib/riskLevels';
import styles from './RiskBadge.module.css';

/**
 * Accessible risk badge always pairing an icon and text label/verdict.
 *
 * @param {{
 *   level: string,
 *   showVerdict?: boolean,
 *   size?: 'sm' | 'md' | 'lg',
 *   className?: string
 * }} props
 */
export default function RiskBadge({ level, showVerdict = false, size = 'md', className = '' }) {
  const meta = getRiskLevelMeta(level);
  const text = showVerdict ? meta.verdict : meta.label;

  const classes = [
    styles.badge,
    styles[`badge--${meta.key}`],
    styles[`badge--${size}`],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      <span className={styles.icon} aria-hidden="true">
        {meta.icon}
      </span>
      <span>{text}</span>
    </span>
  );
}

