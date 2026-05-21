import React, { useState, useEffect } from 'react';
import { Users, ShieldAlert, Trash2, Key, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function UserManagement({ user, showToast }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.users.getAll();
      setUsers(data);
    } catch (err) {
      console.error(err);
      showToast(err.error || 'Fetch Failed', err.message || 'Could not load users.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.role === 'Admin') {
      fetchUsers();
    }
  }, [user]);

  const handleRoleChange = async (targetUser, newRole) => {
    if (targetUser.id === user.id) {
      showToast('Action Blocked', 'You cannot alter your own Admin role details.', 'warning');
      return;
    }

    try {
      await api.users.updateRole(targetUser.id, newRole);
      showToast('Role Restructured', `User "${targetUser.name}" has been updated to "${newRole}".`, 'success');
      fetchUsers();
    } catch (err) {
      console.error(err);
      showToast(err.error || 'Server Rejected Update', err.message || 'Could not update role.', 'error');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    console.log(targetUser);
    if (targetUser.id === user.id) {
      showToast('Action Blocked', 'Self-purging is strictly restricted.', 'error');
      return;
    }

    if (['u1', 'u2', 'u3'].includes(targetUser.id)) {
      showToast('Action Blocked', 'Seeded system demo accounts cannot be deleted to preserve the sandbox.', 'error');
      return;
    }

    if (window.confirm(`Are you absolutely sure you want to permanently erase user "${targetUser.name}"?`)) {
      try {
        await api.users.delete(targetUser.id);
        showToast('Account Erased', `User account for "${targetUser.name}" has been deleted.`, 'success');
        fetchUsers();
      } catch (err) {
        console.error(err);
        showToast(err.error || 'Purge Rejected', err.message || 'Could not delete user.', 'error');
      }
    }
  };

  // If user is not Admin, show Access Denied layout (defensive guard)
  if (user.role !== 'Admin') {
    return (
      <div className="access-denied glass-panel fade-in">
        <ShieldAlert size={64} className="denied-icon" />
        <h2>403 - RBAC Security Block</h2>
        <p>
          You do not have clearance to view this module. The <strong>manage_users</strong> capability is strictly restricted to users holding the <strong>Admin</strong> role.
        </p>
        <div className="denied-remedy">
          <AlertTriangle size={18} />
          <span>Active Role: "{user.role}". Try logging out and signing in as Sarah Connor (Admin) to access this control deck.</span>
        </div>
        <style>{`
          .access-denied {
            padding: 60px 40px;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
            max-width: 650px;
            margin: 40px auto;
          }
          .denied-icon {
            color: var(--color-danger);
            filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.4));
          }
          .access-denied h2 {
            font-size: 1.8rem;
            color: white;
          }
          .access-denied p {
            color: var(--text-muted);
            line-height: 1.5;
            font-size: 1rem;
          }
          .denied-remedy {
            display: flex;
            align-items: center;
            gap: 10px;
            background: rgba(239, 68, 68, 0.05);
            border: 1px solid rgba(239, 68, 68, 0.2);
            color: #fca5a5;
            padding: 12px 18px;
            border-radius: var(--radius-md);
            font-size: 0.9rem;
            text-align: left;
            line-height: 1.4;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="users-view fade-in">
      <div className="page-header">
        <div>
          <h1>User Identity & RBAC Configuration</h1>
          <p>Supervise active user sessions, update role matrices, or delete access nodes instantly.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state glass-panel">
          <div className="spinner"></div>
          <p>Synchronizing users database...</p>
        </div>
      ) : (
        <div className="table-responsive glass-panel">
          <table className="users-table">
            <thead>
              <tr>
                <th>Active User</th>
                <th>E-Mail Address</th>
                <th>Role Assignment</th>
                <th>Session Log Date</th>
                <th className="actions-header">Action Deck</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === user.id;
                return (
                  <tr key={u.id} className="user-row">
                    <td className="user-profile-cell">
                      <div className={`user-avatar ${u.role.toLowerCase()}`}>
                        {u.name.charAt(0)}
                      </div>
                      <div className="user-meta">
                        <strong>{u.name} {isSelf && <span className="self-tag">(You)</span>}</strong>
                        <span className="user-uid">UID: {u.id}</span>
                      </div>
                    </td>
                    <td className="email-cell">{u.email}</td>
                    <td>
                      {isSelf ? (
                        <span className="badge badge-admin active-admin-badge">
                          <ShieldCheck size={12} style={{ marginRight: '4px' }} /> Admin
                        </span>
                      ) : (
                        <div className="role-selector-wrapper">
                          <select
                            className="form-control role-select-dropdown"
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                          >
                            <option value="Admin">Admin</option>
                            <option value="Editor">Editor</option>
                            <option value="Viewer">Viewer</option>
                          </select>
                        </div>
                      )}
                    </td>
                    <td className="date-cell">
                      {new Date(u.createdAt).toLocaleDateString()}
                      <span className="time-meta">{new Date(u.createdAt).toLocaleTimeString()}</span>
                    </td>
                    <td className="actions-cell">
                      {['u1', 'u2', 'u3'].includes(u.id) ? (
                        <span className="badge badge-viewer" style={{ fontSize: '0.75rem', opacity: 0.7, padding: '4px 10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                          SYSTEM
                        </span>
                      ) : (
                        <button
                          className={`action-btn delete-btn ${isSelf ? 'disabled' : ''}`}
                          onClick={() => handleDeleteUser(u)}
                          disabled={isSelf}
                          title={isSelf ? 'Cannot delete your active Admin account' : 'Erase User Access Node'}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .users-view {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .users-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .users-table th, 
        .users-table td {
          padding: 18px 24px;
          border-bottom: 1px solid var(--border-color);
        }

        .users-table th {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .user-row {
          transition: background-color var(--transition-fast);
        }

        .user-row:hover {
          background-color: rgba(255,255,255,0.015);
        }

        .user-profile-cell {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: white;
          font-size: 1rem;
        }

        .user-avatar.admin {
          background: linear-gradient(135deg, var(--color-secondary), #d946ef);
        }
        .user-avatar.editor {
          background: linear-gradient(135deg, var(--color-primary), #3b82f6);
        }
        .user-avatar.viewer {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
        }

        .user-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .user-meta strong {
          color: white;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .self-tag {
          font-size: 0.75rem;
          color: var(--color-primary);
          background: var(--color-primary-glow);
          padding: 1px 6px;
          border-radius: var(--radius-sm);
          font-weight: 500;
        }

        .user-uid {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .email-cell {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .active-admin-badge {
          font-size: 0.75rem;
          padding: 4px 12px;
        }

        .role-select-dropdown {
          background: rgba(255, 255, 255, 0.03) !important;
          border: 1px solid var(--border-color) !important;
          border-radius: var(--radius-sm) !important;
          padding: 6px 12px !important;
          font-size: 0.85rem !important;
          width: auto !important;
          color: white !important;
          cursor: pointer;
        }

        .role-select-dropdown:focus {
          border-color: var(--color-primary) !important;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }

        .date-cell {
          font-size: 0.9rem;
          color: white;
          display: flex;
          flex-direction: column;
        }

        .time-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .disabled {
          opacity: 0.15;
          cursor: not-allowed !important;
        }
      `}</style>
    </div>
  );
}
