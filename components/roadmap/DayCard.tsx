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
    <div className="rounded-xl p-5 transition-all flex flex-col gap-4" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-xs)' }}>
      {/* Day Header */}
      <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
        <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold" style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid rgba(79, 70, 229, 0.15)' }}>
            D{day}
          </span>
          Day {day}
        </h3>
        <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded" style={{ color: 'var(--text-muted)', background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}>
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
          <div className="text-xs italic p-4 text-center rounded-lg" style={{ color: 'var(--text-muted)', border: '1px dashed var(--border-color)' }}>
            No practice scheduled for today.
          </div>
        )}
      </div>
    </div>
  );
}
