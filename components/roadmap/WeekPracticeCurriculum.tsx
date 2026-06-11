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
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-3.5 flex items-center gap-2 animate-pulse">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Progress Card Section */}
      <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl p-5 md:p-6 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
              Weekly Practice Progress
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              {disabled ? 'Viewing user progress (Read-Only).' : 'Mark tasks as completed to update your curriculum tracker.'}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-base font-bold text-white block">
              Progress: {completedTasks} / {totalTasks} tasks completed
            </span>
            <span className="text-xs font-semibold text-indigo-400">
              ({completionPercentage}% finished)
            </span>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full h-3 bg-slate-950 rounded-full border border-slate-850 overflow-hidden relative p-[2px]">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-700 ease-out shadow-[0_0_8px_rgba(99,102,241,0.3)]"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Week Grid Layout */}
      <WeekView days={days} progressMap={progressMap} toggleTask={handleToggleTask} disabled={disabled} />
    </div>
  );
}
