import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import ThemeToggle from '../../ThemeToggle/ThemeToggle';
import { SkipToContent, Button } from '../../ui';
import { useAuth } from '../../../context/AuthContext';
import styles from './AppShell.module.css';

const NAV_ITEMS = [
  { to: '/check', icon: '🔍', label: 'Check' },
  { to: '/history', icon: '🕒', label: 'History' },
  { to: '/library', icon: '📚', label: 'Library' },
  { to: '/quiz', icon: '🎯', label: 'Quiz' },
];

export default function AppShell() {
  const navigate = useNavigate();
  const { user, isGuest, signOut } = useAuth();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('[SIGN OUT ERROR]:', err);
    }
  };

  const linkClass = ({ isActive }) =>
    `${styles.navLink} ${isActive ? styles['navLink--active'] : ''}`;

  const bottomLinkClass = ({ isActive }) =>
    `${styles.bottomLink} ${isActive ? styles['bottomLink--active'] : ''}`;

  return (
    <>
      <SkipToContent />
      <div className={styles.shell}>
        {/* Desktop Sidebar */}
        <aside className={styles.sidebar} aria-label="Main navigation">
          <div className={styles.logo}>
            <Link to="/" className={styles.logoBrand}>
              <span className={styles.logoEmoji} aria-hidden="true">
                🛡️
              </span>
              <span>Satark</span>
            </Link>
          </div>

          <nav className={styles.nav} aria-label="App sections">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                <span className={styles.navIcon} aria-hidden="true">
                  {item.icon}
                </span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.sidebarFooter}>
            <div className={styles.accountArea}>
              <div className={styles.userRow}>
                {isGuest ? (
                  <span className={styles.guestBadge}>Guest</span>
                ) : (
                  <span className={styles.userEmail} title={user?.email || ''}>
                    {user?.email || 'Member'}
                  </span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                >
                  Sign out
                </Button>
              </div>
              <Link to="/" className={styles.homeLink}>
                <span aria-hidden="true">🏠</span>
                <span>Home</span>
              </Link>
            </div>
            <ThemeToggle />
          </div>
        </aside>

        {/* Main Content Area */}
        <main id="main-content" className={styles.main}>
          {/* Mobile Header */}
          <div className={styles.mobileHeader}>
            <div className={styles.mobileHeaderTop}>
              <Link to="/" className={styles.logoBrand}>
                <span className={styles.logoEmoji} aria-hidden="true">
                  🛡️
                </span>
                <span className={styles.mobileBrandText}>Satark</span>
              </Link>
              <div className={styles.mobileRight}>
                {isGuest && <span className={styles.guestBadge}>Guest</span>}
                <ThemeToggle />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                >
                  Sign out
                </Button>
                <Link to="/" className={styles.homeLink}>
                  <span aria-hidden="true">🏠</span>
                  <span>Home</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Slim, Dismissible Guest Banner */}
          {isGuest && !bannerDismissed && (
            <div className={styles.guestBanner} role="status" aria-label="Guest session notice">
              <div className={styles.guestBannerContent}>
                <span aria-hidden="true">💡</span>
                <span>
                  You&apos;re using a guest session.{' '}
                  <Link to="/login" className={styles.guestBannerLink}>
                    Sign in with email
                  </Link>{' '}
                  to keep your check history on any device.
                </span>
              </div>
              <button
                type="button"
                className={styles.guestBannerDismiss}
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss guest notice"
              >
                ×
              </button>
            </div>
          )}

          <Outlet />
        </main>

        {/* Mobile Bottom Tab Bar */}
        <div className={styles.bottomBar} aria-label="Mobile navigation">
          <nav className={styles.bottomNav}>
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={bottomLinkClass}>
                <span className={styles.bottomIcon} aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
}
