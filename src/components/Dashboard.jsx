import React from 'react';
import { CheckCircle2, Circle, Trophy, Calendar, CheckSquare, Dumbbell } from 'lucide-react';

export default function Dashboard({ tasks, habits, setTab, toggleTaskCompletion, toggleHabitDay }) {
  // Get current date string
  const today = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateString = today.toLocaleDateString('en-US', options);

  // Get current day of week index (0 = Sun, 1 = Mon, ..., 6 = Sat)
  // Let's map to our Mon-Sun habit array index (0 = Mon, ..., 6 = Sun)
  const dayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
  const daysOfWeekNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const todayName = daysOfWeekNames[dayIndex];

  // Tasks statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Habits statistics for TODAY
  const totalHabits = habits.length;
  const completedHabitsToday = habits.filter(h => h.history && h.history[dayIndex]).length;
  const habitProgressToday = totalHabits > 0 ? Math.round((completedHabitsToday / totalHabits) * 100) : 0;

  // Combined progress
  const combinedProgress = (totalTasks + totalHabits) > 0 
    ? Math.round(((completedTasks + completedHabitsToday) / (totalTasks + totalHabits)) * 100) 
    : 0;

  // Calculate streaks
  const calculateStreak = (habit) => {
    // Basic streak calculation: count consecutive checked days in the history array
    let streak = 0;
    for (let i = dayIndex; i >= 0; i--) {
      if (habit.history && habit.history[i]) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const highestStreak = habits.length > 0 
    ? Math.max(...habits.map(h => calculateStreak(h)), 0)
    : 0;

  // SVG circular progress definitions
  const radius = 60;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (combinedProgress / 100) * circumference;

  return (
    <div className="dashboard-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ 
        padding: '2rem', 
        borderRadius: 'var(--radius-lg)', 
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(20, 184, 166, 0.05) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.15)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600 }}>
            <Calendar size={16} />
            <span>{dateString}</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.25rem', color: '#fff', textAlign: 'left' }}>
            Elevate Your Day
          </h1>
          <p style={{ color: 'var(--text-muted)', textAlign: 'left' }}>
            Track, adapt, and build habits. Your progress today is looking strong.
          </p>
        </div>

        <div className="flex-center" style={{ gap: '1.5rem' }}>
          {/* Circular progress meter */}
          <div style={{ position: 'relative', width: `${radius * 2}px`, height: `${radius * 2}px` }}>
            <svg height={radius * 2} width={radius * 2} style={{ transform: 'rotate(-90deg)' }}>
              <circle
                stroke="rgba(255, 255, 255, 0.04)"
                fill="transparent"
                strokeWidth={stroke}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <circle
                stroke="url(#progressGradient)"
                fill="transparent"
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#14b8a6" />
                </linearGradient>
              </defs>
            </svg>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#fff' }}>
                {combinedProgress}%
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Daily Focus</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Combined Goal</div>
          </div>
        </div>
      </div>

      {/* Grid: Stat Cards */}
      <div className="grid-cols-3">
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <CheckSquare size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Tasks Progress</p>
            <h3 style={{ fontSize: '1.5rem', color: '#fff', margin: '0.2rem 0' }}>{completedTasks} / {totalTasks}</h3>
            <div style={{ width: '120px', height: '4px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${taskProgress}%`, height: '100%', background: 'var(--primary)', borderRadius: '2px' }}></div>
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'rgba(20, 184, 166, 0.1)', color: 'var(--secondary)' }}>
            <Dumbbell size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Habits Today</p>
            <h3 style={{ fontSize: '1.5rem', color: '#fff', margin: '0.2rem 0' }}>{completedHabitsToday} / {totalHabits}</h3>
            <div style={{ width: '120px', height: '4px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${habitProgressToday}%`, height: '100%', background: 'var(--secondary)', borderRadius: '2px' }}></div>
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-amber)' }}>
            <Trophy size={24} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Best Daily Streak</p>
            <h3 style={{ fontSize: '1.5rem', color: '#fff', margin: '0.2rem 0' }}>{highestStreak} {highestStreak === 1 ? 'day' : 'days'}</h3>
            <p style={{ color: 'var(--accent-amber)', fontSize: '0.75rem', fontWeight: 600 }}>Keep the momentum!</p>
          </div>
        </div>
      </div>

      {/* Main Section Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem' }} className="responsive-grid">
        
        {/* Left Card: Today's Tasks */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
          <div className="flex-between">
            <h2 style={{ fontSize: '1.3rem', color: '#fff' }}>Active Tasks</h2>
            <button onClick={() => setTab('tasks')} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>
              View All Tasks
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {tasks.filter(t => !t.completed).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                <CheckCircle2 size={40} style={{ color: 'var(--secondary)', marginBottom: '0.75rem', opacity: 0.7 }} />
                <p style={{ fontSize: '0.95rem' }}>All tasks completed for today!</p>
              </div>
            ) : (
              tasks.filter(t => !t.completed).slice(0, 4).map(task => (
                <div 
                  key={task.id} 
                  className="glass-card flex-between" 
                  style={{ 
                    padding: '0.85rem 1rem', 
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button 
                      onClick={() => toggleTaskCompletion(task.id)} 
                      style={{ background: 'none', border: 'none', color: 'var(--text-dim)', padding: 0 }}
                    >
                      <Circle size={20} />
                    </button>
                    <div>
                      <p style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.925rem' }}>{task.title}</p>
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem' }}>
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                        <span className={`badge badge-${task.category.toLowerCase()}`}>{task.category}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Card: Habits Today Checklist */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
          <div className="flex-between">
            <h2 style={{ fontSize: '1.3rem', color: '#fff' }}>Habits for {todayName}</h2>
            <button onClick={() => setTab('habits')} style={{ background: 'none', border: 'none', color: 'var(--secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              Edit Habits
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {habits.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                <Dumbbell size={40} style={{ color: 'var(--primary)', marginBottom: '0.75rem', opacity: 0.7 }} />
                <p style={{ fontSize: '0.95rem' }}>No habits tracked. Add some habits!</p>
              </div>
            ) : (
              habits.map(habit => {
                const isCompletedToday = habit.history && habit.history[dayIndex];
                const streak = calculateStreak(habit);
                
                return (
                  <div 
                    key={habit.id} 
                    className="glass-card flex-between" 
                    style={{ 
                      padding: '0.85rem 1rem', 
                      background: isCompletedToday ? 'rgba(20, 184, 166, 0.05)' : 'rgba(255,255,255,0.01)',
                      border: isCompletedToday ? '1px solid rgba(20, 184, 166, 0.15)' : '1px solid rgba(255,255,255,0.04)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.3rem' }}>{habit.emoji || '✨'}</span>
                      <div>
                        <p style={{ 
                          color: isCompletedToday ? 'var(--text-muted)' : 'var(--text-primary)', 
                          fontWeight: 500, 
                          fontSize: '0.925rem',
                          textDecoration: isCompletedToday ? 'line-through' : 'none'
                        }}>
                          {habit.name}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.1rem' }}>
                          Streak: {streak} {streak === 1 ? 'day' : 'days'}
                        </p>
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleHabitDay(habit.id, dayIndex)}
                      className="btn-icon-only"
                      style={{ 
                        color: isCompletedToday ? 'var(--secondary)' : 'var(--text-dim)',
                        padding: '4px',
                        background: 'none'
                      }}
                    >
                      {isCompletedToday ? (
                        <CheckCircle2 size={24} style={{ color: 'var(--secondary)' }} />
                      ) : (
                        <Circle size={24} />
                      )}
                    </button>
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
