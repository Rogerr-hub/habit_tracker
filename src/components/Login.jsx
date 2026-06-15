import React, { useState } from 'react';
import { ShieldAlert, LogIn, Lock, User } from 'lucide-react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Hardcoded credentials check
    const validUsers = {
      firdaus: 'firdaus-tracker-2026',
      amelia: 'amelia-tracker-2026'
    };

    setTimeout(() => {
      const normalizedUsername = username.trim().toLowerCase();
      if (validUsers[normalizedUsername] && validUsers[normalizedUsername] === password) {
        onLogin(normalizedUsername);
      } else {
        setError('Invalid username or password. Please try again.');
        setLoading(false);
      }
    }, 600); // Add a small delay for premium feels/loading effect
  };

  return (
    <div className="login-wrapper flex-center" style={{ minHeight: '100vh', padding: '1.5rem' }}>
      <div className="glass-panel login-card animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem 2rem' }}>
        <div className="login-header" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="logo-glow flex-center" style={{ 
            width: '60px', 
            height: '60px', 
            borderRadius: '16px', 
            background: 'var(--primary-gradient)', 
            margin: '0 auto 1rem auto',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)'
          }}>
            <LogIn size={28} color="white" />
          </div>
          <h2 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Aura Tracker</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Sign in to access your daily dashboard</p>
        </div>

        {error && (
          <div className="login-error flex-between" style={{ 
            background: 'rgba(244, 63, 94, 0.1)', 
            border: '1px solid rgba(244, 63, 94, 0.2)', 
            padding: '0.75rem 1rem', 
            borderRadius: 'var(--radius-sm)', 
            color: '#fda4af', 
            fontSize: '0.875rem', 
            marginBottom: '1.5rem',
            animation: 'fadeIn 0.3s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={18} />
              <span>{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>
                <User size={18} />
              </span>
              <input
                type="text"
                className="form-input"
                placeholder="Enter username (firdaus / amelia)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>
                <Lock size={18} />
              </span>
              <input
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', borderRadius: 'var(--radius-sm)' }}
            disabled={loading}
          >
            {loading ? (
              <span className="flex-center" style={{ gap: '0.5rem' }}>
                <span className="spinner" style={{
                  width: '18px',
                  height: '18px',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTopColor: '#white',
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite'
                }}></span>
                Signing In...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
          <p>Demo Credentials provided in documentation.</p>
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}
