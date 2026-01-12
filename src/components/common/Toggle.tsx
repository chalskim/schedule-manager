import React from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
}) => {
  return (
    <label className={`flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
      <div className="relative w-11 h-6">
        <input
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
          disabled={disabled}
          className="sr-only"
        />
        <div className={`absolute inset-0 rounded-full transition-colors duration-300 ${
          checked ? 'bg-blue-600' : 'bg-slate-900'
        }`} />
        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-300 ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`} />
      </div>
      {label && <span className="text-sm text-slate-400">{label}</span>}
    </label>
  );
};
