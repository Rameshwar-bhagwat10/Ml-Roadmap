import React from 'react';

interface WeekHeaderProps {
  month: number;
  week: number;
  topics: string[];
  tools: string[];
  project: string;
  tip: string;
}

export function WeekHeader({
  month,
  week,
  topics,
  tools,
  project,
  tip,
}: WeekHeaderProps) {
  return (
    <div className="rounded-2xl p-6 md:p-8 space-y-6" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
      {/* Week Title & Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5" style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div>
          <h2 className="text-sm font-semibold tracking-wider uppercase" style={{ color: 'var(--primary)' }}>
            Month {month}
          </h2>
          <h1 className="text-3xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
            Week {week} Overview
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full" style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid rgba(79, 70, 229, 0.15)' }}>
            📖 Focus Curriculum
          </span>
        </div>
      </div>

      {/* Meta Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Side: Topics & Tools */}
        <div className="space-y-6">
          {/* Topics */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--primary)' }}>⚡</span> Topics Covered
            </h3>
            {topics.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {topics.map((topic, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm rounded-lg p-2.5 transition-colors"
                    style={{ color: 'var(--text-secondary)', background: 'var(--bg-inset)', border: '1px solid var(--border-subtle)' }}
                  >
                    <span className="font-bold mt-0.5" style={{ color: 'var(--primary)' }}>•</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>No topics specified for this week.</p>
            )}
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--primary)' }}>🛠️</span> Tools & Environment
            </h3>
            {tools.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tools.map((tool, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                    style={{ background: 'var(--bg-inset)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
                  >
                    {tool}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>No tools specified.</p>
            )}
          </div>
        </div>

        {/* Right Side: Project & Tip */}
        <div className="space-y-6 md:border-l md:pl-8" style={{ borderColor: 'var(--border-color)' }}>
          {/* Project */}
          <div className="rounded-xl p-5 transition-all" style={{ background: 'rgba(79, 70, 229, 0.04)', border: '1px solid rgba(79, 70, 229, 0.12)' }}>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-2.5 flex items-center gap-2" style={{ color: 'var(--primary)' }}>
              🏆 Weekly Project Objective
            </h3>
            <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {project || "No project specified for this week."}
            </p>
          </div>

          {/* Pro Tip */}
          <div className="rounded-xl p-5 transition-all" style={{ background: 'rgba(5, 150, 105, 0.04)', border: '1px solid rgba(5, 150, 105, 0.12)' }}>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-2.5 flex items-center gap-2" style={{ color: 'var(--success)' }}>
              💡 Pro Tip
            </h3>
            <p className="text-sm leading-relaxed italic" style={{ color: 'var(--text-secondary)' }}>
              &ldquo;{tip || "Keep practicing and coding daily!"}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
