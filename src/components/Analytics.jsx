import React from 'react';
import { BarChart2, PieChart, TrendingUp, CheckCircle, Percent } from 'lucide-react';

export default function Analytics({ tasks, habits }) {
  const daysShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Current day index
  const today = new Date();
  const todayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;

  // 1. Task completions
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // 2. Habit completions overall (percentage of checks relative to frequency targets)
  const totalHabits = habits.length;
  const totalTargetChecks = habits.reduce((acc, h) => acc + h.frequency, 0);
  const actualChecks = habits.reduce((acc, h) => acc + (h.history ? h.history.filter(Boolean).length : 0), 0);
  const habitCompletionRate = totalTargetChecks > 0 ? Math.round((actualChecks / totalTargetChecks) * 100) : 0;

  // 3. Category distribution data
  const categories = ['Work', 'Personal', 'Health', 'Finance', 'Custom'];
  const categoryCounts = categories.reduce((acc, cat) => {
    acc[cat] = tasks.filter(t => t.category === cat).length;
    return acc;
  }, {});

  const maxCategoryCount = Math.max(...Object.values(categoryCounts), 1);

  // 4. Daily Completion rate for habits (Monday through Sunday)
  const dailyHabitRates = daysShort.map((_, idx) => {
    if (totalHabits === 0) return 0;
    const completedCount = habits.filter(h => h.history && h.history[idx]).length;
    return Math.round((completedCount / totalHabits) * 100);
  });

  // SVG Chart Dimensions
  const chartWidth = 600;
  const chartHeight = 220;
  const paddingX = 40;
  const paddingY = 30;

  // Generate SVG Points for Line Chart
  const linePoints = dailyHabitRates.map((rate, idx) => {
    const x = paddingX + (idx * (chartWidth - paddingX * 2)) / 6;
    // Map 0-100% to height (bottom is chartHeight - paddingY, top is paddingY)
    const y = chartHeight - paddingY - (rate * (chartHeight - paddingY * 2)) / 100;
    return { x, y, rate };
  });

  const pathD = linePoints.length > 0 
    ? `M ${linePoints[0].x} ${linePoints[0].y} ` + linePoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaD = linePoints.length > 0
    ? `${pathD} L ${linePoints[linePoints.length - 1].x} ${chartHeight - paddingY} L ${linePoints[0].x} ${chartHeight - paddingY} Z`
    : '';

  return (
    <div className="analytics-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Overview Cards */}
      <div className="grid-cols-2">
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Task Completion Rate</span>
            <CheckCircle size={20} color="var(--primary)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <h1 style={{ fontSize: '2.5rem', color: '#fff' }}>{taskCompletionRate}%</h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>completed</p>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${taskCompletionRate}%`, height: '100%', background: 'var(--primary-gradient)' }}></div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            {completedTasks} of {totalTasks} tasks completed successfully.
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Habit Consistency</span>
            <Percent size={20} color="var(--secondary)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <h1 style={{ fontSize: '2.5rem', color: '#fff' }}>{habitCompletionRate}%</h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>weekly target</p>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${habitCompletionRate}%`, height: '100%', background: 'var(--secondary-gradient)' }}></div>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            {actualChecks} of {totalTargetChecks} required checks performed this week.
          </p>
        </div>
      </div>

      {/* Grid: Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: '2rem' }} className="responsive-grid">
        
        {/* Habit Completion Line Chart */}
        <div className="glass-panel" style={{ padding: '1.75rem', textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} color="var(--secondary)" />
            <span>Habit Tracking Completion Trend</span>
          </h2>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            {totalHabits === 0 ? (
              <div className="flex-center" style={{ height: '220px', color: 'var(--text-dim)' }}>
                Create habits to view your weekly performance trend.
              </div>
            ) : (
              <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ minWidth: '500px' }}>
                <defs>
                  <linearGradient id="chartAreaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines */}
                {[0, 25, 50, 75, 100].map(val => {
                  const y = chartHeight - paddingY - (val * (chartHeight - paddingY * 2)) / 100;
                  return (
                    <g key={val}>
                      <line 
                        x1={paddingX} 
                        y1={y} 
                        x2={chartWidth - paddingX} 
                        y2={y} 
                        stroke="rgba(255,255,255,0.04)" 
                        strokeWidth="1"
                      />
                      <text 
                        x={paddingX - 10} 
                        y={y + 4} 
                        fill="var(--text-dim)" 
                        fontSize="10" 
                        textAnchor="end"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                {/* Area under line */}
                {pathD && <path d={areaD} fill="url(#chartAreaGradient)" />}

                {/* Main Trend Line */}
                {pathD && (
                  <path 
                    d={pathD} 
                    fill="none" 
                    stroke="var(--secondary)" 
                    strokeWidth="3" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />
                )}

                {/* Data Points & Tooltip placeholders */}
                {linePoints.map((pt, idx) => {
                  const isToday = idx === todayIndex;
                  return (
                    <g key={idx}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isToday ? "6" : "4"}
                        fill={isToday ? "var(--primary)" : "var(--secondary)"}
                        stroke="#080b11"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 10}
                        fill="#fff"
                        fontSize="10"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {pt.rate}%
                      </text>
                      <text
                        x={pt.x}
                        y={chartHeight - 10}
                        fill={isToday ? "var(--primary)" : "var(--text-muted)"}
                        fontSize="11"
                        fontWeight={isToday ? "700" : "500"}
                        textAnchor="middle"
                      >
                        {daysShort[idx]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>

        {/* Category Breakdown (Vertical Bar charts) */}
        <div className="glass-panel" style={{ padding: '1.75rem', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={20} color="var(--primary)" />
            <span>Tasks by Category</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', flex: 1, justifyContent: 'center' }}>
            {totalTasks === 0 ? (
              <div className="flex-center" style={{ height: '180px', color: 'var(--text-dim)' }}>
                Create tasks to view category metrics.
              </div>
            ) : (
              categories.map(cat => {
                const count = categoryCounts[cat] || 0;
                const percentage = Math.round((count / totalTasks) * 100);
                const barWidth = count > 0 ? (count / maxCategoryCount) * 100 : 0;

                return (
                  <div key={cat}>
                    <div className="flex-between" style={{ fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cat}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {count} {count === 1 ? 'task' : 'tasks'} ({percentage}%)
                      </span>
                    </div>
                    <div style={{ 
                      width: '100%', 
                      height: '8px', 
                      background: 'rgba(255,255,255,0.03)', 
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{ 
                        width: `${barWidth}%`, 
                        height: '100%', 
                        borderRadius: '4px',
                        background: cat === 'Work' 
                          ? 'var(--primary)' 
                          : cat === 'Personal' 
                            ? 'var(--secondary)' 
                            : cat === 'Health' 
                              ? 'var(--accent-rose)' 
                              : cat === 'Finance' 
                                ? 'var(--accent-amber)' 
                                : 'var(--accent-blue)',
                        transition: 'width 0.5s ease-out'
                      }}></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      <style>{`
        @media (max-width: 768px) {
          .responsive-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
}
