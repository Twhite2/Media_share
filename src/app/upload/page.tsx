'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useApi } from '@/hooks/useApi';
import { showToast } from '@/components/Toast';
import type { Post } from '@/lib/types';
import styles from './page.module.css';

export default function UploadPage() {
  const { isLoggedIn, user } = useAuth();
  const api = useApi();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<Post | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) router.push('/login');
    else if (user?.role !== 'creator') { showToast('Creators only', 'error'); router.push('/feed'); }
  }, [isLoggedIn, user, router]);

  const handleFile = (f: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) {
      showToast('Invalid file type. Use JPEG, PNG, WebP, or GIF.', 'error');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      showToast('File too large. Max 10MB.', 'error');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { showToast('Please select an image', 'error'); return; }
    if (!caption.trim()) { showToast('Caption is required', 'error'); return; }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('caption', caption);
      if (location.trim()) formData.append('location', location);

      const res = await api.createPost(formData);
      setResult(res.data as Post);
      showToast('Post created successfully! 🎉', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setPreview(null);
    setCaption('');
    setLocation('');
    setResult(null);
  };

  if (!isLoggedIn || user?.role !== 'creator') return null;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>📤 Upload New Post</h1>

      {result ? (
        <div className={styles.resultCard}>
          <h2 className={styles.resultTitle}>🎉 Post Created Successfully!</h2>
          <img className={styles.resultImage} src={result.imageUrl} alt={result.caption} 
               onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />

          <div className={styles.aiResults}>
            <h3 className={styles.aiTitle}>🤖 AI Analysis Results</h3>
            <div className={styles.aiRow}>
              <span className={styles.aiLabel}>AI Caption:</span>
              <span className={styles.aiValue}>{result.aiCaption}</span>
            </div>
            <div className={styles.aiRow}>
              <span className={styles.aiLabel}>Tags:</span>
              <div className={styles.tags}>
                {result.tags.map((t) => <span key={t} className={styles.tag}>{t}</span>)}
              </div>
            </div>
            <div className={styles.aiRow}>
              <span className={styles.aiLabel}>Moderation:</span>
              <span className={`${styles.moderationBadge} ${result.moderationStatus === 'safe' ? styles.safe : styles.flagged}`}>
                {result.moderationStatus === 'safe' ? '✅ Safe' : '🚫 Flagged'}
              </span>
            </div>
          </div>

          <div className={styles.resultActions}>
            <button className={styles.btnPrimary} onClick={resetForm}>Upload Another</button>
            <button className={styles.btnSecondary} onClick={() => router.push(`/post/${result.id}`)}>View Post</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div
            className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ''} ${preview ? styles.dropzoneHasFile : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            {preview ? (
              <img className={styles.previewImage} src={preview} alt="Preview" />
            ) : (
              <>
                <span className={styles.dropzoneIcon}>📷</span>
                <span className={styles.dropzoneTitle}>Drop an image here or click to browse</span>
                <span className={styles.dropzoneDesc}>JPEG, PNG, WebP, GIF • Max 10MB</span>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className={styles.fileInput}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />
          </div>

          {preview && (
            <div className={styles.formFields}>
              <div className={styles.field}>
                <label className={styles.label}>Caption *</label>
                <textarea
                  className={styles.textarea}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Describe your image..."
                  maxLength={2000}
                  required
                />
                <div className={styles.hint}>{caption.length}/2000</div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Location (optional)</label>
                <input
                  className={styles.input}
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., London, UK"
                  maxLength={200}
                />
              </div>

              <button type="submit" className={styles.submitBtn} disabled={uploading}>
                {uploading ? (
                  <>
                    <span className={styles.spinner} />
                    <span>Uploading & Analyzing...</span>
                  </>
                ) : (
                  '📤 Upload & Analyze with AI'
                )}
              </button>

              {uploading && (
                <div className={styles.progressInfo}>
                  <p>🔄 Uploading to Azure Blob Storage...</p>
                  <p>🤖 Running AI Vision analysis...</p>
                  <p>🛡️ Checking content safety...</p>
                </div>
              )}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
