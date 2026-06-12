import React from 'react';
import Link from 'next/link';

interface MetricCardsProps {
  cohortAvg: number;
  totalTasksCompleted: number;
  totalPossibleTasks: number;
  activeCohortCount: number;
  cohortSize: number;
  isAdmin: boolean;
  user?: any;
  ownCompletion?: {
    percentage: number;
    completedTasks: number;
    totalTasks: number;
  } | null;
  currentFocusModule?: {
    title: string;
    status?: string;
  } | null;
  myRank?: number | null;
  activeFocusLink?: string;
  topPerformer?: {
    userId: string;
    userName: string;
    completionRate: number;
    completedMilestones: number;
    totalMilestones: number;
  } | null;
}

export function CohortMetricCards({
  cohortAvg,
  totalTasksCompleted,
  totalPossibleTasks,
  activeCohortCount,
  cohortSize,
  isAdmin,
  user,
  ownCompletion,
  currentFocusModule,
  myRank,
  activeFocusLink = '/roadmap',
  topPerformer,
}: MetricCardsProps) {
  // Deterministic avatar gradient
  const getAvatarGrad = (name: string) => {
    const charCodeSum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const grads = [
      'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
      'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
      'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)',
      'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
    ];
    return grads[charCodeSum % grads.length];
  };

  const hasOwnCompletion = ownCompletion !== undefined && ownCompletion !== null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Card 1: Cohort Velocity */}
      <div className="bg-white border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] rounded-[24px] p-6 flex flex-col justify-between h-[165px] hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] transition-all duration-300 relative overflow-hidden">
        <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-450">Cohort Velocity</span>
          <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/40">Steady Phase</span>
        </div>
        <div className="flex items-baseline gap-1.5 mt-2">
          <span className="text-3xl font-black text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>{cohortAvg}%</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">average</span>
        </div>
        {/* Subtle Sparkline SVG in Card Background */}
        <div className="absolute bottom-0 left-0 right-0 h-8 overflow-hidden opacity-25 pointer-events-none">
          <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
            <path d="M0 35 Q15 25, 30 30 T60 15 T90 20 L100 10 L100 40 L0 40 Z" fill="url(#velocitySparkGrad)" />
            <defs>
              <linearGradient id="velocitySparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <span className="text-[10px] font-bold text-slate-400 mt-2">Completion mean across cohort</span>
      </div>

      {/* Card 2: Completed Checkpoints */}
      <div className="bg-white border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] rounded-[24px] p-6 flex flex-col justify-between h-[165px] hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] transition-all duration-300 relative overflow-hidden">
        <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-450">Total Checkpoints</span>
          <span className="text-xs">🎯</span>
        </div>
        <div className="flex items-baseline gap-1.5 mt-2">
          <span className="text-3xl font-black text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>{totalTasksCompleted}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">/ {totalPossibleTasks} global</span>
        </div>
        <div className="w-full bg-slate-50 border border-slate-100/80 h-1.5 rounded-full overflow-hidden mt-1">
          <div 
            style={{ width: `${totalPossibleTasks > 0 ? (totalTasksCompleted / totalPossibleTasks) * 100 : 0}%` }} 
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all duration-500"
          />
        </div>
        <span className="text-[10px] font-bold text-slate-400">Global roadmap goals finished</span>
      </div>

      {/* Card 3: Active Trackers */}
      <div className="bg-white border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] rounded-[24px] p-6 flex flex-col justify-between h-[165px] hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] transition-all duration-300 relative overflow-hidden">
        <div className="flex justify-between items-center pb-2.5 border-b border-slate-50">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-450">Active Trackers</span>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] font-black text-emerald-700 uppercase tracking-wider">Live</span>
          </div>
        </div>
        <div className="flex items-baseline gap-1.5 mt-2">
          <span className="text-3xl font-black text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>{activeCohortCount}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">of {cohortSize} users</span>
        </div>
        <div className="flex -space-x-1.5 overflow-hidden py-0.5 mt-1">
          {/* We will pass a sample of user names or static colors */}
          {Array.from({ length: Math.min(5, activeCohortCount) }).map((_, i) => (
            <div 
              key={i}
              style={{ background: getAvatarGrad(`User-${i}`) }}
              className="w-5.5 h-5.5 rounded-full flex items-center justify-center text-[9px] font-black text-white shadow-sm border border-white"
            >
              {String.fromCharCode(65 + i)}
            </div>
          ))}
          {cohortSize > 5 && (
            <div className="w-5.5 h-5.5 rounded-full bg-slate-100 border border-white flex items-center justify-center text-[8px] font-black text-slate-500 shadow-xs">
              +{cohortSize - 5}
            </div>
          )}
        </div>
        <span className="text-[10px] font-bold text-slate-400">Completed at least 1 checkpoint</span>
      </div>

      {/* Card 4: Personal Rank / Top Cohort Learner */}
      {user && !isAdmin && hasOwnCompletion && ownCompletion ? (
        <div className="bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/20 border border-indigo-100/50 shadow-[0_8px_30px_rgba(99,102,241,0.02)] rounded-[24px] p-6 flex flex-col justify-between h-[165px] hover:shadow-[0_12px_40px_rgba(99,102,241,0.05)] transition-all duration-300 relative overflow-hidden">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100/50">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Your Standings</span>
            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-750 border border-indigo-100/40">#{myRank || 'N/A'}</span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-3xl font-black text-indigo-750" style={{ fontFamily: "'Outfit', sans-serif" }}>{ownCompletion.percentage}%</span>
            <span className="text-[10px] font-bold text-indigo-600/80 uppercase">completed</span>
          </div>
          <div className="flex justify-between items-center text-[10px] font-semibold text-slate-500 mt-1">
            <span className="truncate">Focus: {currentFocusModule?.title?.split(' - ')[1] || 'Completed'}</span>
          </div>
          <Link href={activeFocusLink} className="text-[10px] font-black text-indigo-650 hover:text-indigo-750 flex items-center gap-0.5 w-fit">
            Resume Tasks <span>→</span>
          </Link>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-amber-50/50 via-white to-yellow-50/20 border border-amber-100/50 shadow-[0_8px_30px_rgba(245,158,11,0.02)] rounded-[24px] p-6 flex flex-col justify-between h-[165px] hover:shadow-[0_12px_40px_rgba(245,158,11,0.05)] transition-all duration-300 relative overflow-hidden">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100/50">
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-600">Top Learner</span>
            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-50 text-amber-750 border border-amber-100/40">👑 Lead</span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-2xl font-black text-amber-700 truncate max-w-[150px]" style={{ fontFamily: "'Outfit', sans-serif" }}>{topPerformer?.userName || 'N/A'}</span>
          </div>
          <span className="text-[10px] font-bold text-slate-500 mt-1 block">
            Progress Rate: <span className="font-black text-amber-600">{topPerformer?.completionRate || 0}%</span>
          </span>
          <span className="text-[10px] font-bold text-slate-400">Highest completion rate in cohort</span>
        </div>
      )}
    </div>
  );
}
