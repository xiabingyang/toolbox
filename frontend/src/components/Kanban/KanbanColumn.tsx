import React from 'react';
import { Todo, Status } from '../../types/todo';
import { KanbanCard } from './KanbanCard';
import './KanbanColumn.css';

interface KanbanColumnProps {
  status: Status;
  title: string;
  color: string;
  todos: Todo[];
  isDragOver: boolean;
  draggedTodo: Todo | null;
  dragOverTodo: Todo | null;
  onDragStart: (e: React.DragEvent, todo: Todo) => void;
  onDragOver: (e: React.DragEvent, status: Status, targetTodo?: Todo) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, status: Status) => void;
  onDragEnd: () => void;
  onEdit: (todo: Todo) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  title,
  color,
  todos,
  isDragOver,
  draggedTodo,
  dragOverTodo,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onEdit,
}) => {
  const sortedTodos = [...todos].sort((a, b) => a.order - b.order);

  return (
    <div
      className={`kanban-column ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={(e) => onDragOver(e, status)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, status)}
    >
      <div className="column-header" style={{ borderBottomColor: color }}>
        <div className="column-title-row">
          <span className="column-dot" style={{ backgroundColor: color }} />
          <span className="column-title">{title}</span>
        </div>
        <span className="column-count">{todos.length}</span>
      </div>

      <div className="column-body">
        {sortedTodos.length === 0 ? (
          <div className="column-empty">
            <span>拖拽任务到这里</span>
          </div>
        ) : (
          sortedTodos.map((todo) => (
            <KanbanCard
              key={todo.id}
              todo={todo}
              isDragging={draggedTodo?.id === todo.id}
              isDragOver={dragOverTodo?.id === todo.id}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDragEnd={onDragEnd}
              onEdit={onEdit}
            />
          ))
        )}
      </div>
    </div>
  );
};
