import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { tasksAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Filter, CheckSquare } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TaskModal from '../components/TaskModal';
import { format } from 'date-fns';
import './TasksPage.css';

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '', assignee: '', overdue: '' });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const load = useCallback((page = 1) => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    if (filters.assignee) params.assignee = filters.assignee;
    if (filters.overdue) params.overdue = 'true';
    tasksAPI.getAll(params)
      .then(r => {
        setTasks(r.data.data);
        setPagination(r.data.pagination);
      })
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { load(1); }, [load]);

  const handleFilter = e => setFilters(f => ({ ...f, [e.target.name]: e.target.value }));
  const clearFilters = () => setFilters({ status: '', priority: '', assignee: '', overdue: '' });

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-sub">{pagination.total} task{pagination.total !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <Filter size={15} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
        <select name="status" value={filters.status} onChange={handleFilter} className="filter-select">
          <option value="">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="in-review">In Review</option>
          <option value="done">Done</option>
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilter} className="filter-select">
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <select name="assignee" value={filters.assignee} onChange={handleFilter} className="filter-select">
          <option value="">All Assignees</option>
          <option value="me">Assigned to Me</option>
        </select>
        <label className="filter-checkbox">
          <input
            type="checkbox"
            name="overdue"
            checked={!!filters.overdue}
            onChange={e => setFilters(f => ({ ...f, overdue: e.target.checked ? 'true' : '' }))}
          />
          <span>Overdue only</span>
        </label>
        {activeFilterCount > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear ({activeFilterCount})</button>
        )}
      </div>

      {loading ? (
        <div className="page-loading"><div className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <CheckSquare size={40} />
          <h3>No tasks found</h3>
          <p>{activeFilterCount > 0 ? 'Try adjusting your filters.' : isAdmin ? 'Create your first task to get started.' : 'No tasks assigned to you yet.'}</p>
        </div>
      ) : (
        <div className="card task-table-wrap">
          <table className="task-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(t => (
                <tr key={t._id} className="task-table-row">
                  <td>
                    <Link to={`/tasks/${t._id}`} className="task-title-link">
                      {t.title}
                      {t.isOverdue && <span className="overdue-pill">Overdue</span>}
                    </Link>
                  </td>
                  <td>
                    {t.project && (
                      <Link to={`/projects/${t.project._id}`} className="project-link" style={{ color: t.project.color }}>
                        {t.project.name}
                      </Link>
                    )}
                  </td>
                  <td><StatusBadge status={t.status} /></td>
                  <td><PriorityBadge priority={t.priority} /></td>
                  <td>{t.assignee?.name || <span style={{ color: 'var(--text-3)' }}>—</span>}</td>
                  <td className={t.isOverdue ? 'overdue-cell' : ''}>
                    {t.dueDate ? format(new Date(t.dueDate), 'MMM d, yyyy') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-ghost btn-sm"
            disabled={pagination.page <= 1}
            onClick={() => load(pagination.page - 1)}
          >← Prev</button>
          <span className="pagination-info">Page {pagination.page} of {pagination.totalPages}</span>
          <button
            className="btn btn-ghost btn-sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => load(pagination.page + 1)}
          >Next →</button>
        </div>
      )}

      {showModal && (
        <TaskModal
          onClose={() => setShowModal(false)}
          onSaved={() => { setShowModal(false); load(1); }}
        />
      )}
    </div>
  );
}
