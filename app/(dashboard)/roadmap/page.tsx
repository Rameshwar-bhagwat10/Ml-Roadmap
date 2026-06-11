import React from 'react';
import { RoadmapCard } from '@/components/roadmap/roadmap-card';
import { RoadmapService } from '@/features/roadmap/roadmap.service';
import { createClient } from '@/lib/supabase/server';

export default async function RoadmapPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const milestones = await RoadmapService.getMilestones(user?.id);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
          Learning Roadmap
        </h1>
        <p className="text-sm md:text-base max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
          Follow this structured weekly curriculum to master modern software and AI systems engineering.
        </p>
      </div>

      <div className="space-y-10">
        {milestones.map((m) => {
          // Parse month title nicely (e.g. "Python" from "Month 1: Python")
          const monthClean = m.month.split(': ')[1] || m.month;
          return (
            <div key={m.month} className="space-y-4">
              <h2 className="text-lg font-bold tracking-wide uppercase pb-2" style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-color)' }}>
                {monthClean}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {m.weeks.map((w) => (
                  <RoadmapCard
                    key={w.week}
                    month={m.month}
                    week={w.week}
                    title={w.title}
                    completed={w.completed}
                    tasksCount={w.tasksCount}
                    completedTasksCount={w.completedTasksCount}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
