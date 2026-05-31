import React from 'react';
import { Todo, Status } from '../../types/todo';
import { Badge } from '../common/Badge';
import { GitBranch, StickyNote, FolderOpen } from 'lucide-react';
import './KanbanCard.css';

interface KanbanCardProps {
  todo: Todo;
  isDragging: boolean;
  isDragOver: boolean;
  onDragStart: (e: React.DragEvent, todo: Todo) => void;
  onDragOver: (e: React.DragEvent, status: Status, targetTodo?: Todo) => void;
  onDragEnd: () => void;
  onEdit: (todo: Todo) => void;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({
  todo,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDragEnd,
  onEdit,
}) => {
  const priorityVariant = todo.priority as 'high' | 'medium' | 'low';
  const priorityLabel = {
    high: '高',
    medium: '中',
    low: '低',
  }[todo.priority];

  return (
    <div
      className={`kanban-card ${isDragging ? 'dragging' : ''} ${isDragOver ? 'drag-over' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, todo)}
      onDragOver={(e) => {
        e.stopPropagation();
        onDragOver(e, todo.status, todo);
      }}
      onDragEnd={onDragEnd}
      onClick={() => onEdit(todo)}
    >
      <div className="card-header">
        <span className="card-title">{todo.title}</span>
        <Badge variant={priorityVariant}>{priorityLabel}</Badge>
      </div>

      {todo.description && (
        <div className="card-description">{todo.description}</div>
      )}

      <div className="card-footer">
        {todo.project && (
          <span className="card-meta">
            <FolderOpen size={10} />
            {todo.project}
          </span>
        )}
        {todo.branch && (
          <span className="card-meta branch">
            <GitBranch size={10} />
            {todo.branch}
          </span>
        )}
        {todo.notes && (
          <span className="card-meta notes" title={todo.notes}>
            <StickyNote size={10} />
          </span>
        )}
      </div>

      {todo.tags.length > 0 && (
        <div className="card-tags">
          {todo.tags.map((tag) => (
            <Badge key={tag} variant="default">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};
