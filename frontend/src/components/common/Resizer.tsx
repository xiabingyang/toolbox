import React, { useCallback, useRef, useState } from 'react';
import './Resizer.css';

interface ResizerProps {
  onResize: (width: number) => void;
  minWidth?: number;
  maxWidth?: number;
}

export const Resizer: React.FC<ResizerProps> = ({
  onResize,
  minWidth = 180,
  maxWidth = 400,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startX.current = e.clientX;

    const sidebar = document.querySelector('.sidebar') as HTMLElement;
    if (sidebar) {
      startWidth.current = sidebar.offsetWidth;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const diff = e.clientX - startX.current;
      const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidth.current + diff));
      onResize(newWidth);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [minWidth, maxWidth, onResize]);

  return (
    <div
      className={`resizer ${isDragging ? 'active' : ''}`}
      onMouseDown={handleMouseDown}
    />
  );
};
