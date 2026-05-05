import React from 'react';

const PRIORITY_MAP = {
  'low': { label: 'Low', cls: 'badge-low' },
  'medium': { label: 'Medium', cls: 'badge-medium' },
  'high': { label: 'High', cls: 'badge-high' },
  'urgent': { label: 'Urgent', cls: 'badge-urgent' },
};

export default function PriorityBadge({ priority }) {
  const p = PRIORITY_MAP[priority] || { label: priority, cls: 'badge-low' };
  return <span className={`badge ${p.cls}`}>{p.label}</span>;
}
