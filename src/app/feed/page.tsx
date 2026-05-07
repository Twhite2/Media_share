'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import PostCard from '@/components/PostCard';
import { showToast } from '@/components/Toast';
import type { Post, PaginationMeta } from '@/lib/types';
import styles from './page.module.css';

export default function FeedPage() {
  const { isLoggedIn } = useAuth();
  const api = useApi();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
  }, [isLoggedIn, router]);

  const loadFeed = useCallback(async (pageNum: number) => {
    setLoading(true);
    try {
      const res = await api.getFeed(pageNum);
      setPosts(res.data as Post[]);
      setPagination(res.pagination || null);
      setIsSearching(false);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [api]);

  const handleSearch = useCallback(async (pageNum: number = 1) => {
    if (!searchQuery.trim()) { loadFeed(1); return; }
    setLoading(true);
    try {
      const res = await api.searchPosts(searchQuery.trim(), pageNum);
      setPosts(res.data as Post[]);
      setPagination(res.pagination || null);
      setIsSearching(true);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [api, searchQuery, loadFeed]);

  useEffect(() => {
    if (isLoggedIn) loadFeed(1);
  }, [isLoggedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    isSearching ? handleSearch(newPage) : loadFeed(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    handleSearch(1);
  };

  if (!isLoggedIn) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          {isSearching ? `Results for "${searchQuery}"` : '✨ Explore'}
        </h1>
        <form onSubmit={handleSearchSubmit} className={styles.searchBar}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search by tags, captions, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {isSearching && (
            <button type="button" className={styles.clearBtn} onClick={() => { setSearchQuery(''); setPage(1); loadFeed(1); }}>✕</button>
          )}
        </form>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>{isSearching ? '🔍' : '📷'}</span>
          <h3>{isSearching ? 'No results found' : 'No posts yet'}</h3>
          <p>{isSearching ? 'Try different search terms' : 'Be the first to see content when creators start uploading!'}</p>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                className={styles.pageBtn}
                disabled={!pagination.hasPrevPage}
                onClick={() => handlePageChange(page - 1)}
              >← Prev</button>
              <span className={styles.pageInfo}>Page {pagination.currentPage} of {pagination.totalPages}</span>
              <button
                className={styles.pageBtn}
                disabled={!pagination.hasNextPage}
                onClick={() => handlePageChange(page + 1)}
              >Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
