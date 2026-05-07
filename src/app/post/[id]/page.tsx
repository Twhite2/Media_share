'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import StarRating from '@/components/StarRating';
import { showToast } from '@/components/Toast';
import type { Post, Comment } from '@/lib/types';
import styles from './page.module.css';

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

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { isLoggedIn, user } = useAuth();
  const api = useApi();
  const router = useRouter();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [ratingStats, setRatingStats] = useState({ averageRating: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
  }, [isLoggedIn, router]);

  const loadPost = useCallback(async () => {
    try {
      const [postRes, commentsRes, ratingsRes] = await Promise.all([
        api.getPost(id),
        api.getComments(id),
        api.getRatings(id),
      ]);

      setPost(postRes.data as Post);
      setComments((commentsRes.data || []) as Comment[]);

      const ratingsData = ratingsRes.data as { stats: { averageRating: number; totalRatings: number } };
      setRatingStats(ratingsData.stats);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [api, id]);

  useEffect(() => {
    if (isLoggedIn) loadPost();
  }, [isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.addComment(id, commentText.trim());
      setComments((prev) => [res.data as Comment, ...prev]);
      setCommentText('');
      showToast('Comment added!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRate = async (score: number) => {
    setUserRating(score);
    try {
      await api.addRating(id, score);
      showToast(`Rated ${score}/5 ⭐`, 'success');
      // Reload ratings
      const ratingsRes = await api.getRatings(id);
      const ratingsData = ratingsRes.data as { stats: { averageRating: number; totalRatings: number } };
      setRatingStats(ratingsData.stats);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (!isLoggedIn) return null;

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Loading post...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.loading}>
        <p>Post not found</p>
        <button onClick={() => router.push('/feed')} className={styles.backBtn}>← Back to Feed</button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <button onClick={() => router.back()} className={styles.backBtn}>← Back</button>

      <img
        className={styles.image}
        src={post.imageUrl}
        alt={post.caption}
        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
      />

      <div className={styles.header}>
        <div className={styles.author}>
          <div className={styles.avatar}>{post.userName.charAt(0).toUpperCase()}</div>
          <div>
            <div className={styles.authorName}>{post.userName}</div>
            <div className={styles.time}>{timeAgo(post.createdAt)}</div>
          </div>
        </div>
        <span className={`${styles.moderationBadge} ${post.moderationStatus === 'safe' ? styles.safe : styles.flagged}`}>
          {post.moderationStatus === 'safe' ? '✅ Safe' : '🚫 Flagged'}
        </span>
      </div>

      <p className={styles.caption}>{post.caption}</p>
      {post.location && <p className={styles.location}>📍 {post.location}</p>}

      {/* AI Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>🤖 AI Analysis</h3>
        <p className={styles.aiCaption}>{post.aiCaption}</p>
        <div className={styles.tags}>
          {post.tags.map((t) => <span key={t} className={styles.tag}>{t}</span>)}
        </div>
      </div>

      {/* Rating Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>⭐ Rating</h3>
        <div className={styles.ratingDisplay}>
          <span className={styles.ratingValue}>{ratingStats.averageRating}</span>
          <StarRating value={Math.round(ratingStats.averageRating)} readonly size="md" />
          <span className={styles.ratingCount}>({ratingStats.totalRatings} ratings)</span>
        </div>
        {user?.role === 'consumer' && (
          <div className={styles.rateSection}>
            <span className={styles.rateLabel}>Rate this post:</span>
            <StarRating value={userRating} onChange={handleRate} />
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>💬 Comments ({comments.length})</h3>

        {user?.role === 'consumer' && (
          <form onSubmit={handleComment} className={styles.commentForm}>
            <input
              className={styles.commentInput}
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={1000}
            />
            <button type="submit" className={styles.commentBtn} disabled={submitting || !commentText.trim()}>
              {submitting ? '...' : 'Send'}
            </button>
          </form>
        )}

        {comments.length === 0 ? (
          <p className={styles.noComments}>No comments yet. Be the first!</p>
        ) : (
          <div className={styles.commentsList}>
            {comments.map((c) => (
              <div key={c.id} className={styles.comment}>
                <div className={styles.commentHeader}>
                  <span className={styles.commentAuthor}>{c.userName}</span>
                  <span className={styles.commentDate}>{timeAgo(c.createdAt)}</span>
                </div>
                <p className={styles.commentText}>{c.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
