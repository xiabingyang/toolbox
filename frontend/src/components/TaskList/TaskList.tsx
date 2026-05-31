import React, { useState } from 'react';
import { Todo, FilterState } from '../../types/todo';
import { TaskCard } from './TaskCard';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import './TaskList.css';

interface TaskListProps {
  activeTodos: Todo[];
  completedTodos: Todo[];
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onAdd: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  activeTodos,
  completedTodos,
  filter,
  onFilterChange,
  onToggle,
  onEdit,
  onAdd,
}) => {
  const [showCompleted, setShowCompleted] = useState(false);

  const priorityOptions = [
    { value: 'high', label: '高优先级' },
    { value: 'medium', label: '中优先级' },
    { value: 'low', label: '低优先级' },
  ];

  const statusOptions = [
    { value: 'todo', label: '待办' },
    { value: 'doing', label: '进行中' },
    { value: 'done', label: '已完成' },
  ];

  return (
    <main className="task-list-container">
      <header className="task-list-header">
        <h1 className="task-list-title">待办清单</h1>
        <div className="task-list-actions">
          <Select
            value={filter.status || ''}
            onChange={(v) => onFilterChange({ ...filter, status: v as any || null })}
            options={statusOptions}
            placeholder="全部状态"
          />
          <Select
            value={filter.priority || ''}
            onChange={(v) => onFilterChange({ ...filter, priority: v as any || null })}
            options={priorityOptions}
            placeholder="全部优先级"
          />
          <Input
            value={filter.search}
            onChange={(v) => onFilterChange({ ...filter, search: v })}
            placeholder="搜索任务..."
            type="search"
          />
          <Button variant="primary" onClick={onAdd}>
            + 新任务
          </Button>
        </div>
      </header>

      <div className="task-list-body">
        <div className="task-list-section">
          {activeTodos.length === 0 ? (
            <div className="task-list-empty">
              <span className="empty-icon">📋</span>
              <span className="empty-text">暂无待办任务</span>
              <Button variant="secondary" onClick={onAdd}>
                创建第一个任务
              </Button>
            </div>
          ) : (
            activeTodos.map((todo) => (
              <TaskCard
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onEdit={onEdit}
              />
            ))
          )}
        </div>

        {completedTodos.length > 0 && (
          <div className="task-list-section completed-section">
            <button
              className="completed-toggle"
              onClick={() => setShowCompleted(!showCompleted)}
            >
              <span className={`toggle-icon ${showCompleted ? 'expanded' : ''}`}>
                ›
              </span>
              已完成 ({completedTodos.length})
            </button>

            {showCompleted && (
              <div className="completed-list">
                {completedTodos.map((todo) => (
                  <TaskCard
                    key={todo.id}
                    todo={todo}
                    onToggle={onToggle}
                    onEdit={onEdit}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};
