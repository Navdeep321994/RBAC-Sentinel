import React, { useState, useEffect } from 'react';
import { X, Save, Eye } from 'lucide-react';

export default function ProjectModal({ isOpen, onClose, onSave, project, userRole }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Draft');
  const [category, setCategory] = useState('General');

  useEffect(() => {
    if (project) {
      setTitle(project.title || '');
      setDescription(project.description || '');
      setStatus(project.status || 'Draft');
      setCategory(project.category || 'General');
    } else {
      // Clear for Create mode
      setTitle('');
      setDescription('');
      setStatus('Draft');
      setCategory('General');
    }
  }, [project, isOpen]);

  if (!isOpen) return null;

  const isEdit = !!project;
  
  // Checking permissions in the UI
  // Note: Server-side middleware checks this as well!
  const hasWritePermission = userRole === 'Admin' || userRole === 'Editor';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hasWritePermission) return;
    onSave({
      title,
      description,
      status,
      category
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container glass-panel fade-in">
        <div className="modal-header">
          <h3>{isEdit ? 'Modify Project Parameters' : 'Register New Project Record'}</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="proj-title">Project Code Name / Title</label>
            <input
              type="text"
              id="proj-title"
              className="form-control"
              placeholder="e.g. Project Orion Drive"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={!hasWritePermission}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="proj-cat">Operational Department / Category</label>
            <select
              id="proj-cat"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={!hasWritePermission}
            >
              <option value="Research & Dev">Research & Dev</option>
              <option value="Marketing">Marketing</option>
              <option value="Finance">Finance</option>
              <option value="Human Resources">Human Resources</option>
              <option value="General">General</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="proj-status">Classification / Lifecycle Status</label>
            <select
              id="proj-status"
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={!hasWritePermission}
            >
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Archived">Archived</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="proj-desc">Project Dossier / Detailed Description</label>
            <textarea
              id="proj-desc"
              className="form-control"
              placeholder="Provide sensitive core operations detail..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!hasWritePermission}
              required
            />
          </div>

          {!hasWritePermission && (
            <div className="modal-permission-warning">
              <Eye size={16} />
              <span>Read-Only Mode: Your user role "{userRole}" does not have edit clearance.</span>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="outline-btn" onClick={onClose}>
              Cancel
            </button>
            {hasWritePermission && (
              <button type="submit" className="glow-btn">
                <Save size={16} /> Commit Entry
              </button>
            )}
          </div>
        </form>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
        }

        .modal-container {
          width: 100%;
          max-width: 600px;
          padding: 24px;
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
          margin-bottom: 20px;
        }

        .modal-header h3 {
          font-size: 1.25rem;
          color: white;
        }

        .close-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          transition: color var(--transition-fast);
        }

        .close-btn:hover {
          color: white;
        }

        .modal-form textarea.form-control {
          resize: vertical;
        }

        .modal-permission-warning {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(245, 158, 11, 0.05);
          border: 1px solid rgba(245, 158, 11, 0.2);
          color: #fbbf24;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          margin-bottom: 20px;
          font-size: 0.85rem;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1px solid var(--border-color);
          padding-top: 20px;
          margin-top: 24px;
        }
      `}</style>
    </div>
  );
}
