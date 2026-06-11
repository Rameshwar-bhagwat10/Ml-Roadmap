import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { RoadmapService } from '@/features/roadmap/roadmap.service';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  // Get all milestones with completion counts
  const milestones = await RoadmapService.getMilestones(user?.id);
  
  // Find the current active week: the first one that is NOT completed
  let currentMonthNum = 1;
  let currentWeekNum = 1;
  let currentWeekTitle = 'Introduction';
  let currentWeekProject = '';
  let totalTasks = 0;
  let completedTasks = 0;
  let foundActive = false;

  for (const milestone of milestones) {
    const mNum = parseInt(milestone.month.split(':')[0].replace(/\D/g, ''), 10);
    for (const w of milestone.weeks) {
      const wNum = parseInt(w.week.replace(/\D/g, ''), 10);
      if (!w.completed && !foundActive) {
        currentMonthNum = mNum;
        currentWeekNum = wNum;
        currentWeekTitle = w.title;
        totalTasks = w.tasksCount;
        completedTasks = w.completedTasksCount;
        foundActive = true;
      }
    }
  }

  // Fallback if all completed or none found
  if (!foundActive && milestones.length > 0) {
    const lastMilestone = milestones[milestones.length - 1];
    const lastMonthNum = parseInt(lastMilestone.month.split(':')[0].replace(/\D/g, ''), 10);
    if (lastMilestone.weeks.length > 0) {
      const lastW = lastMilestone.weeks[lastMilestone.weeks.length - 1];
      const lastWNum = parseInt(lastW.week.replace(/\D/g, ''), 10);
      currentMonthNum = lastMonthNum;
      currentWeekNum = lastWNum;
      currentWeekTitle = lastW.title;
      totalTasks = lastW.tasksCount;
      completedTasks = lastW.completedTasksCount;
    }
  }

  // Fetch project description of the current week from the metadata table
  if (foundActive || milestones.length > 0) {
    try {
      const weekDetail = await RoadmapService.getWeekDetail(
        `month-${currentMonthNum}`, 
        `week-${currentWeekNum}`, 
        user?.id
      );
      if (weekDetail) {
        currentWeekProject = weekDetail.project || '';
      }
    } catch (e) {
      console.error('Failed to load active week project details:', e);
    }
  }

  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Hero */}
      <div className="rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6" style={{ background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.06) 0%, rgba(99, 102, 241, 0.04) 50%, rgba(139, 92, 246, 0.03) 100%)', border: '1px solid rgba(79, 70, 229, 0.12)', boxShadow: 'var(--shadow-sm)' }}>
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Welcome back to your AI Roadmap!
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Track your coding journey, conquer daily milestones, and visualize your progress through our curriculum cohort.
          </p>
        </div>
        <div>
          <Link href="/roadmap">
            <button className="px-5 py-3 font-semibold text-sm rounded-xl transition-all whitespace-nowrap" style={{ background: 'var(--primary)', color: 'var(--text-on-accent)', boxShadow: 'var(--shadow-md)' }}>
              🗺️ Browse Full Roadmap
            </button>
          </Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Current Focus Card */}
        <div className="lg:col-span-2 rounded-2xl p-6 flex flex-col gap-6" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div className="flex items-center justify-between pb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <span>🎯</span> Active Focus
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid rgba(79, 70, 229, 0.15)' }}>
              Month {currentMonthNum} • Week {currentWeekNum}
            </span>
          </div>

          <div className="space-y-4 flex-1">
            <h4 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {currentWeekTitle}
            </h4>
            
            {currentWeekProject && (
              <div className="rounded-xl p-4" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
                <span className="text-[10px] font-extrabold uppercase tracking-widest block mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Project Objective
                </span>
                <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {currentWeekProject}
                </p>
              </div>
            )}

            {/* Week Progress Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                <span>Week Progress</span>
                <span>{completedTasks}/{totalTasks} Tasks ({completionPercentage}%)</span>
              </div>
              <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-inset)' }}>
                <div
                  className="h-full transition-all duration-500 rounded-full"
                  style={{ width: `${completionPercentage}%`, background: 'var(--grad-primary)' }}
                ></div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end" style={{ borderTop: '1px solid var(--border-color)' }}>
            <Link href={`/roadmap/${currentMonthNum}/${currentWeekNum}`}>
              <button className="px-5 py-2.5 text-sm font-semibold rounded-xl transition-all" style={{ background: 'var(--bg-inset)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                Continue Learning →
              </button>
            </Link>
          </div>
        </div>

        {/* Sidebar Cohort / Quick Stats */}
        <div className="rounded-2xl p-6 flex flex-col gap-6 justify-between" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
          <div className="space-y-5">
            <h3 className="text-base font-bold flex items-center gap-2 pb-3" style={{ color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' }}>
              <span>📊</span> Progress Snapshot
            </h3>
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
                <span className="text-[10px] font-extrabold uppercase tracking-widest block mb-1" style={{ color: 'var(--text-muted)' }}>
                  Active Month
                </span>
                <span className="text-2xl font-black" style={{ color: 'var(--primary)' }}>
                  M{currentMonthNum}
                </span>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
                <span className="text-[10px] font-extrabold uppercase tracking-widest block mb-1" style={{ color: 'var(--text-muted)' }}>
                  Active Week
                </span>
                <span className="text-2xl font-black" style={{ color: 'var(--success)' }}>
                  W{currentWeekNum}
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-center px-2" style={{ color: 'var(--text-muted)' }}>
              Complete the weekly task checklist to trigger calculations and update your milestone badge metrics.
            </p>
          </div>

          <div className="pt-5" style={{ borderTop: '1px solid var(--border-color)' }}>
            <Link href="/progress" className="block text-center text-xs font-semibold transition-colors" style={{ color: 'var(--primary)' }}>
              View Cohort Leaderboard & Stats →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
