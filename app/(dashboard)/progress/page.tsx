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
  let ownDetailedBreakdown: any[] = [];
  let currentFocusModule: any = null;
  let myRank: number | null = null;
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
        <span className="flex items-center justify-center text-xs font-black w-7 h-7 rounded-lg" style={{ background: 'linear-gradient(135deg, #f59e0b, #eab308)', color: '#1e293b', boxShadow: '0 2px 8px rgba(245, 158, 11, 0.25)', border: '1px solid #fbbf24' }}>
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="flex items-center justify-center text-xs font-black w-7 h-7 rounded-lg" style={{ background: 'linear-gradient(135deg, #94a3b8, #cbd5e1)', color: '#1e293b', boxShadow: '0 2px 8px rgba(148, 163, 184, 0.2)', border: '1px solid #cbd5e1' }}>
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="flex items-center justify-center text-xs font-black w-7 h-7 rounded-lg" style={{ background: 'linear-gradient(135deg, #d97706, #f59e0b)', color: '#1e293b', boxShadow: '0 2px 8px rgba(217, 119, 6, 0.2)', border: '1px solid #d97706' }}>
          3
        </span>
      );
    }
    return (
      <span className="flex items-center justify-center text-xs font-extrabold w-7 h-7 rounded-lg" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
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
        <Card glass style={{ border: '1px dashed rgba(79, 70, 229, 0.3)', background: 'rgba(79, 70, 229, 0.03)', gap: '0.25rem' }}>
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
        <Card glass style={{ padding: '1.75rem', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '2rem', justifyContent: 'space-between', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.03) 0%, rgba(139, 92, 246, 0.02) 100%)', border: '1px solid rgba(79, 70, 229, 0.12)' }}>
          <div className="flex items-center gap-6 flex-col sm:flex-row text-center sm:text-left">
            {/* SVG Circular Progress Gauge */}
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90" style={{ filter: 'drop-shadow(0 2px 8px rgba(79, 70, 229, 0.15))' }}>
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
                  stroke="#e5e7eb"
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
                <span className="text-xl font-black leading-none" style={{ color: 'var(--text-primary)' }}>{ownCompletion.percentage}%</span>
                <span className="text-[8px] uppercase font-bold tracking-widest mt-1" style={{ color: 'var(--primary)' }}>done</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-extrabold tracking-widest px-2 py-0.5 rounded-md" style={{ color: 'var(--primary)', background: 'var(--primary-light)', border: '1px solid rgba(79, 70, 229, 0.12)' }}>
                Personal Dashboard
              </span>
              <h2 className="text-xl font-black mt-1" style={{ color: 'var(--text-primary)' }}>Hello, {user?.email?.split('@')[0]}!</h2>
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                You've completed <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{ownCompletion.completedTasks}</span> of <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{ownCompletion.totalTasks}</span> curriculum checkpoints.
              </p>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full md:w-auto">
            <div className="rounded-xl p-3.5 flex flex-col justify-center min-w-[125px] text-center md:text-left" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
              <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Cohort Rank</span>
              <span className="text-lg font-black mt-0.5" style={{ color: 'var(--primary)' }}>
                {myRank ? `#${myRank} of ${cohortSize}` : 'N/A'}
              </span>
            </div>

            <div className="rounded-xl p-3.5 flex flex-col justify-center min-w-[125px] text-center md:text-left" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
              <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Current Focus</span>
              <span className="text-xs font-extrabold mt-1 truncate max-w-[120px]" style={{ color: 'var(--text-primary)' }} title={currentFocusModule?.title || 'None'}>
                {currentFocusModule?.title || 'None'}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-xl p-2.5 flex items-center justify-center min-w-[125px]" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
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
          <h2 style={{ fontSize: '1.5rem', fontWeight: 750, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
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
                      border: isMe ? '1px solid rgba(79, 70, 229, 0.3)' : '1px solid var(--border-color)',
                      background: isMe ? 'rgba(79, 70, 229, 0.03)' : 'var(--bg-surface)',
                    }}
                    className="transition-colors"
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
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}>
                        {member.userName.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                          {member.userName}
                          {isMe && (
                            <span className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded" style={{ color: 'var(--primary)', background: 'var(--primary-light)', border: '1px solid rgba(79, 70, 229, 0.15)' }}>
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
                      <span style={{ fontSize: '0.9rem', fontWeight: 800, width: '40px', textAlign: 'right', color: isMe ? 'var(--primary)' : 'var(--text-primary)' }}>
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
              <div className="text-center py-10 rounded-2xl" style={{ border: '1px dashed var(--border-color)', background: 'var(--bg-inset)' }}>
                <span className="text-2xl">👥</span>
                <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>No cohort members registered yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Cohort Analytics side panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card glass style={{ gap: '1.25rem', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 750, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              Weekly Cohort Averages
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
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
                      <span style={{ color: 'var(--primary)' }}>{metric.averageCompletionRate}%</span>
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
