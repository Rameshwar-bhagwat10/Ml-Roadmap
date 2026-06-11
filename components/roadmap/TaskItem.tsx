import React from 'react';

interface TaskItemProps {
  id: string;
  title: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

export function TaskItem({ id, title, checked, onChange, disabled = false }: TaskItemProps) {
  return (
    <div className={`flex items-start gap-3 rounded-lg p-3.5 transition-all duration-200 ${
      checked ? 'opacity-60' : ''
    }`} style={{ background: checked ? 'var(--bg-inset)' : 'var(--bg-surface)', border: `1px solid ${checked ? 'var(--border-subtle)' : 'var(--border-color)'}` }}>
      <div className="flex items-center h-5 mt-0.5">
        <input
          id={`task-${id}`}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className={`h-4 w-4 rounded transition-colors ${
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
          }`}
          style={{ accentColor: 'var(--primary)' }}
        />
      </div>
      <label
        htmlFor={disabled ? undefined : `task-${id}`}
        className={`text-sm font-medium select-none leading-relaxed transition-all duration-200 ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        } ${
          checked ? 'line-through' : ''
        }`}
        style={{ color: checked ? 'var(--text-muted)' : 'var(--text-secondary)' }}
      >
        {title}
      </label>
    </div>
  );
}
