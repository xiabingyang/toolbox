import React, { useState, useEffect } from 'react';
import { GlobalStats, StatusCount } from '../../types/todo';
import { GetGlobalStats } from '../../../wailsjs/go/main/App';
import { BarChart3, TrendingUp, FolderOpen, Rocket } from 'lucide-react';
import './StatsPage.css';

export const StatsPage: React.FC = () => {
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await GetGlobalStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="stats-container">
        <div className="stats-loading">加载中...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="stats-container">
        <div className="stats-error">加载失败</div>
      </div>
    );
  }

  return (
    <div className="stats-container">
      <div className="stats-header">
        <h1 className="stats-title">
          <BarChart3 size={20} />
          数据统计
        </h1>
      </div>

      <div className="stats-body">
        <div className="stats-overview">
          <StatsCard
            title="本周"
            icon={<TrendingUp size={18} />}
            data={stats.thisWeek}
            color="cyan"
          />
          <StatsCard
            title="本月"
            icon={<TrendingUp size={18} />}
            data={stats.thisMonth}
            color="magenta"
          />
        </div>

        {stats.projects.length > 0 && (
          <div className="stats-projects">
            <h2 className="section-title">
              <FolderOpen size={16} />
              项目统计
            </h2>
            <div className="projects-grid">
              {stats.projects.map((ps) => (
                <ProjectCard key={ps.project} stats={ps} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface StatsCardProps {
  title: string;
  icon: React.ReactNode;
  data: StatusCount;
  color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, icon, data, color }) => {
  const completionRate = data.total > 0
    ? Math.round(((data.done + data.online) / data.total) * 100)
    : 0;

  return (
    <div className={`stats-card stats-card-${color}`}>
      <div className="stats-card-header">
        <span className="stats-card-icon">{icon}</span>
        <span className="stats-card-title">{title}</span>
      </div>

      <div className="stats-card-total">
        <span className="total-number">{data.total}</span>
        <span className="total-label">总任务</span>
      </div>

      <div className="stats-card-detail">
        <div className="detail-item">
          <span className="detail-dot created" />
          <span className="detail-label">已创建</span>
          <span className="detail-value">{data.created}</span>
        </div>
        <div className="detail-item">
          <span className="detail-dot doing" />
          <span className="detail-label">进行中</span>
          <span className="detail-value">{data.doing}</span>
        </div>
        <div className="detail-item">
          <span className="detail-dot done" />
          <span className="detail-label">已完成</span>
          <span className="detail-value">{data.done}</span>
        </div>
        <div className="detail-item">
          <span className="detail-dot online" />
          <span className="detail-label">已上线</span>
          <span className="detail-value">{data.online}</span>
        </div>
      </div>

      <div className="stats-card-progress">
        <div className="progress-header">
          <span className="progress-label">完成率</span>
          <span className="progress-value">{completionRate}%</span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </div>
  );
};

interface ProjectCardProps {
  stats: { project: string; thisWeek: StatusCount; thisMonth: StatusCount };
}

const ProjectCard: React.FC<ProjectCardProps> = ({ stats }) => {
  const weekDone = stats.thisWeek.done + stats.thisWeek.online;
  const monthDone = stats.thisMonth.done + stats.thisMonth.online;

  return (
    <div className="project-card">
      <div className="project-header">
        <FolderOpen size={14} />
        <span className="project-name">{stats.project}</span>
      </div>

      <div className="project-stats">
        <div className="project-stat">
          <span className="stat-period">本周</span>
          <div className="stat-numbers">
            <span className="stat-total">{stats.thisWeek.total}</span>
            <span className="stat-separator">/</span>
            <span className="stat-done">{weekDone}</span>
          </div>
        </div>
        <div className="project-stat">
          <span className="stat-period">本月</span>
          <div className="stat-numbers">
            <span className="stat-total">{stats.thisMonth.total}</span>
            <span className="stat-separator">/</span>
            <span className="stat-done">{monthDone}</span>
          </div>
        </div>
      </div>

      <div className="project-bar">
        <div
          className="project-bar-fill"
          style={{
            width: stats.thisMonth.total > 0
              ? `${Math.round((monthDone / stats.thisMonth.total) * 100)}%`
              : '0%'
          }}
        />
      </div>
    </div>
  );
};
