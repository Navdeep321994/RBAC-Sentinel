import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, FolderKanban, ShieldCheck, Cpu, Key, HelpCircle, Activity } from 'lucide-react';
import { api } from '../services/api';
import PermissionMatrix from './PermissionMatrix';

export default function DashboardOverview({ user, setActiveTab, showToast }) {
  const [stats, setStats] = useState({
    projectsCount: 0,
    usersCount: 0,
    activeRoleClearance: user.role
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      try {
        const projects = await api.resources.getAll();
        
        let usersCount = 3; // seeded default count
        if (user.role === 'Admin') {
          const users = await api.users.getAll();
          usersCount = users.length;
        }

        setStats({
          projectsCount: projects.length,
          usersCount: usersCount,
          activeRoleClearance: user.role
        });
      } catch (err) {
        console.error(err);
        // Viewer can fetch projects but not users, so it's normal if user list fails for viewer
        try {
          const projects = await api.resources.getAll();
          setStats({
            projectsCount: projects.length,
            usersCount: 3, // fallback seed count
            activeRoleClearance: user.role
          });
        } catch {}
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [user]);

  const cards = [
    {
      id: 'proj',
      title: 'Database Projects',
      value: stats.projectsCount,
      desc: 'Active operational projects in shared DB',
      icon: FolderKanban,
      color: 'primary',
      action: () => setActiveTab('projects')
    },
    {
      id: 'users',
      title: 'Monitored Users',
      value: stats.usersCount,
      desc: user.role === 'Admin' ? 'Registered user sessions' : 'Standard seeded user accounts',
      icon: Users,
      color: 'secondary',
      action: user.role === 'Admin' ? () => setActiveTab('users') : null
    },
    {
      id: 'rbac',
      title: 'Clearance Level',
      value: stats.activeRoleClearance,
      desc: `Subject: ${user.name}`,
      icon: ShieldCheck,
      color: 'success',
      action: null
    }
  ];

  return (
    <div className="overview-container fade-in">
      <div className="page-header">
        <div>
          <h1>Operations Core Desk</h1>
          <p>Supervise authorization metrics, active clearances, and verify RBAC middleware validations.</p>
        </div>
        <div className="system-status-indicator">
          <Activity size={14} className="status-pulse-icon" />
          <span>RBAC Shield: <strong>ACTIVE</strong></span>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          const isInteractive = !!card.action;
          return (
            <div 
              key={card.id} 
              className={`stat-card glass-panel card-${card.color} ${isInteractive ? 'interactive' : ''}`}
              onClick={card.action ? card.action : undefined}
            >
              <div className="stat-main">
                <div className="stat-info">
                  <span className="stat-title">{card.title}</span>
                  <span className="stat-value">{card.value}</span>
                </div>
                <div className="stat-icon-wrapper">
                  <Icon size={24} className="stat-icon" />
                </div>
              </div>
              <p className="stat-desc">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Middle Grid: Detailed Overview / Matrix */}
      <div className="dashboard-layout-grid">
        {/* Profile/Role Overview */}
        <div className="profile-security-card glass-panel">
          <div className="card-header-icon">
            <Cpu size={28} className="cpu-icon" />
          </div>
          <h3>Client-Side Identity Verification</h3>
          <p className="subtitle">Operational specifications parsed from local JWT headers:</p>

          <div className="session-specs">
            <div className="spec-item">
              <span className="spec-label">Assigned Operator:</span>
              <span className="spec-value">{user.name}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Secure Profile E-Mail:</span>
              <span className="spec-value">{user.email}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Authorization Token Node:</span>
              <span className="spec-value mono">UID-{user.id}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Current Access Role:</span>
              <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
            </div>
          </div>

          <div className="role-privilege-bulletin">
            <h4>Active Permissions In Effect:</h4>
            <ul>
              {user.role === 'Admin' && (
                <>
                  <li><span className="dot allow"></span> Full Create, Read, Update, and Delete project permissions.</li>
                  <li><span className="dot allow"></span> Master clearance to read, create, delete users, and reallocate roles.</li>
                  <li><span className="dot allow"></span> Global system configuration bypass parameters unlocked.</li>
                </>
              )}
              {user.role === 'Editor' && (
                <>
                  <li><span className="dot allow"></span> Read access across all project directories.</li>
                  <li><span className="dot allow"></span> Creation clearance for introducing new projects.</li>
                  <li><span className="dot allow"></span> Editing rights for amending ongoing project reports.</li>
                  <li><span className="dot deny"></span> Deletion rights are strictly locked (Requires Admin approval).</li>
                  <li><span className="dot deny"></span> User operation panel disabled (Requires Master Admin).</li>
                </>
              )}
              {user.role === 'Viewer' && (
                <>
                  <li><span className="dot allow"></span> Read access across all project directories.</li>
                  <li><span className="dot deny"></span> Project generation is disabled.</li>
                  <li><span className="dot deny"></span> Project editing is locked.</li>
                  <li><span className="dot deny"></span> Project deletion is locked.</li>
                  <li><span className="dot deny"></span> User management operations are completely hidden.</li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Matrix Visualization */}
        <PermissionMatrix userRole={user.role} />
      </div>

      <style>{`
        .overview-container {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .system-status-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(16, 185, 129, 0.05);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: #34d399;
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.85rem;
        }

        .status-pulse-icon {
          animation: pulse 2s infinite ease-in-out;
        }

        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.9); }
          50% { opacity: 1; transform: scale(1.1); }
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        @media (max-width: 850px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }

        .stat-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          border: 1px solid rgba(255, 255, 255, 0.02);
          transition: all var(--transition-normal);
        }

        .stat-card.interactive {
          cursor: pointer;
        }

        .stat-card.interactive:hover {
          transform: translateY(-4px);
        }

        .card-primary:hover { border-color: rgba(99, 102, 241, 0.3); box-shadow: 0 10px 25px rgba(99, 102, 241, 0.1); }
        .card-secondary:hover { border-color: rgba(168, 85, 247, 0.3); box-shadow: 0 10px 25px rgba(168, 85, 247, 0.1); }
        .card-success:hover { border-color: rgba(16, 185, 129, 0.3); box-shadow: 0 10px 25px rgba(16, 185, 129, 0.1); }

        .stat-main {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .stat-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-title {
          font-size: 0.9rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .stat-value {
          font-size: 2.2rem;
          font-weight: 800;
          color: white;
          line-height: 1;
        }

        .stat-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-primary .stat-icon-wrapper { background: var(--color-primary-glow); color: #818cf8; }
        .card-secondary .stat-icon-wrapper { background: var(--color-secondary-glow); color: #c084fc; }
        .card-success .stat-icon-wrapper { background: var(--color-success-glow); color: #34d399; }

        .stat-desc {
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .dashboard-layout-grid {
          display: grid;
          grid-template-columns: 2fr 3fr;
          gap: 24px;
        }

        @media (max-width: 950px) {
          .dashboard-layout-grid {
            grid-template-columns: 1fr;
          }
        }

        .profile-security-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .card-header-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-md);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cpu-icon {
          color: var(--color-primary);
          filter: drop-shadow(0 0 4px var(--color-primary));
        }

        .profile-security-card h3 {
          font-size: 1.25rem;
          color: white;
        }

        .profile-security-card .subtitle {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-top: -8px;
        }

        .session-specs {
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          padding: 16px;
          border-radius: var(--radius-md);
        }

        .spec-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.9rem;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.03);
          padding-bottom: 8px;
        }

        .spec-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .spec-label {
          color: var(--text-muted);
        }

        .spec-value {
          color: white;
          font-weight: 500;
        }

        .spec-value.mono {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--color-secondary);
        }

        .role-privilege-bulletin {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .role-privilege-bulletin h4 {
          font-size: 0.95rem;
          color: white;
        }

        .role-privilege-bulletin ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .role-privilege-bulletin li {
          font-size: 0.85rem;
          color: var(--text-muted);
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: var(--radius-full);
          margin-top: 6px;
          flex-shrink: 0;
        }

        .dot.allow { background-color: var(--color-success); box-shadow: 0 0 6px var(--color-success); }
        .dot.deny { background-color: var(--color-danger); box-shadow: 0 0 6px var(--color-danger); }
      `}</style>
    </div>
  );
}
