import React from 'react';
import { APP_COLORS } from '../../utils/constants';

interface ColorPickerProps {
  selected: string;
  onChange: (color: string) => void;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ selected, onChange }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {APP_COLORS.map(color => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
            selected === color ? 'border-white shadow-lg shadow-white/20' : 'border-transparent'
          }`}
          style={{ backgroundColor: color }}
          aria-label={`Select color ${color}`}
        >
          {selected === color && (
            <svg className="w-4 h-4 text-white mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
};

interface ColorDotProps {
  color: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ColorDot: React.FC<ColorDotProps> = ({ color, size = 'sm' }) => {
  const sizeStyles = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`${sizeStyles[size]} rounded-full inline-block`}
      style={{ backgroundColor: color }}
    />
  );
};
