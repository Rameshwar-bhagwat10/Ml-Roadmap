import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/progress/progress-bar';
import { ProgressService } from '@/features/progress/progress.service';
import { UserService } from '@/features/users/user.service';
import { createClient } from '@/lib/supabase/server';

interface UserProgressPageProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function UserProgressPage({ params }: UserProgressPageProps) {
  const { userId } = await params;
  
  // Fetch user profile and completion stats
  const user = await UserService.getUserById(userId);
  if (!user) {
    notFound();
  }

  const supabase = await createClient();
  const { data: { user: sessionUser } } = await supabase.auth.getUser();
  const isOwnProfile = sessionUser?.id === userId;

  const completion = await ProgressService.getUserCompletion(userId);
  const modulesBreakdown = await ProgressService.getUserDetailedBreakdown(userId);
  const currentFocusModule = modulesBreakdown.find(m => m.status === 'In Progress')
    || modulesBreakdown.find(m => m.status === 'Not Started')
    || { title: 'Curriculum Completed!' };

  const userProgress = {
    userName: user.name || user.email,
    userId: user.id,
    completionRate: completion.percentage,
    completedMilestones: completion.completedTasks,
    totalMilestones: completion.totalTasks,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <Link href="/progress" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
          <span>←</span> Back to Group Progress
        </Link>
        {!isOwnProfile && (
          <div className="mb-4 text-xs rounded-xl p-3.5 flex items-center gap-2 max-w-lg" style={{ background: 'var(--primary-light)', border: '1px solid rgba(79, 70, 229, 0.12)', color: 'var(--primary)' }}>
            <span>🔒</span>
            <span>You are inspecting another member's progress. Read-Only mode is enforced.</span>
          </div>
        )}
        <h1 className="gradient-text" style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          {userProgress.userName}'s Progress
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>Detailed individual metrics and milestones completed.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* User Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card glass style={{ gap: '1.25rem', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '50%', 
              background: 'var(--grad-primary)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 700,
              color: 'white',
              boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)'
            }}>
              {userProgress.userName.charAt(0)}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{userProgress.userName}</h2>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Member ID: {userProgress.userId}</span>
            </div>
            
            <div style={{ width: '100%', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <ProgressBar value={userProgress.completionRate} />
            </div>
          </Card>
        </div>

        {/* Milestone Detail Breakdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Milestone Breakdown</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <Card glass style={{ gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Completed Milestones</span>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{userProgress.completedMilestones} / {userProgress.totalMilestones}</h3>
            </Card>

            <Card glass style={{ gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Current Focus</span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary)' }} className="truncate" title={currentFocusModule.title}>
                {currentFocusModule.title}
              </h3>
            </Card>
          </div>

          <Card glass style={{ marginTop: '1rem', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>Weekly Module Progress Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {modulesBreakdown.map((mod, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{mod.title}</span>
                  <span style={{ color: mod.statusColor, fontWeight: 500 }}>
                    {mod.status === 'Complete' && '✓ '}
                    {mod.status === 'In Progress' && '⚡ '}
                    {mod.status}
                  </span>
                </div>
              ))}
              {modulesBreakdown.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No modules found.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
