import React, { useState } from 'react';
import { Todo } from '../../types/todo';
import { GenerateReport } from '../../../wailsjs/go/main/App';
import { Button } from '../common/Button';
import { Loader2, Copy, Check, FileText } from 'lucide-react';
import './Report.css';

interface ReportProps {
  todos: Todo[];
}

export const Report: React.FC<ReportProps> = ({ todos }) => {
  const [report, setReport] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    setReport('');

    try {
      const result = await GenerateReport();
      setReport(result);
    } catch (err: any) {
      setError(err.message || '生成失败，请检查 LLM 配置');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const thisWeekTodos = todos.filter((t) => {
    const now = new Date();
    const weekday = now.getDay();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (weekday === 0 ? 6 : weekday - 1));
    weekStart.setHours(0, 0, 0, 0);

    const updatedAt = new Date(t.updatedAt);
    return updatedAt >= weekStart;
  });

  const doneCount = thisWeekTodos.filter((t) => t.status === 'done' || t.status === 'online').length;
  const doingCount = thisWeekTodos.filter((t) => t.status === 'doing').length;
  const todoCount = thisWeekTodos.filter((t) => t.status === 'created').length;

  return (
    <div className="report-container">
      <div className="report-header">
        <h1 className="report-title">周报生成</h1>
        <p className="report-desc">基于本周任务数据，使用 LLM 生成周报</p>
      </div>

      <div className="report-body">
        <div className="report-stats">
          <div className="stat-card">
            <div className="stat-value stat-done">{doneCount}</div>
            <div className="stat-label">已完成</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-doing">{doingCount}</div>
            <div className="stat-label">进行中</div>
          </div>
          <div className="stat-card">
            <div className="stat-value stat-todo">{todoCount}</div>
            <div className="stat-label">待办</div>
          </div>
        </div>

        <div className="report-actions">
          <Button
            variant="primary"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? (
              <>
                <Loader2 size={14} className="spinning" />
                生成中...
              </>
            ) : (
              <>
                <FileText size={14} />
                生成本周周报
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="report-error">
            {error}
          </div>
        )}

        {report && (
          <div className="report-result">
            <div className="report-result-header">
              <span className="report-result-title">生成结果</span>
              <Button variant="ghost" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check size={14} />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    复制
                  </>
                )}
              </Button>
            </div>
            <div className="report-content">
              {report}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
