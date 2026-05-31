import React from 'react';
import { Tool } from '../../types/todo';
import { Home, ClipboardList, Braces, Globe, FolderCog, Clock, Settings } from 'lucide-react';
import './ToolBar.css';

interface ToolBarProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
}

const tools = [
  { id: Tool.Home, icon: Home, label: '首页' },
  { id: Tool.Todo, icon: ClipboardList, label: '待办工具' },
  { id: Tool.Json, icon: Braces, label: 'JSON 工具' },
  { id: Tool.ApiTest, icon: Globe, label: 'API 测试' },
  { id: Tool.EnvManager, icon: FolderCog, label: '环境变量' },
  { id: Tool.Timestamp, icon: Clock, label: '时间戳' },
  { id: Tool.Settings, icon: Settings, label: '设置' },
];

export const ToolBar: React.FC<ToolBarProps> = ({ activeTool, onToolChange }) => {
  return (
    <div className="tool-bar">
      {tools.map((tool) => {
        const Icon = tool.icon;
        return (
          <button
            key={tool.id}
            className={`tool-bar-btn ${activeTool === tool.id ? 'active' : ''}`}
            onClick={() => onToolChange(tool.id)}
            title={tool.label}
          >
            <Icon size={20} />
          </button>
        );
      })}
    </div>
  );
};
