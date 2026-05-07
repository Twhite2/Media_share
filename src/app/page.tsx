'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import styles from './page.module.css';

export default function LandingPage() {
  const { isLoggedIn, user } = useAuth();

  return (
    <div className={styles.hero}>
      <div className={styles.heroInner}>
        <h1 className={styles.heroTitle}>
          Share Your Vision.<br />Discover Amazing Content.
        </h1>
        <p className={styles.heroDesc}>
          MediaShare is an AI-powered media platform built on Azure. Creators upload stunning images,
          and consumers discover them through intelligent search, AI-generated tags, and automated content moderation.
        </p>
        <div className={styles.heroActions}>
          {isLoggedIn && user ? (
            user.role === 'creator' ? (
              <Link href="/upload" className={styles.btnPrimary}>📤 Start Uploading</Link>
            ) : (
              <Link href="/feed" className={styles.btnPrimary}>🔍 Explore Feed</Link>
            )
          ) : (
            <>
              <Link href="/login" className={styles.btnPrimary}>Get Started</Link>
              <Link href="/login" className={styles.btnSecondary}>Sign In</Link>
            </>
          )}
        </div>

        <div className={styles.features}>
          {[
            { icon: '🤖', title: 'AI Vision', desc: 'Automatic tagging and captioning powered by Azure AI' },
            { icon: '🛡️', title: 'Content Safety', desc: 'Automated moderation flags inappropriate content' },
            { icon: '🔍', title: 'Smart Search', desc: 'Find images by AI-detected tags and captions' },
            { icon: '⚡', title: 'Cloud-Native', desc: 'Cosmos DB, Blob Storage, and App Service scalability' },
          ].map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <span className={styles.featureIcon}>{f.icon}</span>
              <h3 className={styles.featureTitle}>{f.title}</h3>
              <p className={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
