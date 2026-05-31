import React from 'react';
import './Badge.css';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'high' | 'medium' | 'low' | 'project';
  removable?: boolean;
  onRemove?: () => void;
  onClick?: () => void;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  removable = false,
  onRemove,
  onClick,
}) => {
  return (
    <span className={`badge badge-${variant}`} onClick={onClick}>
      {children}
      {removable && (
        <button className="badge-remove" onClick={onRemove}>
          ×
        </button>
      )}
    </span>
  );
};
