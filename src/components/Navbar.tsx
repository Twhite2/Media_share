'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <span className={styles.logo}>📸</span>
          <span className={styles.title}>MediaShare</span>
        </Link>

        <div className={styles.actions}>
          {isLoggedIn && user ? (
            <>
              {user.role === 'creator' ? (
                <Link href="/upload" className={styles.actionBtn}>📤 Upload</Link>
              ) : (
                <Link href="/feed" className={styles.actionBtn}>🔍 Explore</Link>
              )}
              <Link href={user.role === 'creator' ? '/my-posts' : '/feed'} className={styles.userBadge}>
                <span>{user.role === 'creator' ? '🎨' : '👁️'}</span>
                <span>{user.displayName}</span>
                <span className={styles.rolePill}>{user.role}</span>
              </Link>
              <button onClick={handleLogout} className={styles.ghostBtn}>Logout</button>
            </>
          ) : (
            <Link href="/login" className={styles.actionBtn}>Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
