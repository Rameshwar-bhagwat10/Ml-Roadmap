import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/progress/progress-bar';
import { ProgressService } from '@/features/progress/progress.service';
import { RoadmapService } from '@/features/roadmap/roadmap.service';
import { createClient } from '@/lib/supabase/server';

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
  let ownDetailedBreakdown = [];
  let currentFocusModule = null;
  let myRank = null;
  let activeFocusLink = '/roadmap';

  if (user && !isAdmin) {
    try {
      ownCompletion = await ProgressService.getUserCompletion(user.id);
      ownDetailedBreakdown = await ProgressService.getUserDetailedBreakdown(user.id);
      
      currentFocusModule = ownDetailedBreakdown.find(m => m.status === 'In Progress')
        || ownDetailedBreakdown.find(m => m.status === 'Not Started')
        || { title: 'Curriculum Completed!' };

      // Calculate cohort ranking rank
      const sortedProgress = [...groupProgress].sort((a, b) => b.completionRate - a.completionRate);
      const myRankIndex = sortedProgress.findIndex(m => m.userId === user.id);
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

  const cohortSize = groupProgress.length;

  // Render stylized leaderboard ranks
  const renderRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="flex items-center justify-center bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black w-7 h-7 rounded-lg shadow-[0_0_8px_rgba(245,158,11,0.25)] border border-yellow-350">
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="flex items-center justify-center bg-gradient-to-r from-slate-400 to-slate-200 text-slate-950 text-xs font-black w-7 h-7 rounded-lg shadow-[0_0_8px_rgba(203,213,225,0.2)] border border-slate-300">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="flex items-center justify-center bg-gradient-to-r from-amber-700 to-amber-500 text-slate-950 text-xs font-black w-7 h-7 rounded-lg shadow-[0_0_8px_rgba(180,83,9,0.2)] border border-amber-600">
          3
        </span>
      );
    }
    return (
      <span className="flex items-center justify-center bg-slate-950 border border-slate-800 text-slate-500 text-xs font-extrabold w-7 h-7 rounded-lg">
        {rank}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }} className="animate-fade-in">
      {/* Top Header */}
      <div>
        <h1 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.025em' }}>
          Learning Progress
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Track learning engagement, milestones completed, and cohort standings.</p>
      </div>

      {/* Admin Information Mode */}
      {isAdmin && (
        <Card glass style={{ border: '1px dashed rgba(99, 102, 241, 0.4)', background: 'rgba(99, 102, 241, 0.04)', gap: '0.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }} className="flex items-center gap-2">
            🛡️ Admin Overview Console
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            You are logged in as an administrator. Administrators do not track progress, so your own statistics are excluded. Leaderboards display cohort members only.
          </p>
        </Card>
      )}

      {/* Personal Progress Panel (Authenticated Cohort Members Only) */}
      {ownCompletion && (
        <Card glass style={{ border: '1px solid rgba(99, 102, 241, 0.2)', padding: '1.75rem', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '2rem', justifyContent: 'space-between', background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.2) 0%, rgba(99, 102, 241, 0.05) 100%)' }}>
          <div className="flex items-center gap-6 flex-col sm:flex-row text-center sm:text-left">
            {/* SVG Circular Progress Gauge */}
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90 filter drop-shadow-[0_0_8px_rgba(99,102,241,0.25)]">
                <defs>
                  <linearGradient id="personalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  stroke="url(#personalGrad)"
                  strokeWidth="6.5"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 38}
                  strokeDashoffset={(2 * Math.PI * 38) - (ownCompletion.percentage / 100) * (2 * Math.PI * 38)}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-xl font-black text-white leading-none">{ownCompletion.percentage}%</span>
                <span className="text-[8px] uppercase font-bold text-indigo-400 tracking-widest mt-1">done</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                Personal Dashboard
              </span>
              <h2 className="text-xl font-black text-white mt-1">Hello, {user?.email?.split('@')[0]}!</h2>
              <p className="text-sm text-slate-400 font-medium">
                You've completed <span className="text-slate-100 font-bold">{ownCompletion.completedTasks}</span> of <span className="text-slate-100 font-bold">{ownCompletion.totalTasks}</span> curriculum checkpoints.
              </p>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full md:w-auto">
            <div className="bg-slate-950/45 border border-slate-850 rounded-xl p-3.5 flex flex-col justify-center min-w-[125px] text-center md:text-left shadow-inner">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Cohort Rank</span>
              <span className="text-lg font-black text-indigo-400 mt-0.5">
                {myRank ? `#${myRank} of ${cohortSize}` : 'N/A'}
              </span>
            </div>

            <div className="bg-slate-950/45 border border-slate-850 rounded-xl p-3.5 flex flex-col justify-center min-w-[125px] text-center md:text-left shadow-inner">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Current Focus</span>
              <span className="text-xs font-extrabold text-slate-200 mt-1 truncate max-w-[120px]" title={currentFocusModule?.title || 'None'}>
                {currentFocusModule?.title || 'None'}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-slate-950/45 border border-slate-850 rounded-xl p-2.5 flex items-center justify-center min-w-[125px]">
              <Link href={activeFocusLink} className="w-full">
                <Button variant="primary" size="sm" className="w-full font-bold text-xs py-2.5 px-3">
                  Resume Tracking
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Main Board Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        
        {/* Cohort Leaderboard */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 750, color: 'white', letterSpacing: '-0.02em' }}>
            Cohort Standings
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {groupProgress
              .sort((a, b) => b.completionRate - a.completionRate)
              .map((member, idx) => {
                const isMe = member.userId === user?.id;
                const rank = idx + 1;
                
                return (
                  <Card 
                    key={member.userId} 
                    glass 
                    style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      padding: '1rem 1.5rem',
                      border: isMe ? '1px solid rgba(99, 102, 241, 0.45)' : '1px solid var(--border-color)',
                      background: isMe ? 'rgba(99, 102, 241, 0.05)' : undefined,
                      boxShadow: isMe ? '0 0 15px rgba(99, 102, 241, 0.1)' : undefined
                    }}
                    className="hover:border-slate-700/60 transition-colors"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      {/* Rank badge */}
                      {renderRankBadge(rank)}

                      {/* User Avatar */}
                      <div style={{ 
                        width: '42px', 
                        height: '42px', 
                        borderRadius: '50%', 
                        background: isMe ? 'var(--grad-primary)' : 'var(--grad-secondary)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        color: 'white',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}>
                        {member.userName.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          {member.userName}
                          {isMe && (
                            <span className="text-[8px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-500/15 border border-indigo-500/30 px-1.5 py-0.5 rounded">
                              You
                            </span>
                          )}
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} className="font-semibold">
                          Checkpoint Milestones: {member.completedMilestones} / {member.totalMilestones}
                        </span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem', width: '38%' }}>
                      <div style={{ flex: 1 }}>
                        <ProgressBar value={member.completionRate} showLabel={false} height={5} />
                      </div>
                      <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px', textAlign: 'right', color: isMe ? 'var(--primary)' : 'white' }}>
                        {member.completionRate}%
                      </span>
                      <Link href={`/progress/${member.userId}`}>
                        <Button variant={isMe ? "secondary" : "glass"} size="sm" className="font-bold text-[11px] py-1.5 px-3">
                          Inspect
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            
            {cohortSize === 0 && (
              <div className="text-center py-10 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
                <span className="text-2xl">👥</span>
                <p className="text-slate-400 text-sm mt-2">No cohort members registered yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Cohort Analytics side panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card glass style={{ gap: '1.25rem', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 750, color: 'white', letterSpacing: '-0.01em' }}>
              Weekly Cohort Averages
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calculates the mean completion rate across all cohort members for each roadmap milestone.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }} className="pt-2">
              {metrics.map((metric, idx) => {
                // Formatting month title nicely, e.g. "Month 1 - Week 2"
                const mNum = metric.month.split('-')[1];
                const wNum = metric.week.split('-')[1];
                
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        Month {mNum} Week {wNum}
                      </span>
                      <span className="text-indigo-400">{metric.averageCompletionRate}%</span>
                    </div>
                    <ProgressBar value={metric.averageCompletionRate} showLabel={false} height={4} color="var(--grad-secondary)" />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

