import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, FolderKanban, Users, CheckSquare, Trash2, Calendar } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ProjectModal from '../components/ProjectModal';
import { format } from 'date-fns';
import './ProjectsPage.css';

export default function ProjectsPage() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => {
    setLoading(true);
    projectsAPI.getAll()
      .then(r => setProjects(r.data.data))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const deleteProject = async (e, id) => {
    e.preventDefault();
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await projectsAPI.delete(id);
      toast.success('Project deleted');
      load();
    } catch { toast.error('Failed to delete project'); }
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-sub">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Project
          </button>
        )}
      </div>

      {loading ? (
        <div className="page-loading"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <FolderKanban size={40} />
          <h3>No projects yet</h3>
          <p>{isAdmin ? 'Create your first project to get started.' : 'You have not been added to any projects yet.'}</p>
          {isAdmin && <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> New Project</button>}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => (
            <Link to={`/projects/${p._id}`} key={p._id} className="project-card">
              <div className="project-card-top">
                <div className="project-card-color" style={{ background: p.color }} />
                <StatusBadge status={p.status} />
                {isAdmin && (
                  <button
                    className="btn btn-icon btn-ghost project-delete"
                    onClick={e => deleteProject(e, p._id)}
                    title="Delete project"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              <h3 className="project-card-name">{p.name}</h3>
              {p.description && <p className="project-card-desc">{p.description}</p>}
              <div className="project-card-meta">
                <span className="project-meta-item"><Users size={13} />{p.members?.length || 0} members</span>
                <span className="project-meta-item"><CheckSquare size={13} />{p.taskCount || 0} tasks</span>
                {p.deadline && (
                  <span className="project-meta-item"><Calendar size={13} />{format(new Date(p.deadline), 'MMM d')}</span>
                )}
              </div>
              {p.taskCount > 0 && (
                <div className="project-progress-bar">
                  <div
                    className="project-progress-fill"
                    style={{
                      width: `${Math.round((p.completedCount / p.taskCount) * 100)}%`,
                      background: p.color
                    }}
                  />
                </div>
              )}
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <ProjectModal
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(); }}
        />
      )}
    </div>
  );
}
