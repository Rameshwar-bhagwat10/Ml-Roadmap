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

  // Calculate global statistics from real milestones data
  let globalTotal = 0;
  let globalCompleted = 0;
  milestones.forEach(m => {
    m.weeks.forEach(w => {
      globalTotal += w.tasksCount;
      globalCompleted += w.completedTasksCount;
    });
  });

  const globalCompletionPercentage = globalTotal > 0 ? Math.round((globalCompleted / globalTotal) * 100) : 0;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const displayName = user?.email?.split('@')[0] || 'Developer';

  // Calculate actual Monthly progress rates for the Spline Curve Chart
  const monthProgress = milestones.map(m => {
    const monthNum = parseInt(m.month.split(':')[0].replace(/\D/g, ''), 10);
    let total = 0;
    let completed = 0;
    m.weeks.forEach(w => {
      total += w.tasksCount;
      completed += w.completedTasksCount;
    });
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      monthNum,
      percent
    };
  });

  // Safe Month percentages for SVG points
  const p1 = monthProgress[0]?.percent || 0;
  const p2 = monthProgress[1]?.percent || 0;
  const p3 = monthProgress[2]?.percent || 0;
  const p4 = monthProgress[3]?.percent || 0;

  // Convert percentages (0 to 100) into SVG Y coordinates (180 baseline to 30 top)
  const yRange = 150; // 180 - 30
  const y1 = 180 - (p1 / 100) * yRange;
  const y2 = 180 - (p2 / 100) * yRange;
  const y3 = 180 - (p3 / 100) * yRange;
  const y4 = 180 - (p4 / 100) * yRange;
  const yNow = 180 - (globalCompletionPercentage / 100) * yRange;

  // Calculate relative completed weights for Skill Distribution Donut chart
  const m1Completed = milestones[0]?.weeks.reduce((acc, w) => acc + w.completedTasksCount, 0) || 0;
  const m2Completed = milestones[1]?.weeks.reduce((acc, w) => acc + w.completedTasksCount, 0) || 0;
  const m3Completed = milestones[2]?.weeks.reduce((acc, w) => acc + w.completedTasksCount, 0) || 0;
  const m4Completed = milestones[3]?.weeks.reduce((acc, w) => acc + w.completedTasksCount, 0) || 0;

  const m1Total = milestones[0]?.weeks.reduce((acc, w) => acc + w.tasksCount, 0) || 0;
  const m2Total = milestones[1]?.weeks.reduce((acc, w) => acc + w.tasksCount, 0) || 0;
  const m3Total = milestones[2]?.weeks.reduce((acc, w) => acc + w.tasksCount, 0) || 0;
  const m4Total = milestones[3]?.weeks.reduce((acc, w) => acc + w.tasksCount, 0) || 0;

  const pythonPercent = m1Total > 0 ? Math.round((m1Completed / m1Total) * 100) : 0;
  const mathPercent = m2Total > 0 ? Math.round((m2Completed / m2Total) * 100) : 0;
  const mlPercent = m3Total > 0 ? Math.round((m3Completed / m3Total) * 100) : 0;
  const nnPercent = m4Total > 0 ? Math.round((m4Completed / m4Total) * 100) : 0;

  // Calculate real Study Streak from progress log timestamps
  let currentStreak = 0;
  let activeDaysCount = 0;
  
  if (user?.id) {
    try {
      const { data: progressLogs } = await supabase
        .from('progress')
        .select('updated_at')
        .eq('user_id', user.id)
        .eq('completed', true);

      const logDates = (progressLogs || [])
        .map(log => log.updated_at ? log.updated_at.split('T')[0] : null)
        .filter(Boolean) as string[];

      const uniqueDates = Array.from(new Set(logDates)).sort();
      activeDaysCount = uniqueDates.length;

      if (uniqueDates.length > 0) {
        const todayStr = new Date().toISOString().split('T')[0];
        const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        
        const hasToday = uniqueDates.includes(todayStr);
        const hasYesterday = uniqueDates.includes(yesterdayStr);
        
        if (hasToday || hasYesterday) {
          currentStreak = 1;
          let checkDate = new Date(hasToday ? Date.now() : Date.now() - 86400000);
          
          while (true) {
            checkDate.setDate(checkDate.getDate() - 1);
            const dateStr = checkDate.toISOString().split('T')[0];
            if (uniqueDates.includes(dateStr)) {
              currentStreak++;
            } else {
              break;
            }
          }
        }
      }
    } catch (e) {
      console.error('Failed to calculate user study streak:', e);
    }
  }

  // Generate dynamic stroke metrics for Donut chart representation based on actual task percentages
  const donutTotal = (pythonPercent + mathPercent + mlPercent + nnPercent) || 100;
  const d1 = Math.round((pythonPercent / donutTotal) * 100);
  const d2 = Math.round((mathPercent / donutTotal) * 100);
  const d3 = Math.round((mlPercent / donutTotal) * 100);
  const d4 = Math.round((nnPercent / donutTotal) * 100);

  // Calculate Dash Offset positions for SVG concentric donut rings
  const offset1 = 100;
  const offset2 = 100 - d1;
  const offset3 = 100 - d1 - d2;
  const offset4 = 100 - d1 - d2 - d3;

  return (
    <div className="space-y-8 animate-card-enter">
      {/* Welcome Hero Banner (Reference Image 4 / PBD) */}
      <div 
        className="rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden" 
        style={{ 
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', 
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)'
        }}
      >
        {/* Subtle decorative background shapes */}
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '20%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div className="space-y-3 max-w-xl z-10">
          <span 
            className="text-[0.72rem] font-bold px-3 py-1 rounded-full uppercase tracking-wider text-indigo-300"
            style={{ background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.2)' }}
          >
            Curriculum Roadmap Cohort
          </span>
          <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Welcome back, {displayName}!
          </h2>
          <p className="text-[0.9rem] leading-relaxed text-slate-400">
            Your personal curriculum progress is at {globalCompletionPercentage}%. Keep up the velocity to complete your target milestones and access leaderboard highlights.
          </p>
        </div>
        <div className="flex gap-3 z-10 flex-shrink-0">
          <Link href={`/roadmap/${currentMonthNum}/${currentWeekNum}`}>
            <button 
              className="px-5 py-3 font-semibold text-xs rounded-xl transition-all whitespace-nowrap bg-white text-slate-900 hover:bg-slate-100 cursor-pointer border-0"
              style={{ boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}
            >
              Resume Learning
            </button>
          </Link>
          <Link href="/roadmap">
            <button 
              className="px-5 py-3 font-semibold text-xs rounded-xl transition-all whitespace-nowrap bg-slate-800 text-white hover:bg-slate-700 cursor-pointer border border-slate-700"
            >
              Full Curriculum
            </button>
          </Link>
        </div>
      </div>

      {/* Dynamic Grid Row - (Reference Image 1 / muudy & Reference Image 5 / Rixom) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 - Overall Completion */}
        <div 
          className="rounded-2xl p-5 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', boxShadow: '0 8px 20px -6px rgba(79, 70, 229, 0.3)' }}
        >
          <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.15 }}>
            <svg width="80" height="80" fill="white" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-100 opacity-90">Overall Completion</span>
          <h3 className="text-3xl font-black mt-2 mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {globalCompletionPercentage}%
          </h3>
          <p className="text-xs text-indigo-100 font-medium">{globalCompleted} of {globalTotal} tasks completed</p>
          <div className="w-full h-1.5 bg-white/20 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${globalCompletionPercentage}%` }} />
          </div>
        </div>

        {/* Card 2 - Active Target */}
        <div 
          className="rounded-2xl p-5 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', boxShadow: '0 8px 20px -6px rgba(245, 158, 11, 0.3)' }}
        >
          <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.15 }}>
            <svg width="80" height="80" fill="white" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2zm0 3.99L19.53 19H4.47L12 5.99z"/></svg>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-50 opacity-90">Active Module</span>
          <h3 className="text-2xl font-black mt-2.5 mb-1.5 truncate" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Month {currentMonthNum} W{currentWeekNum}
          </h3>
          <p className="text-xs text-amber-50 truncate font-medium" title={currentWeekTitle}>{currentWeekTitle}</p>
          <div className="mt-3.5 flex gap-1">
            <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-bold">ACTIVE</span>
            <span className="text-[9px] bg-white/10 px-2 py-0.5 rounded-full font-bold">CORE</span>
          </div>
        </div>

        {/* Card 3 - Week Focus */}
        <div 
          className="rounded-2xl p-5 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', boxShadow: '0 8px 20px -6px rgba(6, 182, 212, 0.3)' }}
        >
          <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.15 }}>
            <svg width="80" height="80" fill="white" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-50 opacity-90">Week Progress</span>
          <h3 className="text-3xl font-black mt-2 mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {completionPercentage}%
          </h3>
          <p className="text-xs text-cyan-50 font-medium">{completedTasks} of {totalTasks} tasks done</p>
          <div className="w-full h-1.5 bg-white/20 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${completionPercentage}%` }} />
          </div>
        </div>

        {/* Card 4 - Study Streak */}
        <div 
          className="rounded-2xl p-5 text-white relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 8px 20px -6px rgba(16, 185, 129, 0.3)' }}
        >
          <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.15 }}>
            <svg width="80" height="80" fill="white" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-50 opacity-90">Study Streak</span>
          <h3 className="text-3xl font-black mt-2 mb-1" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {currentStreak === 0 ? "0 Days" : `${currentStreak} Day${currentStreak === 1 ? '' : 's'}`}
          </h3>
          <p className="text-xs text-emerald-50 font-medium">
            {activeDaysCount === 0 ? "Start your first task" : `${activeDaysCount} total active study days`}
          </p>
          <div className="mt-4 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${currentStreak > 0 ? 'bg-emerald-300 animate-pulse' : 'bg-emerald-100/50'}`} />
            <span className="text-[10px] font-bold tracking-tight text-emerald-100">
              {currentStreak > 0 ? 'STREAK MULTIPLIER ON' : 'NO ACTIVE STREAK'}
            </span>
          </div>
        </div>
      </div>

      {/* Dashboard Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Curve Chart and Active Module Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Custom SVG Learning Curve Spline Chart (Reference Image 3 / atlass & Reference Image 5 / Rixom) */}
          <div 
            className="bg-white rounded-3xl p-6 border border-slate-200/80"
            style={{ boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.02)' }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-[1.1rem] font-bold text-slate-900 flex items-center gap-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  <span className="text-indigo-600">📈</span> Learning Velocity Curve
                </h3>
                <p className="text-xs text-slate-400">Real-time study accomplishments plotted across milestones</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <span className="text-xs font-semibold text-slate-500">Your Activity Rate</span>
              </div>
            </div>

            {/* SVG Rendered Curve Chart using Real percentages */}
            <div className="w-full relative overflow-hidden" style={{ height: '230px' }}>
              <svg className="w-full h-full" viewBox="0 0 700 220" preserveAspectRatio="none">
                {/* Defs for gradients */}
                <defs>
                  <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="chart-stroke-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#818cf8" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid lines */}
                <line x1="50" y1="30" x2="670" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="50" y1="80" x2="670" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="50" y1="130" x2="670" y2="130" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="50" y1="180" x2="670" y2="180" stroke="#f1f5f9" strokeWidth="1" />

                {/* Y Axis Labels */}
                <text x="25" y="34" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">100%</text>
                <text x="25" y="84" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">60%</text>
                <text x="25" y="134" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">30%</text>
                <text x="25" y="184" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">0%</text>

                {/* Gradient area underneath spline curve (dynamically calculated paths) */}
                <path 
                  d={`M 50 ${y1} C 120 ${y1}, 130 ${y2}, 200 ${y2} C 280 ${y2}, 280 ${y3}, 360 ${y3} C 440 ${y3}, 440 ${y4}, 520 ${y4} C 600 ${y4}, 600 ${yNow}, 670 ${yNow} L 670 180 L 50 180 Z`} 
                  fill="url(#chart-area-grad)"
                />

                {/* Main Curve Line (dynamically calculated paths) */}
                <path 
                  d={`M 50 ${y1} C 120 ${y1}, 130 ${y2}, 200 ${y2} C 280 ${y2}, 280 ${y3}, 360 ${y3} C 440 ${y3}, 440 ${y4}, 520 ${y4} C 600 ${y4}, 600 ${yNow}, 670 ${yNow}`} 
                  fill="none" 
                  stroke="url(#chart-stroke-grad)" 
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Data Points / Intersections mapped to real percentages */}
                <circle cx="50" cy={y1} r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
                <circle cx="200" cy={y2} r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
                <circle cx="360" cy={y3} r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="2" />
                <circle cx="520" cy={y4} r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="2" />
                <circle cx="670" cy={yNow} r="6" fill="#818cf8" stroke="#ffffff" strokeWidth="2.5" />

                {/* Text dates */}
                <text x="50" y="208" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">Month 1</text>
                <text x="200" y="208" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">Month 2</text>
                <text x="360" y="208" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">Month 3</text>
                <text x="520" y="208" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">Month 4</text>
                <text x="670" y="208" fill="#94a3b8" fontSize="10" fontWeight="600" textAnchor="middle">Now</text>
              </svg>

              {/* Floating Tooltip Indicator (Reference Image 5 / Rixom style) */}
              <div 
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '36px',
                  padding: '6px 12px',
                  background: '#1e293b',
                  color: '#ffffff',
                  borderRadius: '8px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                Current Rate: {globalCompletionPercentage}% Complete
              </div>
            </div>
          </div>

          {/* Active Objective focus module */}
          <div 
            className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-5"
            style={{ boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.02)' }}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎯</span>
                <h3 className="text-[1.1rem] font-bold text-slate-900" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  Active Focus Milestone
                </h3>
              </div>
              <span 
                className="text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider" 
                style={{ background: 'rgba(245, 158, 11, 0.08)', color: '#d97706', border: '1px solid rgba(245, 158, 11, 0.15)' }}
              >
                Month {currentMonthNum} • Week {currentWeekNum}
              </span>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-bold text-slate-800">
                {currentWeekTitle}
              </h4>
              
              {currentWeekProject ? (
                <div className="rounded-2xl p-4 bg-slate-50 border border-slate-100 relative overflow-hidden">
                  <div style={{ position: 'absolute', right: '12px', top: '12px', opacity: 0.04 }}>
                    <svg width="60" height="60" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-1 text-slate-400">
                    Syllabus Project Objective
                  </span>
                  <p className="text-[0.88rem] leading-relaxed font-semibold text-slate-600">
                    {currentWeekProject}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No specific syllabus project objectives documented for this milestone week.</p>
              )}

              {/* Week Checklist Snapshot */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs font-semibold text-slate-400">
                  <span>Weekly Objective Checklist</span>
                  <span className="text-indigo-600 font-bold">{completedTasks}/{totalTasks} Tasks ({completionPercentage}%)</span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500 bg-indigo-500"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-between items-center border-t border-slate-100">
              <span className="text-[0.68rem] text-slate-400 font-semibold uppercase">Status: In Progress</span>
              <Link href={`/roadmap/${currentMonthNum}/${currentWeekNum}`}>
                <button 
                  className="px-5 py-2.5 text-xs font-bold rounded-xl transition-all hover:bg-slate-100 cursor-pointer border border-slate-200 bg-white text-slate-700"
                >
                  Start Weekly Checklists →
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column - Skill Donut Chart and Curriculum Calendar Timeline */}
        <div className="space-y-8">
          {/* Skill Distribution Donut Chart (Reference Image 1 / muudy & Reference Image 4 / PBD) */}
          <div 
            className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-6"
            style={{ boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.02)' }}
          >
            <div>
              <h3 className="text-[1.1rem] font-bold text-slate-900 flex items-center gap-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                <span>🎯</span> Skill Breakdown
              </h3>
              <p className="text-xs text-slate-400">Core engineering focus areas distribution</p>
            </div>

            {/* SVG Donut Chart representation mapped dynamically to completed weights */}
            <div className="flex justify-center items-center py-2">
              <div className="relative" style={{ width: '130px', height: '130px' }}>
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  {/* Empty base circle track */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="4.2" />

                  {/* Segment 1: Python (d1) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="4.2" 
                    strokeDasharray={`${d1} ${100 - d1}`} 
                    strokeDashoffset={`${offset1}`} 
                  />
                  {/* Segment 2: Math & Stats (d2) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="4.2" 
                    strokeDasharray={`${d2} ${100 - d2}`} 
                    strokeDashoffset={`${offset2}`} 
                  />
                  {/* Segment 3: ML Algorithms (d3) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="#f59e0b" 
                    strokeWidth="4.2" 
                    strokeDasharray={`${d3} ${100 - d3}`} 
                    strokeDashoffset={`${offset3}`} 
                  />
                  {/* Segment 4: Neural Networks (d4) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="#06b6d4" 
                    strokeWidth="4.2" 
                    strokeDasharray={`${d4} ${100 - d4}`} 
                    strokeDashoffset={`${offset4}`} 
                  />
                </svg>
                {/* Centered overall metric text */}
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.15 }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#1e293b', fontFamily: "'Outfit', sans-serif" }}>4</span>
                  <span style={{ fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>MODULES</span>
                </div>
              </div>
            </div>

            {/* Legends detail list - showing real database progress percentages */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                  Python Foundations
                </span>
                <span className="font-bold text-slate-800">{pythonPercent}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Math & Statistics
                </span>
                <span className="font-bold text-slate-800">{mathPercent}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  ML Algorithms
                </span>
                <span className="font-bold text-slate-800">{mlPercent}%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                  Neural Networks
                </span>
                <span className="font-bold text-slate-800">{nnPercent}%</span>
              </div>
            </div>
          </div>

          {/* Curriculum Calendar Timeline Snapshot (Reference Image 2 & Reference Image 3) */}
          <div 
            className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-5"
            style={{ boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.02)' }}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-[1.1rem] font-bold text-slate-900 flex items-center gap-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                <span>📅</span> Next Milestones
              </h3>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Timeline</span>
            </div>

            {/* Vertical timeline items */}
            <div className="relative pl-6 space-y-5 border-l-2 border-slate-100">
              {/* Timeline item 1 */}
              <div className="relative">
                {/* Node marker dot */}
                <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-indigo-500 border-4 border-white flex items-center justify-center shadow-sm" />
                <span className="text-[10px] font-bold text-indigo-500 uppercase">COMING NEXT WEEK</span>
                <h4 className="text-xs font-bold text-slate-800 mt-0.5">Supervised Learning Algorithms</h4>
                <p className="text-[11px] text-slate-400 mt-1">Linear regression, SGD classifiers, and regularization loss functions.</p>
              </div>

              {/* Timeline item 2 */}
              <div className="relative">
                {/* Node marker dot */}
                <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-slate-300 border-4 border-white flex items-center justify-center shadow-sm" />
                <span className="text-[10px] font-bold text-slate-400 uppercase">WEEK 4</span>
                <h4 className="text-xs font-bold text-slate-700 mt-0.5">Unsupervised Algorithms & Clustering</h4>
                <p className="text-[11px] text-slate-400 mt-1">K-Means clustering, PCA dimensionality reduction, and anomaly metrics.</p>
              </div>

              {/* Timeline item 3 */}
              <div className="relative">
                {/* Node marker dot */}
                <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-slate-300 border-4 border-white flex items-center justify-center shadow-sm" />
                <span className="text-[10px] font-bold text-slate-400 uppercase">MONTH 2</span>
                <h4 className="text-xs font-bold text-slate-700 mt-0.5">Neural Network Foundations</h4>
                <p className="text-[11px] text-slate-400 mt-1">Introduction to PyTorch tensors, activations, and backpropagation models.</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-center">
              <Link href="/progress" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
                View Cohort Analytics leaderboard →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
