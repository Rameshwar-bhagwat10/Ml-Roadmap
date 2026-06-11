import React from 'react';
import { TaskItem } from './TaskItem';

interface Task {
  id: string;
  title: string;
}

interface DayCardProps {
  day: number;
  tasks: Task[];
  progressMap: Record<string, boolean>;
  toggleTask: (taskId: string) => void;
  disabled?: boolean;
}

export function DayCard({ day, tasks, progressMap, toggleTask, disabled = false }: DayCardProps) {
  return (
    <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-xl p-5 hover:border-slate-700/60 transition-all shadow-md flex flex-col gap-4">
      {/* Day Header */}
      <div className="flex items-center justify-between border-b border-slate-850 pb-3">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <span className="bg-indigo-600/15 text-indigo-400 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold border border-indigo-500/20">
            D{day}
          </span>
          Day {day}
        </h3>
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-slate-950/40 border border-slate-800 px-2 py-0.5 rounded">
          {tasks.length} {tasks.length === 1 ? 'Task' : 'Tasks'}
        </span>
      </div>

      {/* Task List */}
      <div className="flex flex-col gap-2.5 flex-1">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              id={task.id}
              title={task.title}
              checked={!!progressMap[task.id]}
              onChange={() => toggleTask(task.id)}
              disabled={disabled}
            />
          ))
        ) : (
          <div className="text-xs text-slate-500 italic p-4 text-center border border-dashed border-slate-800 rounded-lg">
            No practice scheduled for today.
          </div>
        )}
      </div>
    </div>
  );
}

