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
    <div className="flex min-h-screen bg-slate-950 text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col fixed h-screen">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span className="bg-indigo-600 px-2 py-0.5 rounded text-sm">AI</span>
            Tracker
          </h2>
        </div>
        <nav className="flex-1 space-y-1">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <span>📊</span> Dashboard
          </Link>
          <Link href="/roadmap" className="flex items-center gap-3 px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <span>🗺️</span> Roadmap
          </Link>
          <Link href="/progress" className="flex items-center gap-3 px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
            <span>📈</span> Progress
          </Link>
        </nav>
        <div className="pt-6 border-t border-slate-800 text-xs text-slate-500 truncate" title={displayName}>
          Logged in as {displayName}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-64">
        <header className="h-16 border-b border-slate-800 px-8 flex items-center justify-between bg-slate-900/50 backdrop-blur sticky top-0 z-10">
          <h1 className="font-semibold text-lg">AI Progress Tracking</h1>
          <div className="flex items-center gap-4">
            <span className="text-xs text-emerald-400 bg-emerald-950/50 px-2 py-1 rounded-full border border-emerald-800/30">
              ● Live Connection
            </span>
            <form action={signOutAction}>
              <button 
                type="submit" 
                className="text-sm text-slate-400 hover:text-white transition-colors bg-transparent border-0 cursor-pointer p-0"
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
