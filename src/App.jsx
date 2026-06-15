import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Habits from './components/Habits';
import Analytics from './components/Analytics';
import { LogOut, LayoutDashboard, CheckSquare, Calendar, BarChart2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(() => {
    return localStorage.getItem('aura_tracker_current_user') || null;
  });
  const [tab, setTab] = useState('dashboard');
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load user data from Serverless Database API when user changes
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setHabits([]);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/data?user=${encodeURIComponent(user)}`);
        if (res.ok) {
          const data = await res.json();
          setTasks(data.tasks || []);
          setHabits(data.habits || []);
        } else {
          console.error('Error fetching data from API:', res.statusText);
        }
      } catch (err) {
        console.error('Failed to connect to database API:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Unified save function to persist data to the serverless DB
  const saveToDatabase = async (updatedTasks, updatedHabits) => {
    if (!user) return;
    try {
      await fetch(`/api/data?user=${encodeURIComponent(user)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tasks: updatedTasks, habits: updatedHabits }),
      });
    } catch (err) {
      console.error('Error saving data to database API:', err);
    }
  };

  // Task Actions
  const addTask = (taskData) => {
    const newTask = {
      ...taskData,
      id: 'task_' + Math.random().toString(36).substr(2, 9)
    };
    const newTasks = [newTask, ...tasks];
    setTasks(newTasks);
    saveToDatabase(newTasks, habits);
  };

  const deleteTask = (id) => {
    const newTasks = tasks.filter(t => t.id !== id);
    setTasks(newTasks);
    saveToDatabase(newTasks, habits);
  };

  const toggleTaskCompletion = (id) => {
    const newTasks = tasks.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    setTasks(newTasks);
    saveToDatabase(newTasks, habits);
  };

  // Habit Actions
  const addHabit = (habitData) => {
    const newHabit = {
      ...habitData,
      id: 'habit_' + Math.random().toString(36).substr(2, 9)
    };
    const newHabits = [newHabit, ...habits];
    setHabits(newHabits);
    saveToDatabase(tasks, newHabits);
  };

  const deleteHabit = (id) => {
    const newHabits = habits.filter(h => h.id !== id);
    setHabits(newHabits);
    saveToDatabase(tasks, newHabits);
  };

  const toggleHabitDay = (habitId, dayIndex) => {
    const newHabits = habits.map(h => {
      if (h.id === habitId) {
        const newHistory = [...h.history];
        newHistory[dayIndex] = !newHistory[dayIndex];
        return { ...h, history: newHistory };
      }
      return h;
    });
    setHabits(newHabits);
    saveToDatabase(tasks, newHabits);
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
      <main className="main-content" style={{ position: 'relative' }}>
        {loading && (
          <div className="flex-center" style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            minHeight: '400px',
            background: 'rgba(8, 11, 17, 0.7)',
            backdropFilter: 'blur(4px)',
            zIndex: 10,
            borderRadius: 'var(--radius-lg)'
          }}>
            <div className="flex-center" style={{ flexDirection: 'column', gap: '1rem' }}>
              <span className="spinner" style={{
                width: '36px',
                height: '36px',
                border: '3px solid rgba(255, 255, 255, 0.1)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }}></span>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>Syncing Database...</p>
            </div>
          </div>
        )}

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
        © {new Date().getFullYear()} Aura Tracker. Powered by Vercel KV.
      </footer>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
