import React from 'react';
import { Todo } from '../../types/todo';
import { Badge } from '../common/Badge';
import { Circle, CircleDot, CheckCircle2, Rocket, GitBranch, StickyNote, FolderOpen } from 'lucide-react';
import './TaskCard.css';

interface TaskCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ todo, onToggle, onEdit }) => {
  const priorityVariant = todo.priority as 'high' | 'medium' | 'low';
  const priorityLabel = {
    high: '高',
    medium: '中',
    low: '低',
  }[todo.priority];

  const StatusIcon = {
    created: Circle,
    doing: CircleDot,
    done: CheckCircle2,
    online: Rocket,
  }[todo.status];

  const statusClass = {
    created: 'status-todo',
    doing: 'status-doing',
    done: 'status-done',
    online: 'status-online',
  }[todo.status];

  return (
    <div className={`task-card ${todo.status === 'done' ? 'completed' : ''}`}>
      <button
        className={`task-status ${statusClass}`}
        onClick={() => onToggle(todo.id)}
        title="切换状态"
      >
        <StatusIcon size={18} />
      </button>

      <div className="task-content" onClick={() => onEdit(todo)}>
        <div className="task-header">
          <span className="task-title">{todo.title}</span>
          <Badge variant={priorityVariant}>{priorityLabel}</Badge>
        </div>

        {todo.description && (
          <div className="task-description">{todo.description}</div>
        )}

        <div className="task-meta">
          {todo.project && (
            <span className="task-project">
              <FolderOpen size={12} />
              {todo.project}
            </span>
          )}
          {todo.branch && (
            <span className="task-branch">
              <GitBranch size={12} />
              {todo.branch}
            </span>
          )}
          {todo.notes && (
            <span className="task-notes" title={todo.notes}>
              <StickyNote size={12} />
              备注
            </span>
          )}
          {todo.tags.length > 0 && (
            <div className="task-tags">
              {todo.tags.map((tag) => (
                <Badge key={tag} variant="default">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
