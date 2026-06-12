import React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { RoadmapService } from '@/features/roadmap/roadmap.service';
import { RoadmapCard } from '@/components/roadmap/roadmap-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const revalidate = 0; // Disable static caching

export default async function RoadmapPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch milestones
  const milestones = await RoadmapService.getMilestones(user?.id);

  // Flatten weeks list for sequential state check
  const flatWeeksList: any[] = [];
  milestones.forEach((m) => {
    m.weeks.forEach((w) => {
      flatWeeksList.push(w);
    });
  });

  // Calculate unlocked and studying states sequentially (Mon-Sun logic)
  let foundStudying = false;
  flatWeeksList.forEach((w, idx) => {
    const isUnlocked = idx === 0 || flatWeeksList[idx - 1].completed;
    w.isUnlocked = isUnlocked;

    w.isStudying = false;
    if (!w.completed && !foundStudying) {
      w.isStudying = true;
      foundStudying = true;
    }
  });

  // 1. Calculate general stats
  let totalTasks = 0;
  let completedTasksCount = 0;

  // Segment counts
  let notStartedCount = 0;
  let onProgressCount = 0;
  let onReviewCount = 0;
  let completedCount = 0;

  milestones.forEach((m) => {
    m.weeks.forEach((w) => {
      totalTasks += w.tasksCount;
      completedTasksCount += w.completedTasksCount;

      if (w.completed) {
        completedCount += w.tasksCount;
      } else if (w.completedTasksCount > 0) {
        completedCount += w.completedTasksCount;
        const remaining = w.tasksCount - w.completedTasksCount;
        const percent = Math.round((w.completedTasksCount / w.tasksCount) * 100);
        if (percent >= 50) {
          onReviewCount += remaining;
        } else {
          onProgressCount += remaining;
        }
      } else {
        notStartedCount += w.tasksCount;
      }
    });
  });

  const completionPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // 2. Resolve "Resume Course" URL routing
  let resumeUrl = '/roadmap';
  let resumeLabel = 'Start Syllabus';
  let activeWeekTitle = 'Introduction';
  let foundActive = false;

  for (const m of milestones) {
    const monthNum = parseInt(m.month.split(':')[0].replace(/\D/g, ''), 10);
    for (const w of m.weeks) {
      const weekNum = parseInt(w.week.replace(/\D/g, ''), 10);
      if (!w.completed) {
        resumeUrl = `/roadmap/${monthNum}/${weekNum}`;
        resumeLabel = 'Resume Syllabus';
        activeWeekTitle = `Month ${monthNum} Week ${weekNum}`;
        foundActive = true;
        break;
      }
    }
    if (foundActive) break;
  }

  // Fallback if all finished
  if (!foundActive && milestones.length > 0) {
    resumeLabel = 'Review Syllabus';
    activeWeekTitle = 'All Completed!';
  }

  // 3. Dynamic hours spline graph activity
  // Query completion timestamps for the user
  const { data: progressLogs } = await supabase
    .from('progress')
    .select('updated_at')
    .eq('user_id', user?.id)
    .eq('completed', true);

  // Sliding 7-day window ending today
  const dayHours = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
  const dayNames: string[] = [];
  const today = new Date();

  // Create labels for the last 7 days (e.g. Mon, Tue)
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    dayNames.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
  }

  // Populate hour weights based on actual logs
  if (progressLogs) {
    progressLogs.forEach((p) => {
      const date = new Date(p.updated_at);
      const diffTime = today.getTime() - date.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays < 7) {
        const index = 6 - diffDays; // 0 represents 6 days ago, 6 represents today
        dayHours[index] = Math.min(dayHours[index] + 2.0, 12.0); // 2 hours per task completion, cap at 12
      }
    });
  }

  // Active today values (always index 6 in the sliding window)
  const currentDayIndex = 6;
  const activeDayName = dayNames[6];
  const activeDayHours = dayHours[6];

  // Dynamic percentage vs yesterday
  let percentChangeText = 'No change';
  const yesterdayHrs = dayHours[5];
  if (yesterdayHrs > 0) {
    const change = ((activeDayHours - yesterdayHrs) / yesterdayHrs) * 100;
    percentChangeText = `${change >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(change))}% vs yesterday`;
  } else if (activeDayHours > 0) {
    percentChangeText = '▲ 100% vs yesterday';
  } else {
    percentChangeText = '0% vs yesterday';
  }

  // SVG Spline parameters
  const chartWidth = 460;
  const chartHeight = 120;
  const xPadding = 30;
  const yPadding = 15;
  const gridHeight = chartHeight - yPadding * 2;
  const gridWidth = chartWidth - xPadding * 2;
  const maxVal = Math.max(...dayHours, 4.0); // minimum scale limit 4h

  const points = dayHours.map((h, i) => {
    const x = xPadding + (i * gridWidth) / 6;
    const y = yPadding + gridHeight - (h * gridHeight) / maxVal;
    return { x, y, val: h };
  });

  // Smooth Bezier path string
  let splinePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX1 = p0.x + (p1.x - p0.x) / 2;
    const cpY1 = p0.y;
    const cpX2 = p0.x + (p1.x - p0.x) / 2;
    const cpY2 = p1.y;
    splinePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
  }

  // Spline Fill path
  const fillPath = `${splinePath} L ${points[points.length - 1].x} ${chartHeight - yPadding} L ${points[0].x} ${chartHeight - yPadding} Z`;

  // Segment widths
  const notStartedPct = totalTasks > 0 ? (notStartedCount / totalTasks) * 100 : 0;
  const onProgressPct = totalTasks > 0 ? (onProgressCount / totalTasks) * 100 : 0;
  const onReviewPct = totalTasks > 0 ? (onReviewCount / totalTasks) * 100 : 0;
  const completedPct = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

  // 4. Fetch actual attendants from users table
  const { data: usersData } = await supabase
    .from('users')
    .select('name, email')
    .eq('role', 'member')
    .limit(4);

  const { count: totalMembersCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'member');

  // Dynamic avatar gradient
  const getAvatarGrad = (name: string) => {
    const charCodeSum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const grads = [
      'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      'linear-gradient(135deg, #10b981 0%, #047857 100%)',
      'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
      'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)',
      'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
    ];
    return grads[charCodeSum % grads.length];
  };

  const attendants = (usersData || []).map((u) => {
    const name = u.name || u.email || 'Cohort Member';
    const initials = name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
    return {
      initials,
      grad: getAvatarGrad(name)
    };
  });

  const remainingMembers = Math.max(0, (totalMembersCount || 0) - attendants.length);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight" style={{ color: '#1e293b', fontFamily: "'Outfit', sans-serif" }}>
            Roadmap Board
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Follow your structured track, complete daily checklists, and broadcast project targets.
          </p>
        </div>
      </div>

      {/* Grid Dashboard - Top Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Course Progress Circular Indicator */}
        <div className="p-6 rounded-[24px] bg-white border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between h-[275px] transition-all hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
          <div className="flex justify-between items-center pb-3 border-b border-slate-50">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <span>📖</span> Course Progress
            </span>
            <span className="text-[9px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Cohort 1
            </span>
          </div>

          <div className="flex items-center gap-5 py-3">
            {/* Circular Gauge */}
            <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <defs>
                  <linearGradient id="circleProgressGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#818cf8" />
                  </linearGradient>
                </defs>
                <path
                  className="text-slate-100"
                  strokeWidth="3.2"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="transition-all duration-700"
                  strokeWidth="3.2"
                  strokeDasharray={`${completionPercent}, 100`}
                  strokeLinecap="round"
                  stroke="url(#circleProgressGrad)"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-base font-black text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  {completionPercent}%
                </span>
              </div>
            </div>

            <div className="space-y-1 min-w-0">
              <h4 className="text-xs font-bold text-slate-700 truncate leading-snug">DevRoadmap Master Track</h4>
              <div className="inline-block bg-indigo-50/50 border border-indigo-100/50 text-indigo-600 rounded-full px-2 py-0.5 mt-1 text-[9px] font-extrabold uppercase">
                Active Week
              </div>
              <p className="text-[10px] text-slate-500 font-semibold truncate mt-0.5 leading-snug">
                Target: <span className="text-indigo-600 font-bold">{activeWeekTitle}</span>
              </p>
            </div>
          </div>

          <Link href={resumeUrl} className="w-full mt-1">
            <button className="w-full py-2.5 font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-colors border-0 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm">
              {resumeLabel} &rarr;
            </button>
          </Link>
        </div>

        {/* Card 2: Current Total Segmented Progress */}
        <div className="p-6 rounded-[24px] bg-white border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between h-[275px] transition-all hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
          <div className="flex justify-between items-center pb-3 border-b border-slate-50">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <span>📊</span> Task Allocation
            </span>
            <span className="text-[10px] font-extrabold text-slate-600 bg-slate-50 border border-slate-200/60 px-2.5 py-0.5 rounded-full">
              {totalTasks} Tasks
            </span>
          </div>

          <div className="py-2 space-y-3">
            {/* Segmented Progress Bar */}
            <div className="w-full h-3 rounded-full overflow-hidden bg-slate-50 flex p-[1.5px] border border-slate-100/80">
              {completedPct > 0 && (
                <div 
                  className="h-full bg-emerald-400 rounded-l-full" 
                  style={{ width: `${completedPct}%`, transition: 'width 0.5s' }}
                  title={`Completed: ${completedPct.toFixed(0)}%`}
                />
              )}
              {onReviewPct > 0 && (
                <div 
                  className="h-full bg-amber-400" 
                  style={{ width: `${onReviewPct}%`, transition: 'width 0.5s' }}
                  title={`On Review: ${onReviewPct.toFixed(0)}%`}
                />
              )}
              {onProgressPct > 0 && (
                <div 
                  className="h-full bg-indigo-400" 
                  style={{ width: `${onProgressPct}%`, transition: 'width 0.5s' }}
                  title={`On Progress: ${onProgressPct.toFixed(0)}%`}
                />
              )}
              {notStartedPct > 0 && (
                <div 
                  className="h-full bg-sky-200 rounded-r-full" 
                  style={{ width: `${notStartedPct}%`, transition: 'width 0.5s' }}
                  title={`Not Started: ${notStartedPct.toFixed(0)}%`}
                />
              )}
            </div>

            {/* List Row Legend */}
            <div className="bg-slate-50/50 p-2.5 rounded-2xl border border-slate-100/50 grid grid-cols-2 gap-x-3 gap-y-1.5">
              <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-300" />
                  Not started
                </span>
                <span className="font-extrabold text-slate-700">{notStartedCount}</span>
              </div>
              <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  In Progress
                </span>
                <span className="font-extrabold text-slate-700">{onProgressCount}</span>
              </div>
              <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  On Review
                </span>
                <span className="font-extrabold text-slate-700">{onReviewCount}</span>
              </div>
              <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Completed
                </span>
                <span className="font-extrabold text-slate-700">{completedCount}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-50 pt-2.5 flex items-center justify-between">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Attending track:</span>
            <div className="flex -space-x-1.5 overflow-hidden">
              {attendants.map((a, i) => (
                <div 
                  key={i} 
                  style={{ background: a.grad }}
                  className="w-5 h-5 rounded-full border border-white flex items-center justify-center text-[8px] font-bold text-white shadow-sm"
                >
                  {a.initials}
                </div>
              ))}
              {remainingMembers > 0 && (
                <div className="w-5 h-5 rounded-full bg-slate-100 border border-white flex items-center justify-center text-[7px] font-bold text-slate-500 shadow-sm">
                  +{remainingMembers}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card 3: Today Total Time Spline Chart */}
        <div className="p-6 rounded-[24px] bg-white border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.015)] flex flex-col justify-between h-[275px] overflow-hidden transition-all hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
            <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
              <span>📈</span> Practice Velocity
            </span>
            <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-100/40 px-2.5 py-0.5 rounded-full flex items-center gap-0.5">
              {percentChangeText}
            </span>
          </div>

          <div className="space-y-0.5 py-1">
            <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Activity stats</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-black text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>
                {activeDayHours.toFixed(1)} Hours
              </span>
              <span className="text-[9px] text-slate-400 font-bold uppercase">today ({activeDayName})</span>
            </div>
          </div>

          {/* SVG Line Graph */}
          <div className="relative h-24 w-full mt-1">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid lines */}
              <line x1={xPadding} y1={yPadding} x2={chartWidth - xPadding} y2={yPadding} stroke="#f8fafc" strokeWidth="1" strokeDasharray="3,3" />
              <line x1={xPadding} y1={yPadding + gridHeight / 2} x2={chartWidth - xPadding} y2={yPadding + gridHeight / 2} stroke="#f8fafc" strokeWidth="1" strokeDasharray="3,3" />
              <line x1={xPadding} y1={chartHeight - yPadding} x2={chartWidth - xPadding} y2={chartHeight - yPadding} stroke="#f1f5f9" strokeWidth="1" />

              {/* Gradient Area Fill */}
              <path d={fillPath} fill="url(#purpleGlow)" />

              {/* Dotted target marker for Saturday / Today */}
              <line 
                x1={points[currentDayIndex].x} 
                y1={points[currentDayIndex].y} 
                x2={points[currentDayIndex].x} 
                y2={chartHeight - yPadding} 
                stroke="#818cf8" 
                strokeWidth="1" 
                strokeDasharray="2,2" 
              />

              {/* Spline Path */}
              <path d={splinePath} fill="none" stroke="#6366f1" strokeWidth="2.2" strokeLinecap="round" />

              {/* Circles and Values */}
              {points.map((p, idx) => {
                const isActive = idx === currentDayIndex;
                return (
                  <g key={idx}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 4.5 : 2.5}
                      fill={isActive ? '#ffffff' : '#6366f1'}
                      stroke="#6366f1"
                      strokeWidth={isActive ? 2.5 : 1.5}
                      className="cursor-pointer transition-all hover:r-5"
                    />
                    {isActive && (
                      <g>
                        <rect 
                          x={p.x - 42} 
                          y={p.y - 24} 
                          width="84" 
                          height="16" 
                          rx="8" 
                          fill="#1e293b" 
                        />
                        <text 
                          x={p.x} 
                          y={p.y - 13} 
                          fill="#ffffff" 
                          fontSize="8" 
                          fontWeight="800" 
                          textAnchor="middle"
                        >
                          {dayNames[idx].slice(0,3)}: {p.val.toFixed(1)}h
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Weekday Axis */}
          <div className="flex justify-between px-6 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mt-1.5 pb-0.5">
            {dayNames.map((dName, idx) => (
              <span key={idx}>{dName}</span>
            ))}
          </div>
        </div>

      </div>

      {/* Curriculum listing sections */}
      <div className="space-y-14 pt-4">
        {milestones.map((m) => {
          const parts = m.month.split(': ');
          const monthLabel = parts[0] || 'Month';
          const monthClean = parts[1] || m.month;
          return (
            <div key={m.month} className="space-y-6">
              {/* Premium Month Heading Banner */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 mt-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 flex-shrink-0 animate-pulse" />
                    <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-md uppercase tracking-widest select-none">
                      {monthLabel}
                    </span>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight mt-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    {monthClean}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl self-start md:self-center">
                  <span>📅</span> {m.weeks.length} Weeks Curriculum
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {m.weeks.map((w) => (
                  <RoadmapCard
                    key={w.week}
                    month={m.month}
                    week={w.week}
                    title={w.title}
                    completed={w.completed}
                    tasksCount={w.tasksCount}
                    completedTasksCount={w.completedTasksCount}
                    isUnlocked={w.isUnlocked}
                    isStudying={w.isStudying}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
