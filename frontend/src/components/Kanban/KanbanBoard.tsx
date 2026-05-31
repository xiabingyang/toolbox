import React, { useState } from 'react';
import { Todo, Status, FilterState } from '../../types/todo';
import { KanbanColumn } from './KanbanColumn';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { FolderOpen, Plus, X, Trash2 } from 'lucide-react';
import './KanbanBoard.css';

interface KanbanBoardProps {
  todos: Todo[];
  projects: string[];
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
  onStatusChange: (id: string, status: Status) => void;
  onReorder: (todoIds: string[]) => void;
  onEdit: (todo: Todo) => void;
  onAdd: () => void;
  onAddProject: (name: string) => void;
  onDeleteProject: (name: string) => void;
}

const columns: { status: Status; title: string; color: string }[] = [
  { status: 'created', title: '已创建', color: '#6b7280' },
  { status: 'doing', title: '进行中', color: '#00f0ff' },
  { status: 'done', title: '已完成', color: '#00ff88' },
  { status: 'online', title: '已上线', color: '#b000ff' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  todos,
  projects,
  filter,
  onFilterChange,
  onStatusChange,
  onReorder,
  onEdit,
  onAdd,
  onAddProject,
  onDeleteProject,
}) => {
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);
  const [dragOverTodo, setDragOverTodo] = useState<Todo | null>(null);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const filteredTodos = todos.filter((todo) => {
    if (filter.project && todo.project !== filter.project) return false;
    if (filter.priority && todo.priority !== filter.priority) return false;
    if (filter.search) {
      const search = filter.search.toLowerCase();
      return (
        todo.title.toLowerCase().includes(search) ||
        todo.description.toLowerCase().includes(search) ||
        todo.branch.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const handleDragStart = (e: React.DragEvent, todo: Todo) => {
    setDraggedTodo(todo);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', todo.id);
  };

  const handleDragOver = (e: React.DragEvent, status: Status, targetTodo?: Todo) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(status);
    setDragOverTodo(targetTodo || null);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
    setDragOverTodo(null);
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    setDragOverColumn(null);
    setDragOverTodo(null);

    if (!draggedTodo) return;

    if (draggedTodo.status !== status) {
      onStatusChange(draggedTodo.id, status);
    } else if (dragOverTodo && dragOverTodo.id !== draggedTodo.id) {
      const columnTodos = filteredTodos
        .filter((t) => t.status === status)
        .sort((a, b) => a.order - b.order);

      const draggedIndex = columnTodos.findIndex((t) => t.id === draggedTodo.id);
      const targetIndex = columnTodos.findIndex((t) => t.id === dragOverTodo.id);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newOrder = [...columnTodos];
        const [removed] = newOrder.splice(draggedIndex, 1);
        newOrder.splice(targetIndex, 0, removed);
        onReorder(newOrder.map((t) => t.id));
      }
    }

    setDraggedTodo(null);
  };

  const handleDragEnd = () => {
    setDraggedTodo(null);
    setDragOverColumn(null);
    setDragOverTodo(null);
  };

  const priorityOptions = [
    { value: 'high', label: '高优先级' },
    { value: 'medium', label: '中优先级' },
    { value: 'low', label: '低优先级' },
  ];

  const handleAddProject = () => {
    const name = newProjectName.trim();
    if (name && !projects.includes(name)) {
      onAddProject(name);
      setNewProjectName('');
      setShowAddProject(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAddProject();
    if (e.key === 'Escape') setShowAddProject(false);
  };

  return (
    <div className="kanban-container">
      <div className="kanban-header">
        <h1 className="kanban-title">任务看板</h1>
        <div className="kanban-actions">
          <div className="project-filter">
            <div className="project-tags">
              <button
                className={`project-tag ${!filter.project ? 'active' : ''}`}
                onClick={() => onFilterChange({ ...filter, project: null })}
              >
                全部
              </button>
              {projects.map((p) => (
                <button
                  key={p}
                  className={`project-tag ${filter.project === p ? 'active' : ''}`}
                  onClick={() => onFilterChange({ ...filter, project: filter.project === p ? null : p })}
                >
                  <FolderOpen size={12} />
                  {p}
                  <span
                    className="project-tag-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteProject(p);
                    }}
                  >
                    <X size={10} />
                  </span>
                </button>
              ))}
              {showAddProject ? (
                <div className="add-project-inline">
                  <input
                    className="add-project-input"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="项目名称"
                    autoFocus
                  />
                  <button className="add-project-confirm" onClick={handleAddProject}>
                    <Plus size={12} />
                  </button>
                  <button className="add-project-cancel" onClick={() => setShowAddProject(false)}>
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <button
                  className="project-tag add"
                  onClick={() => setShowAddProject(true)}
                >
                  <Plus size={12} />
                </button>
              )}
            </div>
          </div>

          <Input
            value={filter.search}
            onChange={(v) => onFilterChange({ ...filter, search: v })}
            placeholder="搜索..."
            type="search"
          />
          <Button variant="primary" onClick={onAdd}>
            + 新任务
          </Button>
        </div>
      </div>

      <div className="kanban-board">
        {columns.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            title={col.title}
            color={col.color}
            todos={filteredTodos.filter((t) => t.status === col.status)}
            isDragOver={dragOverColumn === col.status}
            draggedTodo={draggedTodo}
            dragOverTodo={dragOverTodo}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
            onEdit={onEdit}
          />
        ))}
      </div>
    </div>
  );
};
