import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ProgressService } from '@/features/progress/progress.service';
import { ProgressBar } from '@/components/progress/progress-bar';

export default async function AdminDashboardPage() {
  const groupProgress = await ProgressService.getGroupProgress();
  const totalUsers = groupProgress.length;
  const averageProgress = totalUsers > 0 
    ? Math.round(groupProgress.reduce((sum, u) => sum + u.completionRate, 0) / totalUsers)
    : 0;

  // Active users: completed at least one task
  const activeUsers = groupProgress.filter(u => u.completedMilestones > 0).length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
          Overview Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          System health and cohort analytics overview.
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between h-40">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Total Cohort Members
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-indigo-400">{totalUsers}</span>
            <span className="text-xs text-slate-500">users registered</span>
          </div>
          <Link href="/admin/users" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            Manage members &rarr;
          </Link>
        </Card>

        <Card className="p-6 bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between h-40">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Average Completion
          </span>
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-4xl font-black text-emerald-400">{averageProgress}%</span>
              <span className="text-xs text-slate-500">cohort average</span>
            </div>
            <ProgressBar value={averageProgress} showLabel={false} height={5} />
          </div>
        </Card>

        <Card className="p-6 bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl flex flex-col justify-between h-40">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            Active Learners
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black text-amber-400">{activeUsers}</span>
            <span className="text-xs text-slate-500">of {totalUsers} engaged ({totalUsers > 0 ? Math.round(activeUsers/totalUsers*100) : 0}%)</span>
          </div>
          <span className="text-xs text-slate-500 font-medium">Completed at least 1 milestone</span>
        </Card>
      </div>

      {/* Detailed Leaderboard list in Admin Dashboard */}
      <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          🏆 Cohort Standings
        </h2>
        <div className="space-y-4">
          {groupProgress
            .sort((a, b) => b.completionRate - a.completionRate)
            .map((member, idx) => (
              <div key={member.userId} className="flex items-center justify-between border-b border-slate-850 pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-500 bg-slate-950 px-2 py-0.5 border border-slate-800 rounded w-6 text-center">
                    #{idx + 1}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">{member.userName}</span>
                </div>
                <div className="flex items-center gap-4 w-1/2 justify-end">
                  <span className="text-xs font-medium text-slate-400">
                    {member.completedMilestones}/{member.totalMilestones} Tasks
                  </span>
                  <span className="text-sm font-bold text-slate-300 w-12 text-right">
                    {member.completionRate}%
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
