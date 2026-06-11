import React from 'react';
import { DayCard } from './DayCard';

interface Task {
  id: string;
  title: string;
}

interface DayData {
  day: number;
  tasks: Task[];
}

interface WeekViewProps {
  days: DayData[];
  progressMap: Record<string, boolean>;
  toggleTask: (taskId: string) => void;
  disabled?: boolean;
}

export function WeekView({ days, progressMap, toggleTask, disabled = false }: WeekViewProps) {
  // Create a full 7-day schedule, filling in empty days where no tasks exist in the database
  const fullDays = Array.from({ length: 7 }, (_, i) => {
    const dayNum = i + 1;
    const foundDay = days.find((d) => d.day === dayNum);
    return {
      day: dayNum,
      tasks: foundDay ? foundDay.tasks : [],
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {fullDays.map((dayData) => (
        <DayCard
          key={dayData.day}
          day={dayData.day}
          tasks={dayData.tasks}
          progressMap={progressMap}
          toggleTask={toggleTask}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

