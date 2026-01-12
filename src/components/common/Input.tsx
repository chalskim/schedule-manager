import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-slate-400 flex items-center justify-between">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className={`relative flex items-center bg-slate-800 border rounded-lg overflow-hidden transition-colors ${
        error ? 'border-red-500' : 'border-slate-700 focus-within:border-blue-500'
      }`}>
        {icon && <span className="absolute left-4 text-slate-500">{icon}</span>}
        <input
          className={`w-full bg-transparent text-slate-100 placeholder-slate-500 outline-none ${
            icon ? 'pl-10' : 'px-4'
          } py-3 text-sm ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-slate-400 flex items-center justify-between">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        className={`w-full bg-slate-800 border rounded-lg px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none resize-y min-h-20 transition-colors ${
          error ? 'border-red-500' : 'border-slate-700 focus:border-blue-500'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-slate-400 flex items-center justify-between">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className={`relative bg-slate-800 border rounded-lg overflow-hidden transition-colors ${
        error ? 'border-red-500' : 'border-slate-700 focus-within:border-blue-500'
      }`}>
        <select
          className={`w-full bg-transparent text-slate-100 outline-none px-4 py-3 text-sm appearance-none cursor-pointer ${className}`}
          {...props}
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 12 12">
            <path d="M6 8L1 3h10z" />
          </svg>
        </span>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};
