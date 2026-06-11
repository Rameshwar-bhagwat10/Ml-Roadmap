import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { WeekHeader } from '@/components/roadmap/WeekHeader';
import { WeekPracticeCurriculum } from '@/components/roadmap/WeekPracticeCurriculum';
import { RoadmapService } from '@/features/roadmap/roadmap.service';
import { createClient } from '@/lib/supabase/server';
import { ProgressService } from '@/features/progress/progress.service';

interface PageProps {
  params: Promise<{
    month: string;
    week: string;
  }>;
}

export default async function WeekPage({ params }: PageProps) {
  const { month: monthStr, week: weekStr } = await params;
  const month = parseInt(monthStr, 10);
  const week = parseInt(weekStr, 10);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const initialProgressMap: Record<string, boolean> = {};

  if (user) {
    try {
      const progressList = await ProgressService.getUserProgress(user.id);
      progressList.forEach((p) => {
        initialProgressMap[p.task_id] = p.completed;
      });
    } catch (e) {
      console.error('Failed to load user progress:', e);
    }
  }

  if (isNaN(month) || isNaN(week) || month <= 0 || week <= 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <span className="text-3xl">⚠️</span>
        <h2 className="text-xl font-bold text-white mt-4">Invalid Parameters</h2>
        <p className="text-sm text-slate-400 mt-2">The requested month or week parameter is not a valid number.</p>
        <Link href="/roadmap" className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
          Back to Roadmap
        </Link>
      </div>
    );
  }

  // Fetch the week tasks and metadata from our internal API endpoint
  let data: any = null;
  let errorMsg: string | null = null;

  try {
    const headersList = await headers();
    const host = headersList.get('host') || 'localhost:3000';
    const protocol = host.includes('localhost') || host.includes('127.0.0.1') ? 'http' : 'https';

    const res = await fetch(`${protocol}://${host}/api/tasks?month=${month}&week=${week}`, {
      headers: {
        cookie: headersList.get('cookie') || '',
      },
      next: { revalidate: 0 } // Disable caching to fetch live data
    });

    if (!res.ok) {
      if (res.status === 404) {
        data = null;
      } else {
        errorMsg = `API returned error status: ${res.status}`;
      }
    } else {
      data = await res.json();
    }
  } catch (err: any) {
    errorMsg = err.message || 'Failed to fetch tasks';
  }

  // Determine dynamic Previous and Next week routes
  let prevWeek: { month: number; week: number } | null = null;
  let nextWeek: { month: number; week: number } | null = null;

  try {
    const milestones = await RoadmapService.getMilestones();
    const allWeeks: { month: number; week: number }[] = [];
    milestones.forEach(m => {
      const mNum = parseInt(m.month.split(':')[0].replace(/\D/g, ''), 10);
      m.weeks.forEach(w => {
        const wNum = parseInt(w.week.replace(/\D/g, ''), 10);
        allWeeks.push({ month: mNum, week: wNum });
      });
    });

    const currentIndex = allWeeks.findIndex(item => item.month === month && item.week === week);
    if (currentIndex !== -1) {
      prevWeek = currentIndex > 0 ? allWeeks[currentIndex - 1] : null;
      nextWeek = currentIndex < allWeeks.length - 1 ? allWeeks[currentIndex + 1] : null;
    }
  } catch (e) {
    console.error('Error resolving week navigation routes:', e);
  }

  if (errorMsg) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <span className="text-3xl">❌</span>
        <h2 className="text-xl font-bold text-white mt-4">Something went wrong</h2>
        <p className="text-sm text-red-400 mt-2">{errorMsg}</p>
        <Link href="/roadmap" className="mt-6 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors">
          Back to Roadmap
        </Link>
      </div>
    );
  }

  if (!data || !data.days || data.days.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <span className="text-3xl">📭</span>
        <h2 className="text-xl font-bold text-white mt-4">No tasks found</h2>
        <p className="text-sm text-slate-400 mt-2">There is no practice curriculum scheduled for Month {month} Week {week}.</p>
        <Link href="/roadmap" className="mt-6 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors">
          Back to Roadmap
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Navigation & Back Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/roadmap"
          className="text-xs font-semibold text-slate-400 hover:text-indigo-400 transition-colors flex items-center gap-1.5"
        >
          <span>←</span> Back to Roadmap List
        </Link>

        {/* Previous / Next buttons */}
        <div className="flex items-center gap-2">
          {prevWeek ? (
            <Link
              href={`/roadmap/${prevWeek.month}/${prevWeek.week}`}
              className="text-xs font-semibold bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 px-3.5 py-2 rounded-lg transition-colors"
            >
              ← Previous Week
            </Link>
          ) : (
            <button
              disabled
              className="text-xs font-semibold bg-slate-900/20 border border-slate-800/40 text-slate-600 px-3.5 py-2 rounded-lg cursor-not-allowed"
            >
              ← Previous Week
            </button>
          )}

          {nextWeek ? (
            <Link
              href={`/roadmap/${nextWeek.month}/${nextWeek.week}`}
              className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg transition-colors"
            >
              Next Week →
            </Link>
          ) : (
            <button
              disabled
              className="text-xs font-semibold bg-slate-900/20 border border-slate-800/40 text-slate-600 px-3.5 py-2 rounded-lg cursor-not-allowed"
            >
              Next Week →
            </button>
          )}
        </div>
      </div>

      {/* Week Header Metadata Card */}
      <WeekHeader
        month={data.month}
        week={data.week}
        topics={data.topics}
        tools={data.tools}
        project={data.project}
        tip={data.tip}
      />

      {/* Daily Practice Checklist */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          📅 Weekly Schedule
        </h2>
        <WeekPracticeCurriculum days={data.days} initialProgressMap={initialProgressMap} />
      </div>
    </div>
  );
}
