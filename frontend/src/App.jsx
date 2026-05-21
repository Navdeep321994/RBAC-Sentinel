import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import DashboardOverview from './components/DashboardOverview';
import ProjectList from './components/ProjectList';
import UserManagement from './components/UserManagement';
import RbacVisualizer from './components/RbacVisualizer';
import { Shield, Sparkles, Terminal } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Check active local user session
    const currentUser = api.auth.getCurrentUser();
    const currentToken = api.auth.getToken();
    if (currentUser && currentToken) {
      setUser(currentUser);
      setToken(currentToken);
    }
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setToken(api.auth.getToken());
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    api.auth.logout();
    setUser(null);
    setToken(null);
    showToast('Session Ended', 'You have logged out successfully.', 'info');
  };

  // Toast triggers
  const showToast = (title, message, type = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    
    // Auto purge toast after 4s
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview user={user} setActiveTab={setActiveTab} showToast={showToast} />;
      case 'projects':
        return <ProjectList userRole={user.role} showToast={showToast} />;
      case 'users':
        return <UserManagement user={user} showToast={showToast} />;
      default:
        return <DashboardOverview user={user} setActiveTab={setActiveTab} showToast={showToast} />;
    }
  };

  return (
    <div className="app-wrapper">
      {/* Toast Notification Deck */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <div className="toast-content">
              <h4>{toast.title}</h4>
              <p>{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      {!user ? (
        // Login & Register Panel
        <main className="auth-wrapper" style={{ width: '100%' }}>
          <Login onAuthSuccess={handleAuthSuccess} showToast={showToast} />
        </main>
      ) : (
        // Main App Layout
        <>
          <Sidebar 
            user={user} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            onLogout={handleLogout} 
          />

          <main className="main-content">
            {/* Embedded Active Tab View */}
            <div className="tab-view-container">
              {renderActiveView()}
            </div>

            {/* Always-on-screen Live Security Debugger Dashboard Console */}
            <div className="docked-visualizer">
              <RbacVisualizer token={token} user={user} />
            </div>
          </main>
        </>
      )}

      <style>{`
        .auth-wrapper {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tab-view-container {
          flex-grow: 1;
        }

        .docked-visualizer {
          margin-top: 20px;
          border-top: 1px dashed var(--border-color);
          padding-top: 30px;
        }
      `}</style>
    </div>
  );
}
