import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, SlidersHorizontal, Lock, FolderKanban, HelpCircle } from 'lucide-react';
import { api } from '../services/api';
import ProjectModal from './ProjectModal';

export default function ProjectList({ userRole, showToast }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // RBAC Permission check helpers
  const canCreate = userRole === 'Admin' || userRole === 'Editor';
  const canUpdate = userRole === 'Admin' || userRole === 'Editor';
  const canDelete = userRole === 'Admin';

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await api.resources.getAll();
      setProjects(data);
    } catch (err) {
      console.error(err);
      showToast(err.error || 'Fetch Error', err.message || 'Could not load projects.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleOpenCreateModal = () => {
    if (!canCreate) {
      showToast('Access Denied', `Role "${userRole}" lacks create_resource permission.`, 'error');
      return;
    }
    setSelectedProject(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (proj) => {
    // We allow Viewers to click "View" (opens modal in read-only mode)
    setSelectedProject(proj);
    setModalOpen(true);
  };

  const handleSaveProject = async (formData) => {
    try {
      if (selectedProject) {
        // Edit mode
        await api.resources.update(selectedProject.id, formData);
        showToast('Resource Updated', 'The project entry has been revised.', 'success');
      } else {
        // Create mode
        await api.resources.create(formData);
        showToast('Resource Created', 'New project has been injected into the DB.', 'success');
      }
      setModalOpen(false);
      fetchProjects();
    } catch (err) {
      console.error(err);
      showToast(err.error || 'Action Rejected', err.message || 'Server rejected write attempt.', 'error');
    }
  };

  const handleDeleteProject = async (id) => {
    if (!canDelete) {
      showToast('Access Denied', `Role "${userRole}" lacks delete_resource permission.`, 'error');
      return;
    }

    if (window.confirm('Are you absolutely sure you want to purge this record from the database?')) {
      try {
        await api.resources.delete(id);
        showToast('Resource Purged', 'Project successfully deleted.', 'success');
        fetchProjects();
      } catch (err) {
        console.error(err);
        showToast(err.error || 'Server Rejected Delete', err.message || 'Permission denied.', 'error');
      }
    }
  };

  // Filter logic
  const filteredProjects = projects.filter((proj) => {
    const matchesSearch = 
      proj.title.toLowerCase().includes(search.toLowerCase()) || 
      proj.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === '' || proj.category === categoryFilter;
    const matchesStatus = statusFilter === '' || proj.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusClass = (status) => {
    switch (status) {
      case 'Active': return 'status-active';
      case 'In Review': return 'status-review';
      case 'Approved': return 'status-approved';
      case 'Draft': return 'status-draft';
      default: return 'status-archived';
    }
  };

  return (
    <div className="projects-view fade-in">
      <div className="page-header">
        <div>
          <h1>Projects Control Center</h1>
          <p>Read, compose, modify, or erase secured corporate projects in our operational database.</p>
        </div>
        <button 
          className="glow-btn" 
          onClick={handleOpenCreateModal}
          disabled={!canCreate}
          title={!canCreate ? `Role ${userRole} is unauthorized to create projects.` : 'Inaugurate New Project Record'}
        >
          {canCreate ? <Plus size={18} /> : <Lock size={16} />} 
          <span>Inaugurate Project</span>
        </button>
      </div>

      {/* Filter panel */}
      <div className="filters-panel glass-panel">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-control filter-search"
            placeholder="Search code name, records or descriptions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="select-filters">
          <div className="filter-group">
            <SlidersHorizontal size={14} className="filter-meta-icon" />
            <select
              className="form-control filter-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              <option value="Research & Dev">Research & Dev</option>
              <option value="Marketing">Marketing</option>
              <option value="Finance">Finance</option>
              <option value="Human Resources">Human Resources</option>
              <option value="General">General</option>
            </select>
          </div>

          <div className="filter-group">
            <SlidersHorizontal size={14} className="filter-meta-icon" />
            <select
              className="form-control filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main projects grid/table */}
      {loading ? (
        <div className="loading-state glass-panel">
          <div className="spinner"></div>
          <p>Querying secured database records...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="empty-state glass-panel">
          <FolderKanban size={48} className="empty-icon" />
          <h3>No Operational Dossiers Found</h3>
          <p>Try clearing your search query or department filters to retrieve items.</p>
        </div>
      ) : (
        <div className="table-responsive glass-panel">
          <table className="projects-table">
            <thead>
              <tr>
                <th>Dossier / Project ID</th>
                <th>Classification Info</th>
                <th>Status</th>
                <th>Reporter / Owner</th>
                <th className="actions-header">RBAC Control Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map((proj) => (
                <tr key={proj.id} className="project-row">
                  <td className="id-title-cell">
                    <span className="proj-id">{proj.id}</span>
                    <strong>{proj.title}</strong>
                    <span className="category-meta">{proj.category}</span>
                  </td>
                  <td className="desc-cell">
                    <p>{proj.description}</p>
                  </td>
                  <td>
                    <span className={`status-pill ${getStatusClass(proj.status)}`}>
                      {proj.status}
                    </span>
                  </td>
                  <td className="owner-cell">
                    <span>{proj.owner}</span>
                    <span className="owner-date">
                      {new Date(proj.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="actions-cell">
                    {/* View/Edit button */}
                    <button 
                      className={`action-btn view-btn ${!canUpdate ? 'view-only' : ''}`}
                      onClick={() => handleOpenEditModal(proj)}
                      title={canUpdate ? 'Revise Record Details' : 'View Record Details (Read-Only)'}
                    >
                      {canUpdate ? <Edit2 size={16} /> : <Eye size={16} />}
                    </button>

                    {/* Delete button (guarded by admin role) */}
                    <button 
                      className={`action-btn delete-btn ${!canDelete ? 'locked' : ''}`}
                      onClick={() => handleDeleteProject(proj.id)}
                      disabled={!canDelete}
                      title={canDelete ? 'Erase Record Permanent' : 'Delete Action Restricted (Admin Only)'}
                    >
                      {canDelete ? <Trash2 size={16} /> : <Lock size={14} className="locked-action" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <ProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProject}
        project={selectedProject}
        userRole={userRole}
      />

      <style>{`
        .projects-view {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .filters-panel {
          padding: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .search-box-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          flex-grow: 1;
          max-width: 500px;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          color: var(--text-muted);
        }

        .filter-search {
          padding-left: 48px;
          width: 100%;
        }

        .select-filters {
          display: flex;
          gap: 12px;
          flex-shrink: 0;
        }

        .filter-group {
          position: relative;
          display: flex;
          align-items: center;
        }

        .filter-meta-icon {
          position: absolute;
          left: 14px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .filter-select {
          padding-left: 36px;
          min-width: 160px;
        }

        .loading-state, 
        .empty-state {
          padding: 60px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.05);
          border-top-color: var(--color-primary);
          border-radius: var(--radius-full);
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-icon {
          color: var(--text-muted);
          opacity: 0.5;
        }

        .empty-state h3 {
          font-size: 1.3rem;
          color: white;
        }

        .empty-state p {
          color: var(--text-muted);
          max-width: 400px;
        }

        .table-responsive {
          overflow-x: auto;
        }

        .projects-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .projects-table th, 
        .projects-table td {
          padding: 18px 24px;
          border-bottom: 1px solid var(--border-color);
        }

        .projects-table th {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .project-row {
          transition: background-color var(--transition-fast);
        }

        .project-row:hover {
          background-color: rgba(255,255,255,0.015);
        }

        .id-title-cell {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 220px;
        }

        .proj-id {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--color-primary);
          font-weight: 500;
        }

        .id-title-cell strong {
          color: white;
          font-size: 1rem;
        }

        .category-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .desc-cell {
          max-width: 320px;
          min-width: 240px;
        }

        .desc-cell p {
          font-size: 0.9rem;
          color: var(--text-muted);
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
        }

        .status-active { background: rgba(16, 185, 129, 0.1); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.2); }
        .status-review { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.2); }
        .status-approved { background: rgba(6, 182, 212, 0.1); color: #22d3ee; border: 1px solid rgba(6, 182, 212, 0.2); }
        .status-draft { background: rgba(255, 255, 255, 0.05); color: var(--text-muted); border: 1px solid var(--border-color); }
        .status-archived { background: rgba(239, 68, 68, 0.1); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.2); }

        .owner-cell {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .owner-cell span {
          color: white;
          font-size: 0.9rem;
        }

        .owner-date {
          font-size: 0.75rem;
          color: var(--text-muted) !important;
        }

        .actions-header {
          text-align: right;
        }

        .actions-cell {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          align-items: center;
        }

        .action-btn {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          color: var(--text-muted);
          transition: all var(--transition-fast);
        }

        .action-btn:hover:not(.locked):not(.view-only) {
          background: rgba(99, 102, 241, 0.15);
          border-color: var(--color-primary);
          color: white;
        }

        .view-btn.view-only:hover {
          background: rgba(6, 182, 212, 0.15);
          border-color: var(--color-info);
          color: white;
        }

        .delete-btn:hover:not(.locked) {
          background: rgba(239, 68, 68, 0.15) !important;
          border-color: #ef4444 !important;
          color: #f87171 !important;
        }

        .delete-btn.locked {
          opacity: 0.25;
          cursor: not-allowed;
        }

        .locked-action {
          color: var(--color-danger);
        }
      `}</style>
    </div>
  );
}
