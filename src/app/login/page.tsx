'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { showToast } from '@/components/Toast';
import styles from './page.module.css';

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<'consumer' | 'creator'>('consumer');
  const [loading, setLoading] = useState(false);
  const { login: setAuth } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/signup';

    const body = tab === 'login'
      ? { email: form.get('email'), password: form.get('password') }
      : { email: form.get('email'), password: form.get('password'), displayName: form.get('displayName'), role };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');

      setAuth(data.data.user, data.data.token);
      showToast(tab === 'login' ? 'Welcome back!' : 'Account created!', 'success');
      router.push(data.data.user.role === 'creator' ? '/upload' : '/feed');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>📸</div>
          <h1 className={styles.title}>MediaShare</h1>
          <p className={styles.subtitle}>AI-powered media sharing platform</p>
        </div>

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === 'login' ? styles.tabActive : ''}`} onClick={() => setTab('login')}>Sign In</button>
          <button className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`} onClick={() => setTab('signup')}>Sign Up</button>
        </div>

        <form onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <>
              <label className={styles.label}>Choose your role</label>
              <div className={styles.roleSelector}>
                <div className={`${styles.roleCard} ${role === 'creator' ? styles.roleSelected : ''}`} onClick={() => setRole('creator')}>
                  <span className={styles.roleIcon}>🎨</span>
                  <span className={styles.roleLabel}>Creator</span>
                  <span className={styles.roleDesc}>Upload & share images</span>
                </div>
                <div className={`${styles.roleCard} ${role === 'consumer' ? styles.roleSelected : ''}`} onClick={() => setRole('consumer')}>
                  <span className={styles.roleIcon}>👁️</span>
                  <span className={styles.roleLabel}>Consumer</span>
                  <span className={styles.roleDesc}>Browse, search & engage</span>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="displayName">Display Name</label>
                <input className={styles.input} name="displayName" id="displayName" type="text" placeholder="Your name" required />
              </div>
            </>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">Email</label>
            <input className={styles.input} name="email" id="email" type="email" placeholder="your@email.com" required />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">Password</label>
            <input className={styles.input} name="password" id="password" type="password" placeholder="••••••••" required minLength={6} />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? <span className={styles.spinner} /> : (tab === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>
      </div>
    </div>
  );
}
