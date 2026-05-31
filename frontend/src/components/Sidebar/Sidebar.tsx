import React from 'react';
import { TodoView } from '../../types/todo';
import { LayoutDashboard, BarChart3, FileText } from 'lucide-react';
import './Sidebar.css';

interface SidebarProps {
  activeView: TodoView;
  onViewChange: (view: TodoView) => void;
  width?: number;
}

const menuItems = [
  { id: TodoView.Kanban, icon: LayoutDashboard, label: '看板' },
  { id: TodoView.Stats, icon: BarChart3, label: '统计' },
  { id: TodoView.Report, icon: FileText, label: '周报' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onViewChange,
  width = 200,
}) => {
  return (
    <aside className="sidebar" style={{ width: `${width}px` }}>
      <div className="sidebar-header">
        <div className="sidebar-title">待办工具</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                onClick={() => onViewChange(item.id)}
              >
                <Icon size={16} />
                <span className="nav-label">{item.label}</span>
              </div>
            );
          })}
        </div>
      </nav>
    </aside>
  );
};
