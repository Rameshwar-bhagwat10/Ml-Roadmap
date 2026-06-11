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
    <div className={`flex items-start gap-3 bg-slate-950/60 hover:bg-slate-950 border border-slate-800/40 hover:border-slate-800 rounded-lg p-3.5 transition-all duration-200 ${
      checked ? 'opacity-50 border-slate-800/20' : ''
    }`}>
      <div className="flex items-center h-5 mt-0.5">
        <input
          id={`task-${id}`}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className={`h-4.5 w-4.5 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500/35 focus:ring-offset-0 transition-colors ${
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
          }`}
        />
      </div>
      <label
        htmlFor={disabled ? undefined : `task-${id}`}
        className={`text-sm font-medium select-none leading-relaxed transition-all duration-200 ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        } ${
          checked ? 'text-slate-500 line-through' : 'text-slate-300 hover:text-slate-200'
        }`}
      >
        {title}
      </label>
    </div>
  );
}

