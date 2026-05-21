import React from 'react';
import { Shield, Check, X, Info } from 'lucide-react';

export default function PermissionMatrix({ userRole }) {
  const roles = ['Admin', 'Editor', 'Viewer'];
  const permissions = [
    { key: 'read_resource', label: 'Read Project Database', desc: 'Allows viewing resource files, projects details, and categories.' },
    { key: 'create_resource', label: 'Create New Project', desc: 'Allows posting new elements into the shared projects repository.' },
    { key: 'update_resource', label: 'Modify Project Details', desc: 'Allows updating project titles, description, or status logs.' },
    { key: 'delete_resource', label: 'Delete Project Entry', desc: 'Allows purging records permanently from the database.' },
    { key: 'manage_users', label: 'User Operations (RBAC)', desc: 'Allows listing profiles, changing roles, and deleting users.' }
  ];

  // Mapping role permissions
  const checkHasPermission = (role, permissionKey) => {
    if (role === 'Admin') return true;
    if (role === 'Editor') {
      return ['read_resource', 'create_resource', 'update_resource'].includes(permissionKey);
    }
    if (role === 'Viewer') {
      return ['read_resource'].includes(permissionKey);
    }
    return false;
  };

  return (
    <div className="permission-matrix glass-panel fade-in" style={{ animationDelay: '0.1s' }}>
      <div className="matrix-header">
        <div className="title-area">
          <Shield size={20} className="matrix-icon" />
          <h3>System Permission Matrix (RBAC Model)</h3>
        </div>
        <div className="matrix-badge">
          Active Role: <strong className={`role-text ${userRole.toLowerCase()}`}>{userRole}</strong>
        </div>
      </div>

      <p className="matrix-desc">
        Access control is enforced both client-side (hiding elements) and server-side (middleware validation) based on this secure authorization map.
      </p>

      <div className="matrix-table-wrapper">
        <table className="matrix-table">
          <thead>
            <tr>
              <th>System Privilege</th>
              {roles.map(r => (
                <th key={r} className={r === userRole ? 'active-column' : ''}>
                  <span className={`badge badge-${r.toLowerCase()}`}>{r}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissions.map((perm) => (
              <tr key={perm.key}>
                <td className="privilege-desc-cell">
                  <strong>{perm.label}</strong>
                  <span>{perm.desc}</span>
                </td>
                {roles.map((r) => {
                  const allowed = checkHasPermission(r, perm.key);
                  const isUserActive = r === userRole;
                  return (
                    <td key={r} className={`status-cell ${isUserActive ? 'active-column' : ''}`}>
                      <div className={`status-indicator ${allowed ? 'allow' : 'deny'}`}>
                        {allowed ? <Check size={16} /> : <X size={16} />}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="matrix-footer">
        <Info size={16} />
        <span>
          {userRole === 'Admin' && 'You have super-user status. All endpoints and user actions are fully unlocked.'}
          {userRole === 'Editor' && 'You can construct and modify files. Deletions and User adjustments require Admin.'}
          {userRole === 'Viewer' && 'You are restricted to Read Only. Attempts to Write/Update/Delete will be rejected with 403 Forbidden.'}
        </span>
      </div>

      <style>{`
        .permission-matrix {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .matrix-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .title-area {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .matrix-icon {
          color: var(--color-secondary);
        }

        .matrix-badge {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-color);
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
        }

        .role-text.admin { color: #c084fc; }
        .role-text.editor { color: #818cf8; }
        .role-text.viewer { color: var(--text-muted); }

        .matrix-desc {
          color: var(--text-muted);
          font-size: 0.9rem;
          line-height: 1.4;
        }

        .matrix-table-wrapper {
          overflow-x: auto;
          margin-top: 8px;
        }

        .matrix-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .matrix-table th, 
        .matrix-table td {
          padding: 14px 16px;
          border-bottom: 1px solid var(--border-color);
        }

        .matrix-table th {
          font-size: 0.9rem;
          font-weight: 600;
          color: white;
        }

        .privilege-desc-cell {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .privilege-desc-cell strong {
          color: white;
          font-size: 0.95rem;
        }

        .privilege-desc-cell span {
          color: var(--text-muted);
          font-size: 0.8rem;
        }

        .status-cell {
          text-align: center;
        }

        .status-indicator {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-full);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .status-indicator.allow {
          background: var(--color-success-glow);
          color: var(--color-success);
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .status-indicator.deny {
          background: var(--color-danger-glow);
          color: var(--color-danger);
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .active-column {
          background: rgba(99, 102, 241, 0.03);
          border-left: 1px dashed rgba(255, 255, 255, 0.05);
          border-right: 1px dashed rgba(255, 255, 255, 0.05);
        }

        .matrix-footer {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-md);
          border-left: 3px solid var(--color-info);
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .matrix-footer span {
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
}
