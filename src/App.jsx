import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Habits from './components/Habits';
import Analytics from './components/Analytics';
import { LogOut, LayoutDashboard, CheckSquare, Calendar, BarChart2 } from 'lucide-react';

const MOCK_DATA = {
  firdaus: {
    tasks: [
      { id: 't1', title: 'Review morning metrics', priority: 'high', category: 'Work', completed: true, dateCreated: new Date().toISOString() },
      { id: 't2', title: 'Plan weekly roadmap sprint', priority: 'medium', category: 'Work', completed: false, dateCreated: new Date().toISOString() },
      { id: 't3', title: 'Gym leg day session', priority: 'high', category: 'Health', completed: false, dateCreated: new Date().toISOString() },
      { id: 't4', title: 'Pay credit card dues', priority: 'low', category: 'Finance', completed: false, dateCreated: new Date().toISOString() }
    ],
    habits: [
      { id: 'h1', name: 'Drink 3L Water', frequency: 7, emoji: '💧', history: [true, true, true, false, false, false, false], dateCreated: new Date().toISOString() },
      { id: 'h2', name: 'Cardio Run', frequency: 4, emoji: '🏃‍♂️', history: [true, false, true, false, false, false, false], dateCreated: new Date().toISOString() },
      { id: 'h3', name: 'Read Technology Blog', frequency: 5, emoji: '📚', history: [true, true, false, false, false, false, false], dateCreated: new Date().toISOString() }
    ]
  },
  amelia: {
    tasks: [
      { id: 't1', title: 'Refactor UI dashboard components', priority: 'high', category: 'Work', completed: true, dateCreated: new Date().toISOString() },
      { id: 't2', title: 'Schedule sync with marketing', priority: 'low', category: 'Work', completed: false, dateCreated: new Date().toISOString() },
      { id: 't3', title: 'Prepare fresh salad prep', priority: 'medium', category: 'Health', completed: true, dateCreated: new Date().toISOString() },
      { id: 't4', title: 'Review monthly balance sheet', priority: 'high', category: 'Finance', completed: false, dateCreated: new Date().toISOString() }
    ],
    habits: [
      { id: 'h1', name: 'Morning Yoga', frequency: 5, emoji: '🧘', history: [true, true, false, true, false, false, false], dateCreated: new Date().toISOString() },
      { id: 'h2', name: 'Eat 2 Portions Fruits', frequency: 6, emoji: '🍎', history: [true, true, true, false, false, false, false], dateCreated: new Date().toISOString() },
      { id: 'h3', name: 'Meditation Session', frequency: 7, emoji: '🧠', history: [true, false, true, false, false, false, false], dateCreated: new Date().toISOString() }
    ]
  }
};

