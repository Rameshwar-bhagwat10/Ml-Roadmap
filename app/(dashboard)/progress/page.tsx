import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { ProgressService } from '@/features/progress/progress.service';
import { RoadmapService } from '@/features/roadmap/roadmap.service';
import { CohortMetricCards } from '@/components/progress/metric-cards';
import { CohortProgressionChart } from '@/components/progress/progression-chart';
import { LeaderboardStanding } from '@/components/progress/leaderboard-standing';

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Determine user role
  const { data: profile } = user ? await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .maybeSingle() : { data: null };
  const isAdmin = profile?.role === 'admin';

  // Load cohort list and analytics
  const groupProgress = await ProgressService.getGroupProgress();
  const metrics = await ProgressService.getGroupMetrics();

  // Load personal metrics if logged in and not admin
  let ownCompletion = null;
  let ownDetailedBreakdown: any[] = [];
  let currentFocusModule: any = null;
  let myRank: number | null = null;
  let activeFocusLink = '/roadmap';

  // Sort cohort list by completionRate descending
  const sortedLeaderboard = [...groupProgress].sort((a, b) => b.completionRate - a.completionRate);
  const cohortSize = groupProgress.length;

  if (user && !isAdmin) {
    try {
      ownCompletion = await ProgressService.getUserCompletion(user.id);
      ownDetailedBreakdown = await ProgressService.getUserDetailedBreakdown(user.id);
      
      currentFocusModule = ownDetailedBreakdown.find(m => m.status === 'In Progress')
        || ownDetailedBreakdown.find(m => m.status === 'Not Started')
        || { title: 'Curriculum Completed!' };

      // Calculate cohort ranking rank
      const myRankIndex = sortedLeaderboard.findIndex(m => m.userId === user.id);
      if (myRankIndex !== -1) {
        myRank = myRankIndex + 1;
      }

      // Resolve first uncompleted roadmap week
      const milestones = await RoadmapService.getMilestones(user.id);
      let foundActive = false;
      for (const milestone of milestones) {
        const mNum = parseInt(milestone.month.split(':')[0].replace(/\D/g, ''), 10);
        for (const w of milestone.weeks) {
          const wNum = parseInt(w.week.replace(/\D/g, ''), 10);
          if (!w.completed && !foundActive) {
            activeFocusLink = `/roadmap/${mNum}/${wNum}`;
            foundActive = true;
          }
        }
      }
    } catch (e) {
      console.error('Failed to load personal progress details:', e);
    }
  }

  // Calculate cohort aggregates
  const totalTasksCompleted = groupProgress.reduce((sum, u) => sum + u.completedMilestones, 0);
  const totalPossibleTasks = groupProgress.reduce((sum, u) => sum + u.totalMilestones, 0);
  const cohortAvg = cohortSize > 0 
    ? Math.round(groupProgress.reduce((sum, u) => sum + u.completionRate, 0) / cohortSize) 
    : 0;
  const activeCohortCount = groupProgress.filter(u => u.completionRate > 0).length;
  const topPerformer = sortedLeaderboard[0] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }} className="animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-indigo-650 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100/40">
            Cohort Tracking Hub
          </span>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mt-2 text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Cohort Progress
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Track study velocity, curriculum milestones, and member standings.</p>
        </div>
      </div>

      {/* Admin Information Mode */}
      {isAdmin && (
        <div className="rounded-[20px] p-5 border border-indigo-100/40 bg-gradient-to-r from-indigo-50/50 via-white to-indigo-50/20 text-indigo-850 text-xs font-semibold flex flex-col gap-1 shadow-[0_4px_20px_rgba(99,102,241,0.02)]">
          <h3 className="font-black text-indigo-700 flex items-center gap-2">
            <span>🛡️</span> Administrator Overview Console
          </h3>
          <p className="text-slate-500 font-bold leading-relaxed">
            You are logged in as an administrator. Your own checkpoints are excluded. Leaderboards display cohort members only.
          </p>
        </div>
      )}

      {/* Top Stats Cards */}
      <CohortMetricCards
        cohortAvg={cohortAvg}
        totalTasksCompleted={totalTasksCompleted}
        totalPossibleTasks={totalPossibleTasks}
        activeCohortCount={activeCohortCount}
        cohortSize={cohortSize}
        isAdmin={isAdmin}
        user={user}
        ownCompletion={ownCompletion}
        currentFocusModule={currentFocusModule}
        myRank={myRank}
        activeFocusLink={activeFocusLink}
        topPerformer={topPerformer}
      />

      {/* Charts & Analytics */}
      <CohortProgressionChart
        metrics={metrics}
        cohortAvg={cohortAvg}
      />

      {/* Interactive Leaderboard standings list */}
      <LeaderboardStanding
        sortedLeaderboard={sortedLeaderboard}
        currentUserId={user?.id}
        isAdmin={isAdmin}
      />
    </div>
  );
}
