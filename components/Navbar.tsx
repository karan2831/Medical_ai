'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, getDisplayName, signOut } = useAuth();

  return (
    <nav className={styles.navbar}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>◈</span>
          MediScan AI
        </Link>
        <div className={styles.navLinks}>
          <Link href="/#features" className={styles.navLink}>Features</Link>
          
          {user ? (
            <>
              <Link href="/dashboard" className={styles.navLink}>Dashboard</Link>
              <button 
                onClick={signOut} 
                className={styles.navLink}
                style={{ cursor: 'pointer', border: 'none', background: 'none' }}
              >
                Sign Out
              </button>
              <div className={styles.userBadge}>
                {getDisplayName()}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.navLink}>Login</Link>
              <Link href="/signup" className={styles.signupButton}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
