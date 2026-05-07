'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import PostCard from '@/components/PostCard';
import { showToast } from '@/components/Toast';
import type { Post, PaginationMeta } from '@/lib/types';
import styles from './page.module.css';

export default function MyPostsPage() {
  const { isLoggedIn, user } = useAuth();
  const api = useApi();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoggedIn) router.push('/login');
    else if (user?.role !== 'creator') router.push('/feed');
  }, [isLoggedIn, user, router]);

  const loadPosts = useCallback(async (pageNum: number) => {
    setLoading(true);
    try {
      const res = await api.getMyPosts(pageNum);
      setPosts(res.data as Post[]);
      setPagination(res.pagination || null);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    if (isLoggedIn && user?.role === 'creator') loadPosts(1);
  }, [isLoggedIn, user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isLoggedIn || user?.role !== 'creator') return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>🎨 My Posts</h1>
        <button onClick={() => router.push('/upload')} className={styles.uploadBtn}>📤 New Upload</button>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading your posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>🎨</span>
          <h3>No posts yet</h3>
          <p>Start sharing your amazing images with the world!</p>
          <button onClick={() => router.push('/upload')} className={styles.uploadBtn}>📤 Upload Your First Image</button>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className={styles.pagination}>
              <button className={styles.pageBtn} disabled={!pagination.hasPrevPage} onClick={() => { setPage(page - 1); loadPosts(page - 1); }}>← Prev</button>
              <span className={styles.pageInfo}>Page {pagination.currentPage} of {pagination.totalPages}</span>
              <button className={styles.pageBtn} disabled={!pagination.hasNextPage} onClick={() => { setPage(page + 1); loadPosts(page + 1); }}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
