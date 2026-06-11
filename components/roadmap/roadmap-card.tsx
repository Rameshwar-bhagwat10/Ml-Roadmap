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
    <Card className="animate-fade-in bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-md flex flex-col gap-4 hover:border-slate-700/60 transition-all duration-200">
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
          {month.split(':')[0]} / {week}
        </span>
        <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded border ${
          completed 
            ? 'bg-emerald-950/40 border-emerald-800/30 text-emerald-400' 
            : 'bg-slate-950/40 border-slate-800 text-slate-400'
        }`}>
          {completed ? 'Completed' : 'In Progress'}
        </span>
      </div>

      <div>
        <h3 className="text-base font-bold text-white mb-2 leading-snug line-clamp-2">
          {title}
        </h3>
      </div>

      <div className="mt-auto space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-400">
          <span>Tasks: {completedTasksCount}/{tasksCount}</span>
          <span>{percent}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850/50">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500"
            style={{ width: `${percent}%` }}
          ></div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        {(() => {
          const monthNum = month.match(/\d+/) ? month.match(/\d+/)![0] : '1';
          const weekNum = week.replace(/\D/g, '') || '1';
          return (
            <Link href={`/roadmap/${monthNum}/${weekNum}`} className="w-full">
              <Button variant="secondary" size="sm" className="w-full py-2 border border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white transition-colors rounded-lg text-xs font-semibold">
                View Details
              </Button>
            </Link>
          );
        })()}
      </div>
    </Card>
  );
}
