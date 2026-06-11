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
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
      {/* Week Title & Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-sm font-semibold tracking-wider text-indigo-400 uppercase">
            Month {month}
          </h2>
          <h1 className="text-3xl font-bold text-white mt-1">
            Week {week} Overview
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-full">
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
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
              <span className="text-indigo-400">⚡</span> Topics Covered
            </h3>
            {topics.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {topics.map((topic, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-slate-300 bg-slate-950/40 border border-slate-800/40 rounded-lg p-2.5 hover:border-slate-800 transition-colors"
                  >
                    <span className="text-indigo-400 font-bold mt-0.5">•</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 italic">No topics specified for this week.</p>
            )}
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
              <span className="text-indigo-400">🛠️</span> Tools & Environment
            </h3>
            {tools.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tools.map((tool, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium bg-slate-800/50 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition-colors"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic">No tools specified.</p>
            )}
          </div>
        </div>

        {/* Right Side: Project & Tip */}
        <div className="space-y-6 md:border-l md:border-slate-800 md:pl-8">
          {/* Project */}
          <div className="bg-indigo-950/20 border border-indigo-900/30 rounded-xl p-5 hover:border-indigo-500/20 transition-all">
            <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400 mb-2.5 flex items-center gap-2">
              🏆 Weekly Project Objective
            </h3>
            <p className="text-sm text-slate-300 font-medium leading-relaxed">
              {project || "No project specified for this week."}
            </p>
          </div>

          {/* Pro Tip */}
          <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-5 hover:border-emerald-500/20 transition-all">
            <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-2.5 flex items-center gap-2">
              💡 Pro Tip
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed italic">
              &ldquo;{tip || "Keep practicing and coding daily!"}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
