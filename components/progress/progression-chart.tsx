import React from 'react';

interface ProgressionChartProps {
  metrics: {
    week: string;
    averageCompletionRate: number;
  }[];
  cohortAvg: number;
}

export function CohortProgressionChart({ metrics, cohortAvg }: ProgressionChartProps) {
  // Capsule bar chart settings (iOS Screen Time Style)
  const chartWidth = 500;
  const chartHeight = 160;
  const xPadding = 40;
  const yPadding = 20;
  const gridHeight = chartHeight - yPadding * 2;
  const gridWidth = chartWidth - xPadding - 10;
  const barCount = metrics.length || 1;
  const spacing = gridWidth / barCount;
  const barWidth = Math.max(5, Math.min(18, spacing * 0.45));

  const bars = metrics.map((m, idx) => {
    const x = xPadding + idx * spacing + (spacing - barWidth) / 2;
    const barHeight = (m.averageCompletionRate / 100) * gridHeight;
    const y = chartHeight - yPadding - barHeight;
    const label = m.week.includes('-') ? `W${m.week.split('-')[1]}` : `W${idx + 1}`;
    return {
      x,
      y,
      width: barWidth,
      height: barHeight,
      rate: m.averageCompletionRate,
      label,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Weekly Cohort Averages Spline Chart (Left, 2/3 width) */}
      <div className="lg:col-span-2 p-6 bg-white border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] rounded-[24px] flex flex-col justify-between">
        <div className="pb-3 border-b border-slate-50">
          <h3 className="text-sm font-black text-slate-800 tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Weekly Progression
          </h3>
          <p className="text-[10px] font-bold text-slate-400 mt-1">
            Weekly cohort progress trajectories represented as visual rounded capsule bars.
          </p>
        </div>

        {metrics.length > 0 ? (
          <div className="relative pt-4 w-full h-[180px]">
            <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="barProgressGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
              </defs>

              {/* Y Axis Grid Lines */}
              {[0, 25, 50, 75, 100].map((percentVal, gIdx) => {
                const yVal = chartHeight - yPadding - (percentVal / 100) * gridHeight;
                return (
                  <g key={gIdx}>
                    <line 
                      x1={xPadding} 
                      y1={yVal} 
                      x2={chartWidth} 
                      y2={yVal} 
                      stroke="#f8fafc" 
                      strokeWidth="1.2" 
                      strokeDasharray="4 4" 
                    />
                    <text 
                      x={xPadding - 10} 
                      y={yVal + 3} 
                      fill="#94a3b8" 
                      fontSize="8" 
                      fontWeight="800" 
                      textAnchor="end"
                    >
                      {percentVal}%
                    </text>
                  </g>
                );
              })}

              {/* Vertical Capsule Bars */}
              {bars.map((b, idx) => (
                <g key={idx} className="group cursor-pointer">
                  {/* Background Track (representing 100%) */}
                  <rect
                    x={b.x}
                    y={yPadding}
                    width={b.width}
                    height={gridHeight}
                    rx={b.width / 2}
                    fill="#f8fafc"
                    className="transition-colors group-hover:fill-slate-100/80"
                  />

                  {/* Progression Bar Fill */}
                  {b.height > 0 && (
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.width}
                      height={b.height}
                      rx={b.width / 2}
                      fill="url(#barProgressGrad)"
                      className="transition-all duration-300 group-hover:opacity-90"
                    />
                  )}

                  {/* Interactive hover tooltip overlay */}
                  <g className="opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200">
                    <rect 
                      x={b.x - 32} 
                      y={Math.min(b.y - 28, chartHeight - yPadding - 40)} 
                      width="64" 
                      height="20" 
                      rx="7" 
                      fill="#1e293b" 
                    />
                    <text 
                      x={b.x} 
                      y={Math.min(b.y - 15, chartHeight - yPadding - 27)} 
                      fill="#ffffff" 
                      fontSize="8" 
                      fontWeight="900" 
                      textAnchor="middle"
                    >
                      {b.rate}% (W{idx + 1})
                    </text>
                  </g>

                  {/* X axis labels */}
                  {(idx === 0 || idx === bars.length - 1 || idx % 4 === 0) && (
                    <text 
                      x={b.x + b.width / 2} 
                      y={chartHeight - 4} 
                      fill="#94a3b8" 
                      fontSize="8" 
                      fontWeight="800" 
                      textAnchor="middle"
                    >
                      W{idx + 1}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="text-center py-16 text-xs text-slate-400 font-semibold border border-dashed rounded-2xl mt-4">
            No metrics compiled yet.
          </div>
        )}
      </div>

      {/* Circular Syllabus Completion Ring (Right, 1/3 width) */}
      <div className="col-span-1 p-6 bg-white border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.015)] rounded-[24px] flex flex-col justify-between items-center text-center">
        <div className="self-start text-left pb-3 border-b border-slate-50 w-full">
          <h3 className="text-sm font-black text-slate-800 tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Syllabus Completion
          </h3>
          <p className="text-[10px] font-bold text-slate-400 mt-1">
            Overall learning progress index averaged across the entire cohort.
          </p>
        </div>
        
        <div className="relative flex items-center justify-center py-4">
          <svg className="w-32 h-32 transform -rotate-90" style={{ filter: 'drop-shadow(0 4px 16px rgba(79, 70, 229, 0.04))' }}>
            <defs>
              <linearGradient id="syllabusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <circle
              cx="64"
              cy="64"
              r="52"
              stroke="#f8fafc"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="64"
              cy="64"
              r="52"
              stroke="url(#syllabusRingGrad)"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 52}
              strokeDashoffset={(2 * Math.PI * 52) - (cohortAvg / 100) * (2 * Math.PI * 52)}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-slate-800" style={{ fontFamily: "'Outfit', sans-serif" }}>{cohortAvg}%</span>
            <span className="text-[8px] uppercase font-black tracking-widest mt-1.5 text-indigo-650">syllabus</span>
          </div>
        </div>

        <p className="text-[10px] font-bold text-slate-400 px-2 leading-relaxed mt-1">
          Aggregates check milestones finished against absolute syllabus milestones.
        </p>
      </div>
    </div>
  );
}
