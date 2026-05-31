import React from 'react';
import { Tool } from '../../types/todo';
import { ClipboardList, Braces, Globe, FolderCog, Clock, Wrench } from 'lucide-react';
import './HomePage.css';

interface ToolInfo {
  id: Tool;
  name: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  color: string;
}

const tools: ToolInfo[] = [
  {
    id: Tool.Todo,
    name: '待办工具',
    description: '任务管理工具集，包含看板、统计、周报生成功能',
    features: ['看板管理', '数据统计', '周报生成'],
    icon: <ClipboardList size={32} />,
    color: 'var(--neon-cyan)',
  },
  {
    id: Tool.Json,
    name: 'JSON 工具',
    description: 'JSON 格式化、压缩、转换',
    features: ['格式化', '压缩', '互换'],
    icon: <Braces size={32} />,
    color: 'var(--neon-green)',
  },
  {
    id: Tool.ApiTest,
    name: 'API 测试',
    description: '快捷 HTTP 请求测试，类似 Apifox',
    features: ['GET/POST/PUT/DELETE', '自定义请求头', '响应格式化'],
    icon: <Globe size={32} />,
    color: 'var(--neon-magenta)',
  },
  {
    id: Tool.EnvManager,
    name: '环境变量',
    description: '管理不同项目的环境变量，支持导出 .env 文件',
    features: ['分组管理', '导出 .env', '本地存储'],
    icon: <FolderCog size={32} />,
    color: 'var(--neon-yellow)',
  },
  {
    id: Tool.Timestamp,
    name: '时间戳',
    description: '时间戳与日期互转',
    features: ['当前时间戳', '时间戳转日期', '日期转时间戳'],
    icon: <Clock size={32} />,
    color: 'var(--neon-purple)',
  },
];

interface HomePageProps {
  onNavigate: (tool: Tool) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="home-container">
      <div className="home-header">
        <div className="home-logo">
          <Wrench size={28} />
          <div className="home-logo-text">
            <h1 className="home-title">TOOLBOX</h1>
            <p className="home-subtitle">开发工具集</p>
          </div>
        </div>
      </div>

      <div className="home-body">
        <div className="tools-section">
          <h2 className="section-title">可用工具</h2>
          <div className="tools-grid">
            {tools.map((tool) => (
              <button
                key={tool.id}
                className="tool-card"
                onClick={() => onNavigate(tool.id)}
                style={{ '--tool-color': tool.color } as React.CSSProperties}
              >
                <div className="tool-icon">{tool.icon}</div>
                <div className="tool-info">
                  <span className="tool-name">{tool.name}</span>
                  <span className="tool-desc">{tool.description}</span>
                  <div className="tool-features">
                    {tool.features.map((f) => (
                      <span key={f} className="feature-tag">{f}</span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="home-footer">
          <span className="footer-text">更多工具开发中...</span>
        </div>
      </div>
    </div>
  );
};
