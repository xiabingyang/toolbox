import React, { useState, useEffect } from 'react';
import { WindowMinimise, WindowToggleMaximise, WindowClose, WindowIsMaximised } from '../../../wailsjs/go/main/App';
import { Minus, Square, X, Maximize2 } from 'lucide-react';
import './TitleBar.css';

export const TitleBar: React.FC = () => {
  const [isMaximised, setIsMaximised] = useState(false);

  useEffect(() => {
    const checkMaximised = async () => {
      try {
        const result = await WindowIsMaximised();
        setIsMaximised(result);
      } catch (err) {
        console.error('Failed to check window state:', err);
      }
    };

    checkMaximised();

    const interval = setInterval(checkMaximised, 500);
    return () => clearInterval(interval);
  }, []);

  const handleMinimise = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await WindowMinimise();
    } catch (err) {
      console.error('Failed to minimise:', err);
    }
  };

  const handleMaximise = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await WindowToggleMaximise();
      setIsMaximised(!isMaximised);
    } catch (err) {
      console.error('Failed to toggle maximise:', err);
    }
  };

  const handleClose = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await WindowClose();
    } catch (err) {
      console.error('Failed to close:', err);
    }
  };

  return (
    <div className="title-bar" onMouseDown={(e) => e.preventDefault()}>
      <div className="title-bar-drag">
        <div className="title-bar-logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">TOOLBOX</span>
        </div>
      </div>

      <div className="title-bar-controls">
        <button
          className="title-bar-btn minimise"
          onClick={handleMinimise}
          onMouseDown={(e) => e.stopPropagation()}
          title="最小化"
        >
          <Minus size={14} />
        </button>
        <button
          className="title-bar-btn maximise"
          onClick={handleMaximise}
          onMouseDown={(e) => e.stopPropagation()}
          title={isMaximised ? '还原' : '最大化'}
        >
          {isMaximised ? <Maximize2 size={12} /> : <Square size={12} />}
        </button>
        <button
          className="title-bar-btn close"
          onClick={handleClose}
          onMouseDown={(e) => e.stopPropagation()}
          title="关闭"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};
