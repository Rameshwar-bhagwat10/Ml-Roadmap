'use client';

import React, { useState } from 'react';
import { loginAction } from './actions';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result = await loginAction(formData);
      if (result && result.error) {
        setError(result.error);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl p-8 max-w-md w-full" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-xl)' }}>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>AI Learning Tracker</h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Sign in to track your learning progress
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg text-xs flex items-center gap-2" style={{ background: 'var(--danger-bg)', border: '1px solid rgba(220, 38, 38, 0.15)', color: 'var(--danger)' }}>
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-lg text-xs flex items-center gap-2" style={{ background: 'var(--success-bg)', border: '1px solid rgba(5, 150, 105, 0.15)', color: 'var(--success)' }}>
          ✓ {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
            Email Address
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            className="w-full rounded-lg px-4 py-3 text-sm transition-all duration-200"
            style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', outline: 'none' }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--border-color)'; e.target.style.boxShadow = 'none'; }}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
            Password
          </label>
          <input
            type="password"
            name="password"
            required
            placeholder="••••••••"
            className="w-full rounded-lg px-4 py-3 text-sm transition-all duration-200"
            style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', outline: 'none' }}
            onFocus={(e) => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--border-color)'; e.target.style.boxShadow = 'none'; }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full font-semibold py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
          style={{ background: 'var(--primary)', color: 'var(--text-on-accent)', boxShadow: 'var(--shadow-md)' }}
        >
          {loading && (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24" style={{ color: 'var(--text-on-accent)' }}>
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
          Sign In
        </button>
      </form>
    </div>
  );
}
