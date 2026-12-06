import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import ThemeToggle from '../../ThemeToggle/ThemeToggle';
import { Button, SkipToContent } from '../../ui';
import styles from './PublicShell.module.css';

/**
 * Lightweight responsive shell for public Satark routes (/library, /quiz).
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export default function PublicShell({ children }) {
  const { user } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `${styles.navLink} ${isActive ? styles['navLink--active'] : ''}`;

  return (
    <div className={styles.wrapper}>
      <SkipToContent targetId="main-content" />
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <span aria-hidden="true">🛡️</span>
            <span>Satark</span>
          </Link>

          <nav className={styles.nav} aria-label="Public navigation">
            <NavLink to="/library" className={navLinkClass}>
              Scam Library
            </NavLink>
            <NavLink to="/quiz" className={navLinkClass}>
              Quiz
            </NavLink>
            <NavLink to="/check" className={navLinkClass}>
              Analyzer
            </NavLink>
          </nav>

          <div className={styles.actions}>
            <ThemeToggle />
            {user ? (
              <Link to="/check">
                <Button variant="primary" size="sm">
                  Open Analyzer
                </Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Sign in
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className={styles.main}>
        {children}
      </main>
    </div>
  );
}

