import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { UserService } from '@/features/users/user.service';
import { signOutAction } from '@/app/auth/actions';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const profile = user ? await UserService.getUserById(user.id) : null;
  const displayName = profile?.name || user?.email || 'Cohort User';

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* Sidebar */}
      <aside className="w-64 border-r p-6 flex flex-col fixed h-screen" style={{ background: 'var(--bg-sidebar)', borderColor: 'var(--border-color)' }}>
        <div className="mb-8">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <span className="px-2 py-0.5 rounded text-sm font-extrabold" style={{ background: 'var(--primary)', color: 'var(--text-on-accent)' }}>AI</span>
            Tracker
          </h2>
        </div>
        <nav className="flex-1 space-y-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200" style={{ color: 'var(--text-secondary)' }}
          >
            <span>📊</span> Dashboard
          </Link>
          <Link href="/roadmap" className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200" style={{ color: 'var(--text-secondary)' }}
          >
            <span>🗺️</span> Roadmap
          </Link>
          <Link href="/progress" className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200" style={{ color: 'var(--text-secondary)' }}
          >
            <span>📈</span> Progress
          </Link>
        </nav>
        <div className="pt-6 text-xs truncate" style={{ borderTop: '1px solid var(--border-color)', color: 'var(--text-muted)' }} title={displayName}>
          Logged in as {displayName}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-64">
        <header className="h-16 px-8 flex items-center justify-between sticky top-0 z-10" style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-header)', backdropFilter: 'blur(12px)' }}>
          <h1 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>AI Progress Tracking</h1>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ color: 'var(--success)', background: 'var(--success-bg)', border: '1px solid rgba(5, 150, 105, 0.15)' }}>
              ● Live Connection
            </span>
            <form action={signOutAction}>
              <button 
                type="submit" 
                className="text-sm transition-colors bg-transparent border-0 cursor-pointer p-0"
                style={{ color: 'var(--text-muted)' }}
              >
                Sign Out
              </button>
            </form>
          </div>
        </header>
        <main className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
