import React from 'react';

const STATUS_MAP = {
  'todo': { label: 'To Do', cls: 'badge-todo' },
  'in-progress': { label: 'In Progress', cls: 'badge-inprogress' },
  'in-review': { label: 'In Review', cls: 'badge-inreview' },
  'done': { label: 'Done', cls: 'badge-done' },
  'active': { label: 'Active', cls: 'badge-inprogress' },
  'on-hold': { label: 'On Hold', cls: 'badge-todo' },
  'completed': { label: 'Completed', cls: 'badge-done' },
  'archived': { label: 'Archived', cls: 'badge-todo' },
};

export default function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || { label: status, cls: 'badge-todo' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}
