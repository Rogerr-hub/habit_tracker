import React, { useState } from 'react';
import { Plus, Trash2, Calendar, Target, Flame, Info } from 'lucide-react';

const COMMON_EMOJIS = ['🏃‍♂️', '💧', '📚', '🧘', '🍎', '🏋️‍♂️', '🛌', '🧠', '💻', '💊', '✨'];

export default function Habits({ habits, addHabit, deleteHabit, toggleHabitDay }) {
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState(5);
  const [emoji, setEmoji] = useState('🏃‍♂️');

  // Days of week short labels
  const daysShort = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Current day index
  const today = new Date();
  const todayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    addHabit({
      name: name.trim(),
      frequency: Number(frequency),
      emoji,
      // history stores Mon-Sun completions for the current week [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
      history: [false, false, false, false, false, false, false],
      dateCreated: new Date().toISOString()
    });
    setName('');
  };

  const calculateStreak = (habit) => {
    let streak = 0;
    // Count consecutive active days backward from today
    for (let i = todayIndex; i >= 0; i--) {
      if (habit.history && habit.history[i]) {
        streak++;
      } else {
        // If today is unchecked, but yesterday was checked, allow continuing the streak
        if (i === todayIndex) {
          continue;
        }
        break;
      }
    }
    return streak;
  };

  return (
    <div className="habits-container animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '2rem' }}>
      
      {/* Left Column: Form Card */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.3rem', color: '#fff', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={20} color="var(--secondary)" />
            <span>Track New Habit</span>
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Habit Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., Drink 3L Water, Meditate"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Emoji Icon</label>
              <div style={{ 
                display: 'flex', 
                flexWrap: 'wrap', 
                gap: '0.4rem', 
                padding: '0.75rem', 
                background: 'rgba(15, 22, 36, 0.5)', 
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}>
                {COMMON_EMOJIS.map(item => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setEmoji(item)}
                    style={{
                      fontSize: '1.3rem',
                      padding: '0.35rem',
                      background: emoji === item ? 'rgba(99, 102, 241, 0.25)' : 'transparent',
                      border: emoji === item ? '1px solid var(--primary)' : '1px solid transparent',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label">Target Frequency ({frequency} days / week)</label>
              <input
                type="range"
                min="1"
                max="7"
                className="form-range"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                style={{ 
                  width: '100%', 
                  accentColor: 'var(--secondary)',
                  cursor: 'pointer',
                  height: '6px',
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '3px',
                  outline: 'none'
                }}
              />
              <div className="flex-between" style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
                <span>1 day</span>
                <span>7 days (Daily)</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', background: 'var(--secondary-gradient)', boxShadow: '0 4px 14px rgba(20, 184, 166, 0.3)' }}>
              <Plus size={18} /> Add Habit
            </button>
          </form>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'left' }}>
          <Info size={18} style={{ color: 'var(--secondary)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Weekly Resets</p>
            <p>Habit history displays tracking for the current calendar week. Keep check-ins active to grow your flame streaks.</p>
          </div>
        </div>
      </div>

      {/* Right Column: Habits Matrix */}
      <div className="glass-panel" style={{ padding: '1.75rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'left' }}>
        <h2 style={{ fontSize: '1.3rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={20} color="var(--secondary)" />
          <span>This Week's Tracker</span>
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {habits.length === 0 ? (
            <div className="flex-center" style={{ flexDirection: 'column', gap: '0.75rem', minHeight: '300px', color: 'var(--text-dim)' }}>
              <Target size={48} strokeWidth={1.2} />
              <p style={{ fontSize: '0.95rem' }}>No habits registered yet.</p>
            </div>
          ) : (
            habits.map(habit => {
              const weekCompletedCount = habit.history ? habit.history.filter(Boolean).length : 0;
              const isTargetMet = weekCompletedCount >= habit.frequency;
              const streak = calculateStreak(habit);

              return (
                <div 
                  key={habit.id} 
                  className="glass-card animate-fade-in" 
                  style={{ 
                    padding: '1.25rem', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1rem',
                    background: isTargetMet ? 'rgba(20, 184, 166, 0.02)' : 'rgba(255, 255, 255, 0.01)',
                    border: isTargetMet ? '1px solid rgba(20, 184, 166, 0.15)' : '1px solid rgba(255, 255, 255, 0.04)'
                  }}
                >
                  {/* Habit header */}
                  <div className="flex-between">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.6rem', padding: '0.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                        {habit.emoji}
                      </span>
                      <div>
                        <h3 style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{habit.name}</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem' }}>
                          <span style={{ color: isTargetMet ? 'var(--secondary)' : 'var(--text-muted)', fontWeight: isTargetMet ? 600 : 400 }}>
                            Target: {weekCompletedCount}/{habit.frequency} days
                          </span>
                          {isTargetMet && <span style={{ fontSize: '0.75rem', padding: '1px 6px', background: 'rgba(20, 184, 166, 0.15)', color: 'var(--secondary)', borderRadius: '4px', fontWeight: 600 }}>MET</span>}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div className="flex-center" style={{ gap: '0.2rem', padding: '0.2rem 0.6rem', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-amber)', fontSize: '0.8rem', fontWeight: 600 }}>
                        <Flame size={14} fill="var(--accent-amber)" />
                        <span>{streak}d streak</span>
                      </div>
                      
                      <button 
                        onClick={() => deleteHabit(habit.id)}
                        className="btn-icon-only"
                        style={{ color: 'rgba(244, 63, 94, 0.6)', padding: '6px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Mon-Sun tracker grid */}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(7, 1fr)', 
                    gap: '0.5rem', 
                    padding: '0.5rem',
                    background: 'rgba(0, 0, 0, 0.15)', 
                    borderRadius: '8px'
                  }}>
                    {daysShort.map((day, idx) => {
                      const isChecked = habit.history && habit.history[idx];
                      const isCurrentDay = idx === todayIndex;

                      return (
                        <div 
                          key={day} 
                          onClick={() => toggleHabitDay(habit.id, idx)}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.4rem',
                            padding: '0.4rem 0.2rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            background: isCurrentDay ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                            border: isCurrentDay ? '1px dashed rgba(99, 102, 241, 0.4)' : '1px solid transparent',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <span style={{ 
                            fontSize: '0.7rem', 
                            color: isCurrentDay ? 'var(--primary)' : 'var(--text-dim)', 
                            fontWeight: isCurrentDay ? 700 : 500,
                            textTransform: 'uppercase'
                          }}>
                            {day}
                          </span>
                          <div style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isChecked ? 'var(--secondary)' : 'rgba(255,255,255,0.04)',
                            border: isChecked ? 'none' : '1px solid rgba(255,255,255,0.1)',
                            color: 'white',
                            fontSize: '0.8rem',
                            transition: 'all 0.15s ease'
                          }}>
                            {isChecked && '✓'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
