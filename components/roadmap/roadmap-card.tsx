import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface RoadmapCardProps {
  month: string;
  week: string;
  title: string;
  completed: boolean;
  tasksCount: number;
  completedTasksCount: number;
}

export function RoadmapCard({
  month,
  week,
  title,
  completed,
  tasksCount,
  completedTasksCount,
}: RoadmapCardProps) {
  const percent = tasksCount > 0 ? Math.round((completedTasksCount / tasksCount) * 100) : 0;

  return (
    <Card className="animate-fade-in rounded-xl p-5 flex flex-col gap-4 transition-all duration-200" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-xs)' }}>
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded" style={{ color: 'var(--primary)', background: 'var(--primary-light)', border: '1px solid rgba(79, 70, 229, 0.12)' }}>
          {month.split(':')[0]} / {week}
        </span>
        <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded`} style={{
          background: completed ? 'var(--success-bg)' : 'var(--bg-inset)',
          border: `1px solid ${completed ? 'rgba(5, 150, 105, 0.15)' : 'var(--border-color)'}`,
          color: completed ? 'var(--success)' : 'var(--text-muted)',
        }}>
          {completed ? 'Completed' : 'In Progress'}
        </span>
      </div>

      <div>
        <h3 className="text-base font-bold mb-2 leading-snug line-clamp-2" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h3>
      </div>

      <div className="mt-auto space-y-2">
        <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          <span>Tasks: {completedTasksCount}/{tasksCount}</span>
          <span>{percent}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-inset)' }}>
          <div 
            className="h-full transition-all duration-500 rounded-full"
            style={{ width: `${percent}%`, background: 'var(--grad-primary)' }}
          ></div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        {(() => {
          const monthNum = month.match(/\d+/) ? month.match(/\d+/)![0] : '1';
          const weekNum = week.replace(/\D/g, '') || '1';
          return (
            <Link href={`/roadmap/${monthNum}/${weekNum}`} className="w-full">
              <Button variant="secondary" size="sm" className="w-full py-2 transition-colors rounded-lg text-xs font-semibold" style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                View Details
              </Button>
            </Link>
          );
        })()}
      </div>
    </Card>
  );
}
