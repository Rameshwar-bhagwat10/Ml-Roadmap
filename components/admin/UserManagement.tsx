'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/progress/progress-bar';

interface UserProgressData {
  userId: string;
  userName: string;
  completionRate: number;
  completedMilestones: number;
  totalMilestones: number;
  role?: 'admin' | 'member';
}

interface UserManagementProps {
  users: UserProgressData[];
}

export function UserManagement({ users }: UserManagementProps) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'member' | 'admin'>('member');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create user');
      }

      setSuccess(`User "${name || email}" successfully created.`);
      setEmail('');
      setPassword('');
      setName('');
      setRole('member');
      setShowAddForm(false);
      
      // Refresh the page data
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Are you absolutely sure you want to delete user "${userName}"? This will erase all their progress logs permanently.`)) {
      return;
    }

    setDeletingId(userId);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete user');
      }

      setSuccess(`User "${userName}" successfully deleted.`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred during deletion.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-3.5 flex items-center gap-2">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl p-3.5 flex items-center gap-2">
          <span>✓</span>
          <span>{success}</span>
        </div>
      )}

      {/* Top action header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          👥 Active cohort members ({users.length})
        </h2>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-650 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl transition-all"
        >
          {showAddForm ? 'Close Registration Form' : '➕ Register New User'}
        </Button>
      </div>

      {/* User Creation Section */}
      {showAddForm && (
        <Card className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl animate-fade-in">
          <h3 className="text-base font-bold text-white mb-4">New Cohort Member Registration</h3>
          <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Alex Smith"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-650 focus:outline-none focus:border-indigo-500 text-sm transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="alex@example.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-650 focus:outline-none focus:border-indigo-500 text-sm transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Temporary Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white placeholder-slate-650 focus:outline-none focus:border-indigo-500 text-sm transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Access Level Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'member' | 'admin')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 text-sm transition-colors"
              >
                <option value="member">Member (Regular Cohort Access)</option>
                <option value="admin">Admin (System Controls Access)</option>
              </select>
            </div>

            <div className="md:col-span-2 pt-2 flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowAddForm(false)}
                className="py-2 px-4 text-xs font-semibold text-slate-400 bg-transparent hover:bg-slate-850 hover:text-white rounded-lg transition-colors border border-transparent"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="py-2.5 px-5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all flex items-center justify-center gap-2"
              >
                {loading && (
                  <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                )}
                Register Account
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Cohort Users Table */}
      <Card className="bg-slate-900/40 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/30">
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Name / Email</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">System Role</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 w-1/3">Milestone Progress</th>
                <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Administrative Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.userId} className="border-b border-slate-850 hover:bg-slate-900/10 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-200">{user.userName}</span>
                      <span className="text-xs text-slate-500 font-medium">{user.userId}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                      user.role === 'admin'
                        ? 'bg-indigo-950/40 border-indigo-800/40 text-indigo-400'
                        : 'bg-slate-950/50 border-slate-800 text-slate-400'
                    }`}>
                      {user.role || 'member'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                        <span>Tasks: {user.completedMilestones}/{user.totalMilestones}</span>
                        <span>{user.completionRate}%</span>
                      </div>
                      <ProgressBar value={user.completionRate} showLabel={false} height={4} />
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      onClick={() => handleDeleteUser(user.userId, user.userName)}
                      disabled={deletingId === user.userId}
                      variant="danger"
                      size="sm"
                      className="py-1.5 px-3 rounded-lg text-xs font-semibold shadow shadow-red-950/20"
                    >
                      {deletingId === user.userId ? 'Deleting...' : 'Delete'}
                    </Button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-sm text-slate-500 italic">
                    No registered cohort members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
