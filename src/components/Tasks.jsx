import React, { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square, Filter, Inbox, Search } from 'lucide-react';

export default function Tasks({ tasks, addTask, deleteTask, toggleTaskCompletion }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('Work');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('active'); // active, completed, all

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      priority,
      category,
      completed: false,
      dateCreated: new Date().toISOString()
    });
    setTitle('');
  };

  // Filter & Search Logic
  const filteredTasks = tasks.filter(task => {
    // Tab condition
    if (activeTab === 'active' && task.completed) return false;
    if (activeTab === 'completed' && !task.completed) return false;

    // Search query
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    // Category filter
    if (filterCategory !== 'All' && task.category !== filterCategory) return false;

    // Priority filter
    if (filterPriority !== 'All' && task.priority !== filterPriority.toLowerCase()) return false;

    return true;
  });

  return (
    <div className="tasks-container animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: '2rem' }}>
      
      {/* Left Column: Form & Filters */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Create Task Card */}
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.3rem', color: '#fff', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={20} color="var(--primary)" />
            <span>Create Task</span>
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Task Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Priority</label>
              <select 
                className="form-select" 
                value={priority} 
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="high">🔥 High Priority</option>
                <option value="medium">⚡ Medium Priority</option>
                <option value="low">💤 Low Priority</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '0.5rem' }}>
              <label className="form-label">Category</label>
              <select 
                className="form-select" 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Work">💻 Work</option>
                <option value="Personal">🏠 Personal</option>
                <option value="Health">🧘 Health & Fitness</option>
                <option value="Finance">💰 Finance</option>
                <option value="Custom">✨ Other</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }}>
              <Plus size={18} /> Add Task
            </button>
          </form>
        </div>

        {/* Filters Card */}
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={18} color="var(--secondary)" />
            <span>Filters</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Category</label>
              <select 
                className="form-select" 
                value={filterCategory} 
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
              >
                <option value="All">All Categories</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health & Fitness</option>
                <option value="Finance">Finance</option>
                <option value="Custom">Other</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Priority</label>
              <select 
                className="form-select" 
                value={filterPriority} 
                onChange={(e) => setFilterPriority(e.target.value)}
                style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Task List */}
      <div className="glass-panel" style={{ padding: '1.5rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
        
        {/* Search & Tabs */}
        <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', padding: '3px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <button 
              onClick={() => setActiveTab('active')} 
              style={{
                background: activeTab === 'active' ? 'var(--primary-gradient)' : 'transparent',
                color: activeTab === 'active' ? 'white' : 'var(--text-muted)',
                padding: '0.4rem 0.9rem',
                fontSize: '0.85rem',
                borderRadius: '6px'
              }}
            >
              Active
            </button>
            <button 
              onClick={() => setActiveTab('completed')} 
              style={{
                background: activeTab === 'completed' ? 'var(--primary-gradient)' : 'transparent',
                color: activeTab === 'completed' ? 'white' : 'var(--text-muted)',
                padding: '0.4rem 0.9rem',
                fontSize: '0.85rem',
                borderRadius: '6px'
              }}
            >
              Completed
            </button>
            <button 
              onClick={() => setActiveTab('all')} 
              style={{
                background: activeTab === 'all' ? 'var(--primary-gradient)' : 'transparent',
                color: activeTab === 'all' ? 'white' : 'var(--text-muted)',
                padding: '0.4rem 0.9rem',
                fontSize: '0.85rem',
                borderRadius: '6px'
              }}
            >
              All
            </button>
          </div>

          {/* Search bar */}
          <div style={{ position: 'relative', minWidth: '200px' }}>
            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>
              <Search size={16} />
            </span>
            <input
              type="text"
              className="form-input"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '0.4rem 1rem 0.4rem 2.2rem', fontSize: '0.85rem', width: '100%' }}
            />
          </div>
        </div>

        {/* Task List Render */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, minHeight: '300px' }}>
          {filteredTasks.length === 0 ? (
            <div className="flex-center" style={{ flexDirection: 'column', gap: '0.75rem', flex: 1, color: 'var(--text-dim)', minHeight: '300px' }}>
              <Inbox size={48} strokeWidth={1.2} />
              <p style={{ fontSize: '0.95rem' }}>No matching tasks found.</p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <div 
                key={task.id} 
                className="glass-card flex-between animate-fade-in" 
                style={{ 
                  padding: '0.85rem 1.25rem', 
                  borderLeft: `3px solid ${
                    task.completed 
                      ? 'var(--text-dim)' 
                      : task.priority === 'high' 
                        ? 'var(--accent-rose)' 
                        : task.priority === 'medium' 
                          ? 'var(--accent-amber)' 
                          : 'var(--accent-blue)'
                  }`,
                  background: task.completed ? 'rgba(255,255,255,0.005)' : 'rgba(255,255,255,0.015)',
                  opacity: task.completed ? 0.6 : 1,
                  transition: 'opacity 0.25s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                  <button 
                    onClick={() => toggleTaskCompletion(task.id)} 
                    style={{ background: 'none', border: 'none', color: task.completed ? 'var(--primary)' : 'var(--text-dim)', padding: 0 }}
                  >
                    {task.completed ? (
                      <CheckSquare size={21} style={{ color: 'var(--primary)' }} />
                    ) : (
                      <Square size={21} />
                    )}
                  </button>
                  <div style={{ flex: 1 }}>
                    <p style={{ 
                      color: 'var(--text-primary)', 
                      fontWeight: 500, 
                      fontSize: '0.95rem',
                      textDecoration: task.completed ? 'line-through' : 'none',
                      wordBreak: 'break-word'
                    }}>
                      {task.title}
                    </p>
                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.3rem' }}>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      <span className={`badge badge-${task.category.toLowerCase()}`}>{task.category}</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => deleteTask(task.id)}
                  className="btn-icon-only"
                  style={{ color: 'rgba(244, 63, 94, 0.6)' }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
