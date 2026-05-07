'use client';

import type { Post } from '@/lib/types';
import Link from 'next/link';
import styles from './PostCard.module.css';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function PostCard({ post }: { post: Post }) {
  const stars = Array.from({ length: 5 }, (_, i) => i < Math.round(post.averageRating || 0));

  return (
    <Link href={`/post/${post.id}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        <img
          className={styles.image}
          src={post.imageUrl}
          alt={post.caption}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect fill='%231a1a28' width='400' height='400'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='40'%3E📷%3C/text%3E%3C/svg%3E";
          }}
        />
        <div className={styles.overlay}>
          <div className={styles.stars}>
            {stars.map((filled, i) => (
              <span key={i} className={filled ? styles.starFilled : styles.starEmpty}>⭐</span>
            ))}
          </div>
          <span className={styles.commentCount}>💬 {post.commentCount || 0}</span>
        </div>
      </div>
      <div className={styles.body}>
        <p className={styles.caption}>{post.caption}</p>
        {post.location && <div className={styles.location}>📍 {post.location}</div>}
        <div className={styles.tags}>
          {post.tags.slice(0, 4).map((tag) => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
          {post.tags.length > 4 && <span className={styles.tag}>+{post.tags.length - 4}</span>}
        </div>
      </div>
      <div className={styles.footer}>
        <span className={styles.meta}>👤 {post.userName}</span>
        <span className={styles.meta}>{timeAgo(post.createdAt)}</span>
      </div>
    </Link>
  );
}
