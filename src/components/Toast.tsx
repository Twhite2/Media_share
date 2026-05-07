'use client';

import { useState, useEffect, useCallback } from 'react';

interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

let addToastFn: ((message: string, type: 'success' | 'error' | 'info') => void) | null = null;

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  addToastFn?.(message, type);
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  useEffect(() => {
    addToastFn = addToast;
    return () => { addToastFn = null; };
  }, [addToast]);

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };

  return (
    <div style={{
      position: 'fixed', top: 'calc(64px + 1rem)', right: '1rem', zIndex: 2000,
      display: 'flex', flexDirection: 'column', gap: '0.5rem', pointerEvents: 'none',
    }}>
      {toasts.map((t) => (
        <div key={t.id} style={{
          padding: '14px 20px',
          borderRadius: '10px',
          fontSize: '0.875rem',
          fontWeight: 500,
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          pointerEvents: 'auto',
          maxWidth: '380px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          animation: 'slideInRight 0.3s ease',
          background: t.type === 'success' ? 'rgba(34,197,94,0.2)' : t.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)',
          border: `1px solid ${t.type === 'success' ? 'rgba(34,197,94,0.4)' : t.type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(59,130,246,0.4)'}`,
          color: t.type === 'success' ? '#86efac' : t.type === 'error' ? '#fca5a5' : '#93c5fd',
        }}>
          <span>{icons[t.type]}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
