import React from 'react';

interface TagProps {
  children: React.ReactNode;
  selected?: boolean;
  onClick?: () => void;
  removable?: boolean;
  onRemove?: () => void;
  color?: string;
}

export const Tag: React.FC<TagProps> = ({
  children,
  selected = false,
  onClick,
  removable = false,
  onRemove,
  color,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
        selected
          ? 'bg-blue-500/20 border border-blue-500 text-blue-400'
          : 'bg-slate-800 border border-slate-700 text-slate-400 hover:border-blue-500 hover:bg-blue-500/5'
      }`}
      onClick={onClick}
      style={color && !selected ? { borderColor: color, color } : undefined}
    >
      {color && !selected && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />}
      {children}
      {removable && (
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="hover:text-red-400 transition-colors"
        >
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}
    </span>
  );
};

interface TagContainerProps {
  children: React.ReactNode;
}

export const TagContainer: React.FC<TagContainerProps> = ({ children }) => {
  return <div className="flex flex-wrap gap-2">{children}</div>;
};
