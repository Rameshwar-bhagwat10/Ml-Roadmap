import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { UserService } from '@/features/users/user.service';
import { signOutAction } from '@/app/auth/actions';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const profile = user ? await UserService.getUserById(user.id) : null;
  const displayName = profile?.name || user?.email || 'Admin User';

  return (
    <div className="flex min-h-screen bg-slate-950 text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col fixed h-screen">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span className="bg-indigo-600 px-2 py-0.5 rounded text-sm font-extrabold text-indigo-100 border border-indigo-500/30">Admin</span>
            AI Tracker
          </h2>
        </div>
        <nav className="flex-1 space-y-1">
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <span>📊</span> Overview
          </Link>
          <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <span>👥</span> Users Management
          </Link>
        </nav>
        <div className="pt-6 border-t border-slate-800 text-xs text-slate-500 truncate" title={displayName}>
          Logged in as {displayName} (Admin)
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 pl-64">
        <header className="h-16 border-b border-slate-800 px-8 flex items-center justify-between bg-slate-900/50 backdrop-blur sticky top-0 z-10">
          <h1 className="font-semibold text-lg text-indigo-400">Admin Control Panel</h1>
          <div className="flex items-center gap-4">
            <span className="text-xs text-indigo-400 bg-indigo-950/50 px-2.5 py-1 rounded-full border border-indigo-800/30 font-semibold">
              🛠️ System Maintenance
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
