import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI, projectsAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import { CheckSquare, Clock, AlertTriangle, FolderKanban, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [dash, setDash] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([tasksAPI.getDashboard(), projectsAPI.getAll()])
      .then(([d, p]) => { setDash(d.data.data); setProjects(p.data.data.slice(0, 4)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-loading"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
  );

  const { statusCounts = {}, overdueCount = 0, overdueTasks = [], totalAssigned = 0, recentlyCompleted = [] } = dash || {};
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dashboard page-enter">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-sub">Here's what's happening today.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-blue"><CheckSquare size={18} /></div>
          <div className="stat-info">
            <span className="stat-value">{totalAssigned}</span>
            <span className="stat-label">Assigned to me</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-yellow"><Clock size={18} /></div>
          <div className="stat-info">
            <span className="stat-value">{statusCounts['in-progress'] || 0}</span>
            <span className="stat-label">In Progress</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-red"><AlertTriangle size={18} /></div>
          <div className="stat-info">
            <span className="stat-value">{overdueCount}</span>
            <span className="stat-label">Overdue</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-green"><TrendingUp size={18} /></div>
          <div className="stat-info">
            <span className="stat-value">{statusCounts['done'] || 0}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card dash-progress">
        <div className="dash-progress-header">
          <span className="section-title">Task Status Overview</span>
          <span className="stat-label">{totalAssigned} total</span>
        </div>
        <div className="progress-bars">
          {[
            { key: 'todo', label: 'To Do', color: 'var(--text-3)' },
            { key: 'in-progress', label: 'In Progress', color: 'var(--blue)' },
            { key: 'in-review', label: 'In Review', color: 'var(--purple)' },
            { key: 'done', label: 'Done', color: 'var(--green)' },
          ].map(({ key, label, color }) => {
            const count = statusCounts[key] || 0;
            const pct = totalAssigned ? Math.round((count / totalAssigned) * 100) : 0;
            return (
              <div key={key} className="progress-row">
                <span className="progress-label">{label}</span>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="progress-count">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="dash-grid">
        {/* Overdue tasks */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Overdue Tasks</span>
            <Link to="/tasks?overdue=true" className="section-link">View all</Link>
          </div>
          {overdueTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <CheckSquare size={28} />
              <p>No overdue tasks 🎉</p>
            </div>
          ) : (
            <div className="task-list">
              {overdueTasks.map(t => (
                <Link to={`/tasks/${t._id}`} key={t._id} className="task-row">
                  <div className="task-row-info">
                    <span className="task-row-title">{t.title}</span>
                    <span className="task-row-project" style={{ color: t.project?.color }}>{t.project?.name}</span>
                  </div>
                  <span className="overdue-date">{t.dueDate && format(new Date(t.dueDate), 'MMM d')}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent projects */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Recent Projects</span>
            <Link to="/projects" className="section-link">View all</Link>
          </div>
          {projects.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <FolderKanban size={28} />
              <p>No projects yet</p>
            </div>
          ) : (
            <div className="project-list">
              {projects.map(p => (
                <Link to={`/projects/${p._id}`} key={p._id} className="project-row">
                  <div className="project-dot" style={{ background: p.color }} />
                  <div className="project-row-info">
                    <span className="project-row-name">{p.name}</span>
                    <span className="project-row-meta">{p.taskCount || 0} tasks · {p.members?.length || 0} members</span>
                  </div>
                  <StatusBadge status={p.status} />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recently completed */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Recently Completed</span>
          </div>
          {recentlyCompleted.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 0' }}>
              <CheckSquare size={28} />
              <p>Nothing completed recently</p>
            </div>
          ) : (
            <div className="task-list">
              {recentlyCompleted.map(t => (
                <Link to={`/tasks/${t._id}`} key={t._id} className="task-row">
                  <span className="task-row-title">{t.title}</span>
                  <span className="completed-date">{t.completedAt && format(new Date(t.completedAt), 'MMM d')}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
