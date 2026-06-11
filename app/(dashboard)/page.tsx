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
      <div className="bg-gradient-to-r from-indigo-900/40 to-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Welcome back to your AI Roadmap!
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Track your coding journey, conquer daily milestones, and visualize your progress through our curriculum cohort.
          </p>
        </div>
        <div>
          <Link href="/roadmap">
            <button className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-indigo-600/20 whitespace-nowrap">
              🗺️ Browse Full Roadmap
            </button>
          </Link>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Current Focus Card */}
        <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>🎯</span> Active Focus
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
              Month {currentMonthNum} • Week {currentWeekNum}
            </span>
          </div>

          <div className="space-y-4 flex-1">
            <h4 className="text-xl font-bold text-white">
              {currentWeekTitle}
            </h4>
            
            {currentWeekProject && (
              <div className="bg-slate-950/50 border border-slate-850 rounded-xl p-4.5">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block mb-1.5">
                  Project Objective
                </span>
                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                  {currentWeekProject}
                </p>
              </div>
            )}

            {/* Week Progress Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-xs font-semibold text-slate-400">
                <span>Week Progress</span>
                <span>{completedTasks}/{totalTasks} Tasks ({completionPercentage}%)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full border border-slate-850/50 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-end">
            <Link href={`/roadmap/${currentMonthNum}/${currentWeekNum}`}>
              <button className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-sm font-semibold rounded-xl transition-all">
                Continue Learning →
              </button>
            </Link>
          </div>
        </div>

        {/* Sidebar Cohort / Quick Stats */}
        <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-6 justify-between">
          <div className="space-y-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <span>📊</span> Progress Snapshot
            </h3>
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 text-center">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block mb-1">
                  Active Month
                </span>
                <span className="text-2xl font-black text-indigo-400">
                  M{currentMonthNum}
                </span>
              </div>
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 text-center">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block mb-1">
                  Active Week
                </span>
                <span className="text-2xl font-black text-emerald-400">
                  W{currentWeekNum}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed text-center px-2">
              Complete the weekly task checklist to trigger calculations and update your milestone badge metrics.
            </p>
          </div>

          <div className="border-t border-slate-850 pt-5">
            <Link href="/progress" className="block text-center text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
              View Cohort Leaderboard & Stats →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
