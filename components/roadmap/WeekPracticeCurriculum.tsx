'use client';

import React from 'react';
import { WeekView } from './WeekView';
import { useProgress } from '@/hooks/useProgress';

interface Task {
  id: string;
  title: string;
}

interface DayData {
  day: number;
  tasks: Task[];
}

interface WeekPracticeCurriculumProps {
  days: DayData[];
  initialProgressMap?: Record<string, boolean>;
  disabled?: boolean;
}

export function WeekPracticeCurriculum({ days, initialProgressMap, disabled = false }: WeekPracticeCurriculumProps) {
  // Initialize progress hook
  const { progressMap, toggleTask, error } = useProgress(initialProgressMap);

  // Flatten tasks to calculate total and completed counts
  const allTasks = days.flatMap((d) => d.tasks);
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => !!progressMap[t.id]).length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleToggleTask = (taskId: string) => {
    if (disabled) return;
    toggleTask(taskId);
  };

  return (
    <div className="space-y-6">
      {/* Error Fallback Banner */}
      {error && (
        <div className="text-xs rounded-xl p-3.5 flex items-center gap-2" style={{ background: 'var(--danger-bg)', border: '1px solid rgba(220, 38, 38, 0.12)', color: 'var(--danger)' }}>
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Progress Card Section */}
      <div className="rounded-2xl p-5 md:p-6 space-y-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Weekly Practice Progress
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {disabled ? 'Viewing user progress (Read-Only).' : 'Mark tasks as completed to update your curriculum tracker.'}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-base font-bold block" style={{ color: 'var(--text-primary)' }}>
              Progress: {completedTasks} / {totalTasks} tasks completed
            </span>
            <span className="text-xs font-semibold" style={{ color: 'var(--primary)' }}>
              ({completionPercentage}% finished)
            </span>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full h-3 rounded-full overflow-hidden relative p-[2px]" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)' }}>
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${completionPercentage}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #059669)', boxShadow: '0 0 8px rgba(99, 102, 241, 0.2)' }}
          />
        </div>
      </div>

      {/* Week Grid Layout */}
      <WeekView days={days} progressMap={progressMap} toggleTask={handleToggleTask} disabled={disabled} />
    </div>
  );
}
