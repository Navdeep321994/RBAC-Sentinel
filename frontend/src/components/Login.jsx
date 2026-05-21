import React, { useState } from 'react';
import { Mail, Lock, User, LogIn, UserPlus, Shield, LockKeyhole } from 'lucide-react';
import { api } from '../services/api';

export default function Login({ onAuthSuccess, showToast }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Viewer');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const response = await api.auth.login(email, password);
        showToast('Success', `Welcome back, ${response.user.name}!`, 'success');
        onAuthSuccess(response.user);
      } else {
        const response = await api.auth.register(name, email, password, role);
        showToast('Success', `Account created! Welcome, ${response.user.name}!`, 'success');
        onAuthSuccess(response.user);
      }
    } catch (err) {
      console.error(err);
      showToast(err.error || 'Authentication Failed', err.message || 'Please check your inputs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail) => {
    setLoading(true);
    setEmail(demoEmail);
    setPassword('Password123');
    setIsLogin(true);

    try {
      const response = await api.auth.login(demoEmail, 'Password123');
      showToast('Success', `Welcome back, ${response.user.name}! (Logged in as ${response.user.role})`, 'success');
      onAuthSuccess(response.user);
    } catch (err) {
      console.error(err);
      showToast(err.error || 'Authentication Failed', err.message || 'Demo user login failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-header fade-in">
        <div className="logo-glow">
          <Shield size={42} className="logo-icon" />
        </div>
        <h1>RBAC Sentinel</h1>
        <p>Advanced Role-Based Access Control Demo System</p>
      </div>

      <div className="login-card glass-panel fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="tabs">
          <button 
            className={`tab-btn ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            <LogIn size={18} /> Sign In
          </button>
          <button 
            className={`tab-btn ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            <UserPlus size={18} /> Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  id="reg-name"
                  className="form-control"
                  placeholder="e.g. Marcus Wright"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reg-email">Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                id="reg-email"
                className="form-control"
                placeholder="e.g. john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-pass">Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                id="reg-pass"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="reg-role">Assign Role</label>
              <div className="input-with-icon">
                <LockKeyhole size={18} className="input-icon" />
                <select
                  id="reg-role"
                  className="form-control"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="Viewer">Viewer (Read Only)</option>
                  <option value="Editor">Editor (Create, Read, Update)</option>
                  <option value="Admin">Admin (Full Control)</option>
                </select>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            className="glow-btn submit-btn" 
            disabled={loading}
          >
            {loading ? 'Processing...' : isLogin ? 'Authenticate Access' : 'Create Secure Profile'}
          </button>
        </form>
      </div>

      <div className="demo-accounts-panel fade-in" style={{ animationDelay: '0.2s' }}>
        <h3>Demo Quick-Access Profiles</h3>
        <p>Bypass manual registration and instantly experience the dashboard in different roles:</p>
        
        <div className="demo-grid">
          <div className="demo-card glass-panel admin" onClick={() => handleQuickLogin('admin@example.com')}>
            <div className="demo-avatar secondary-glow">A</div>
            <div className="demo-info">
              <h4>Sarah Connor</h4>
              <span className="badge badge-admin">Admin</span>
              <p className="role-desc">Full system controls, resource management, and user permissions.</p>
            </div>
          </div>

          <div className="demo-card glass-panel editor" onClick={() => handleQuickLogin('editor@example.com')}>
            <div className="demo-avatar primary-glow">E</div>
            <div className="demo-info">
              <h4>John Doe</h4>
              <span className="badge badge-editor">Editor</span>
              <p className="role-desc">Can create and modify resource documents. Cannot delete or manage users.</p>
            </div>
          </div>

          <div className="demo-card glass-panel viewer" onClick={() => handleQuickLogin('viewer@example.com')}>
            <div className="demo-avatar default-glow">V</div>
            <div className="demo-info">
              <h4>Jane Smith</h4>
              <span className="badge badge-viewer">Viewer</span>
              <p className="role-desc">Strictly read-only access. Cannot create, edit, or delete items.</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .login-container {
          max-width: 900px;
          margin: 0 auto;
          padding: 60px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 30px;
          width: 100%;
        }

        .login-header {
          text-align: center;
        }

        .logo-glow {
          width: 80px;
          height: 80px;
          border-radius: 24px;
          background: linear-gradient(135deg, var(--color-primary-glow), var(--color-secondary-glow));
          border: 1px solid rgba(168, 85, 247, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.15);
        }

        .logo-icon {
          color: #a855f7;
          filter: drop-shadow(0 0 8px rgba(168, 85, 247, 0.5));
        }

        .login-header h1 {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #fff 40%, var(--color-secondary) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
        }

        .login-header p {
          color: var(--text-muted);
          font-size: 1.1rem;
        }

        .login-card {
          width: 100%;
          max-width: 480px;
          padding: 30px;
          overflow: hidden;
        }

        .tabs {
          display: flex;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 24px;
        }

        .tab-btn {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-muted);
          padding: 12px;
          font-family: var(--font-sans);
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all var(--transition-fast);
          position: relative;
        }

        .tab-btn:hover {
          color: white;
        }

        .tab-btn.active {
          color: var(--color-primary);
        }

        .tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--color-primary);
          box-shadow: 0 0 10px var(--color-primary);
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 16px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .input-with-icon .form-control {
          padding-left: 48px;
          width: 100%;
        }

        .submit-btn {
          width: 100%;
          justify-content: center;
          padding: 14px;
          margin-top: 10px;
          font-size: 1rem;
        }

        .demo-accounts-panel {
          width: 100%;
          text-align: center;
          margin-top: 20px;
        }

        .demo-accounts-panel h3 {
          font-size: 1.3rem;
          margin-bottom: 8px;
          color: var(--text-main);
        }

        .demo-accounts-panel > p {
          color: var(--text-muted);
          font-size: 0.95rem;
          margin-bottom: 24px;
        }

        .demo-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          width: 100%;
        }

        @media (max-width: 850px) {
          .demo-grid {
            grid-template-columns: 1fr;
          }
        }

        .demo-card {
          padding: 16px;
          display: flex;
          gap: 16px;
          text-align: left;
          cursor: pointer;
          transition: all var(--transition-normal);
          border: 1px solid rgba(255, 255, 255, 0.03);
        }

        .demo-card:hover {
          transform: translateY(-4px);
          border-color: rgba(255, 255, 255, 0.12);
        }

        .demo-card.admin:hover {
          box-shadow: 0 10px 25px rgba(168, 85, 247, 0.15);
          border-color: rgba(168, 85, 247, 0.3);
        }
        
        .demo-card.editor:hover {
          box-shadow: 0 10px 25px rgba(99, 102, 241, 0.15);
          border-color: rgba(99, 102, 241, 0.3);
        }

        .demo-card.viewer:hover {
          box-shadow: 0 10px 25px rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .demo-avatar {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.2rem;
          flex-shrink: 0;
        }

        .secondary-glow {
          background: rgba(168, 85, 247, 0.15);
          color: #c084fc;
          border: 1px solid rgba(168, 85, 247, 0.2);
        }

        .primary-glow {
          background: rgba(99, 102, 241, 0.15);
          color: #818cf8;
          border: 1px solid rgba(99, 102, 241, 0.2);
        }

        .default-glow {
          background: rgba(255, 255, 255, 0.05);
          color: white;
          border: 1px solid var(--border-color);
        }

        .demo-info {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .demo-info h4 {
          font-size: 1rem;
          color: white;
        }

        .demo-info .badge {
          align-self: flex-start;
          font-size: 0.7rem;
          padding: 2px 8px;
        }

        .role-desc {
          font-size: 0.8rem;
          color: var(--text-muted);
          line-height: 1.3;
        }
      `}</style>
    </div>
  );
}
