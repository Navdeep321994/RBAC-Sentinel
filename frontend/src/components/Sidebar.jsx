import React from 'react';
import { LayoutDashboard, Database, Users, LogOut, ShieldAlert, Key } from 'lucide-react';

export default function Sidebar({ user, activeTab, setActiveTab, onLogout }) {
  const isAdmin = user.role === 'Admin';

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, permission: true },
    { id: 'projects', label: 'Projects Database', icon: Database, permission: true },
    { id: 'users', label: 'User Operations', icon: Users, permission: isAdmin, locked: !isAdmin }
  ];

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-brand">
        <Key className="brand-icon" size={24} />
        <h2>RBAC Guardian</h2>
      </div>

      <div className="sidebar-profile">
        <div className={`profile-avatar ${user.role.toLowerCase()}`}>
          {user.name.charAt(0)}
        </div>
        <div className="profile-info">
          <h3>{user.name}</h3>
          <span className={`badge badge-${user.role.toLowerCase()}`}>
            {user.role}
          </span>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          if (item.locked) {
            return (
              <div 
                key={item.id} 
                className="menu-item locked"
                title="Admin only. Your role does not have user management privileges."
              >
                <Icon className="menu-icon" size={20} />
                <span>{item.label}</span>
                <ShieldAlert className="lock-icon" size={14} />
              </div>
            );
          }

          return (
            <button
              key={item.id}
              className={`menu-item btn-reset ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon className="menu-icon" size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="outline-btn logout-btn" onClick={onLogout}>
          <LogOut size={16} /> Logout Session
        </button>
      </div>

      <style>{`
        .sidebar {
          width: 280px;
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          border-radius: 0;
          border-left: none;
          border-top: none;
          border-bottom: none;
          display: flex;
          flex-direction: column;
          padding: 24px;
          z-index: 100;
        }

        @media (max-width: 1024px) {
          .sidebar {
            width: 80px;
            padding: 16px 8px;
          }
          .sidebar-brand h2,
          .profile-info,
          .menu-item span,
          .lock-icon,
          .logout-btn span {
            display: none;
          }
          .sidebar-brand {
            justify-content: center;
          }
          .sidebar-profile {
            justify-content: center;
            border-bottom: none;
            padding-bottom: 0;
          }
          .menu-item {
            justify-content: center;
            padding: 12px;
          }
          .logout-btn {
            padding: 12px;
            justify-content: center;
            width: 100%;
          }
        }

        @media (max-width: 768px) {
          .sidebar {
            display: none; /* Handled in mobile view */
          }
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border-color);
        }

        .brand-icon {
          color: var(--color-primary);
          filter: drop-shadow(0 0 4px var(--color-primary));
        }

        .sidebar-brand h2 {
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, white, var(--text-muted));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .sidebar-profile {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 0;
          border-bottom: 1px solid var(--border-color);
        }

        .profile-avatar {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.2rem;
          color: white;
        }

        .profile-avatar.admin {
          background: linear-gradient(135deg, var(--color-secondary), #d946ef);
          box-shadow: 0 0 12px rgba(168, 85, 247, 0.4);
        }
        
        .profile-avatar.editor {
          background: linear-gradient(135deg, var(--color-primary), #3b82f6);
          box-shadow: 0 0 12px rgba(99, 102, 241, 0.4);
        }

        .profile-avatar.viewer {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid var(--border-color);
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .profile-info h3 {
          font-size: 1rem;
          color: white;
        }

        .profile-info .badge {
          font-size: 0.65rem;
          padding: 2px 6px;
          align-self: flex-start;
        }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 24px 0;
          flex-grow: 1;
        }

        .btn-reset {
          background: none;
          border: none;
          text-align: left;
          width: 100%;
          font-family: inherit;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          color: var(--text-muted);
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .menu-item:hover:not(.locked) {
          background: rgba(255, 255, 255, 0.03);
          color: white;
        }

        .menu-item.active {
          background: rgba(99, 102, 241, 0.1);
          color: var(--color-primary);
          border-left: 3px solid var(--color-primary);
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;
        }

        .menu-item.locked {
          opacity: 0.4;
          cursor: not-allowed;
          position: relative;
        }

        .lock-icon {
          position: absolute;
          right: 16px;
          color: var(--color-danger);
        }

        .sidebar-footer {
          padding-top: 16px;
          border-top: 1px solid var(--border-color);
        }

        .logout-btn {
          width: 100%;
          color: #ef4444;
          border-color: rgba(239, 68, 68, 0.2);
          background: rgba(239, 68, 68, 0.02);
        }

        .logout-btn:hover {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
        }
      `}</style>
    </aside>
  );
}