export default function App() {
  const [user, setUser] = useState(() => {
    return localStorage.getItem('aura_tracker_current_user') || null;
  });
  const [tab, setTab] = useState('dashboard');
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);

  // Load user data when user changes
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setHabits([]);
      return;
    }

    const savedTasks = localStorage.getItem(`aura_${user}_tasks`);
    const savedHabits = localStorage.getItem(`aura_${user}_habits`);

    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      // Seed with mock data
      const defaultTasks = MOCK_DATA[user]?.tasks || [];
      setTasks(defaultTasks);
      localStorage.setItem(`aura_${user}_tasks`, JSON.stringify(defaultTasks));
    }

    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    } else {
      // Seed with mock data
      const defaultHabits = MOCK_DATA[user]?.habits || [];
      setHabits(defaultHabits);
      localStorage.setItem(`aura_${user}_habits`, JSON.stringify(defaultHabits));
    }
  }, [user]);

  // Sync tasks to localStorage
  const syncTasks = (newTasks) => {
    setTasks(newTasks);
    if (user) {
      localStorage.setItem(`aura_${user}_tasks`, JSON.stringify(newTasks));
    }
  };

  // Sync habits to localStorage
  const syncHabits = (newHabits) => {
    setHabits(newHabits);
    if (user) {
      localStorage.setItem(`aura_${user}_habits`, JSON.stringify(newHabits));
    }
  };

  // Login handler
  const handleLogin = (username) => {
    setUser(username);
    localStorage.setItem('aura_tracker_current_user', username);
    setTab('dashboard');
  };

  // Logout handler
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('aura_tracker_current_user');
  };

  // Task Actions
  const addTask = (taskData) => {
    const newTask = {
      ...taskData,
      id: 'task_' + Math.random().toString(36).substr(2, 9)
    };
    syncTasks([newTask, ...tasks]);
  };

  const deleteTask = (id) => {
    syncTasks(tasks.filter(t => t.id !== id));
  };

  const toggleTaskCompletion = (id) => {
    syncTasks(tasks.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
  };

  // Habit Actions
  const addHabit = (habitData) => {
    const newHabit = {
      ...habitData,
      id: 'habit_' + Math.random().toString(36).substr(2, 9)
    };
    syncHabits([newHabit, ...habits]);
  };

  const deleteHabit = (id) => {
    syncHabits(habits.filter(h => h.id !== id));
  };

  const toggleHabitDay = (habitId, dayIndex) => {
    syncHabits(habits.map(h => {
      if (h.id === habitId) {
        const newHistory = [...h.history];
        newHistory[dayIndex] = !newHistory[dayIndex];
        return { ...h, history: newHistory };
      }
      return h;
    }));
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Active user avatar letter
  const avatarLetter = user.charAt(0).toUpperCase();

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <header className="glass-panel" style={{ 
        margin: '1rem auto 0 auto', 
        width: 'calc(100% - 2rem)', 
        maxWidth: '1200px', 
        padding: '0.85rem 2rem', 
        borderRadius: 'var(--radius-md)', 
        borderBottom: '1px solid var(--card-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        {/* App Title Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.4rem' }}>✨</span>
          <span style={{ 
            fontFamily: 'var(--font-display)', 
            fontWeight: 800, 
            fontSize: '1.2rem', 
            background: 'linear-gradient(135deg, #a855f7 0%, #6366f1 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em'
          }}>
            Aura Tracker
          </span>
        </div>

        {/* Center Tabs Navigation */}
        <nav style={{ display: 'flex', gap: '0.25rem' }}>
          <button 
            onClick={() => setTab('dashboard')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              background: tab === 'dashboard' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
              color: tab === 'dashboard' ? 'var(--primary)' : 'var(--text-muted)',
              border: 'none',
              fontWeight: 600
            }}
          >
            <LayoutDashboard size={16} style={{ marginRight: '6px' }} />
            Dashboard
          </button>
          <button 
            onClick={() => setTab('tasks')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              background: tab === 'tasks' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
              color: tab === 'tasks' ? 'var(--primary)' : 'var(--text-muted)',
              border: 'none',
              fontWeight: 600
            }}
          >
            <CheckSquare size={16} style={{ marginRight: '6px' }} />
            Tasks
          </button>
          <button 
            onClick={() => setTab('habits')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              background: tab === 'habits' ? 'rgba(20, 184, 166, 0.12)' : 'transparent',
              color: tab === 'habits' ? 'var(--secondary)' : 'var(--text-muted)',
              border: 'none',
              fontWeight: 600
            }}
          >
            <Calendar size={16} style={{ marginRight: '6px' }} />
            Habits
          </button>
          <button 
            onClick={() => setTab('analytics')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              background: tab === 'analytics' ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
              color: tab === 'analytics' ? 'var(--primary)' : 'var(--text-muted)',
              border: 'none',
              fontWeight: 600
            }}
          >
            <BarChart2 size={16} style={{ marginRight: '6px' }} />
            Analytics
          </button>
        </nav>

        {/* User Profile / Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="flex-center" style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: user === 'firdaus' ? 'var(--primary-gradient)' : 'var(--secondary-gradient)',
              color: 'white', 
              fontWeight: 700,
              fontSize: '0.9rem',
              boxShadow: '0 0 10px rgba(255, 255, 255, 0.05)'
            }}>
              {avatarLetter}
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
              {user}
            </span>
          </div>

          <button onClick={handleLogout} className="btn-icon-only" title="Logout" style={{ padding: '6px' }}>
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {tab === 'dashboard' && (
          <Dashboard 
            tasks={tasks} 
            habits={habits} 
            setTab={setTab} 
            toggleTaskCompletion={toggleTaskCompletion} 
            toggleHabitDay={toggleHabitDay} 
          />
        )}
        {tab === 'tasks' && (
          <Tasks 
            tasks={tasks} 
            addTask={addTask} 
            deleteTask={deleteTask} 
            toggleTaskCompletion={toggleTaskCompletion} 
          />
        )}
        {tab === 'habits' && (
          <Habits 
            habits={habits} 
            addHabit={addHabit} 
            deleteHabit={deleteHabit} 
            toggleHabitDay={toggleHabitDay} 
          />
        )}
        {tab === 'analytics' && (
          <Analytics 
            tasks={tasks} 
            habits={habits} 
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.8rem', borderTop: '1px solid rgba(255, 255, 255, 0.03)' }}>
        © {new Date().getFullYear()} Aura Tracker. Designed for Firdaus & Amelia.
      </footer>
    </div>
  );
}
