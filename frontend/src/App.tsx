import { useState, useCallback } from 'react';
import { Todo, Priority, Status, Tool, TodoView } from './types/todo';
import { useTodos } from './hooks/useTodos';
import { TitleBar } from './components/TitleBar/TitleBar';
import { ToolBar } from './components/ToolBar/ToolBar';
import { Sidebar } from './components/Sidebar/Sidebar';
import { HomePage } from './components/Home/HomePage';
import { KanbanBoard } from './components/Kanban/KanbanBoard';
import { TaskModal } from './components/TaskModal/TaskModal';
import { Settings } from './components/Settings/Settings';
import { Report } from './components/Report/Report';
import { StatsPage } from './components/Stats/StatsPage';
import { JsonTool } from './components/JsonTool/JsonTool';
import { ApiTest } from './components/ApiTest/ApiTest';
import { EnvManager } from './components/EnvManager/EnvManager';
import { TimestampTool } from './components/Timestamp/TimestampTool';
import { Resizer } from './components/common/Resizer';
import './App.css';

function App() {
  const {
    store,
    filter,
    setFilter,
    loading,
    addTodo,
    updateTodo,
    deleteTodo,
    updateStatus,
    reorderTodos,
    addProject,
    deleteProject,
  } = useTodos();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [activeTool, setActiveTool] = useState<Tool>(Tool.Home);
  const [todoView, setTodoView] = useState<TodoView>(TodoView.Kanban);
  const [sidebarWidth, setSidebarWidth] = useState(200);

  const handleToolChange = useCallback((tool: Tool) => {
    setActiveTool(tool);
    if (tool === Tool.Todo) {
      setTodoView(TodoView.Kanban);
    }
  }, []);

  const handleSidebarResize = useCallback((width: number) => {
    setSidebarWidth(width);
  }, []);

  const handleAdd = () => {
    setEditingTodo(null);
    setModalOpen(true);
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setModalOpen(true);
  };

  const handleSave = async (data: {
    title: string;
    description: string;
    project: string;
    priority: Priority;
    tags: string[];
    status: Status;
    branch: string;
    notes: string;
  }) => {
    if (editingTodo) {
      await updateTodo(
        editingTodo.id,
        data.title,
        data.description,
        data.project,
        data.priority,
        data.tags,
        data.status,
        data.branch,
        data.notes
      );
    } else {
      await addTodo(data.title, data.description, data.project, data.priority, data.tags, data.branch, data.notes, 'created');
    }
    setModalOpen(false);
    setEditingTodo(null);
  };

  const handleDelete = async () => {
    if (editingTodo) {
      await deleteTodo(editingTodo.id);
      setModalOpen(false);
      setEditingTodo(null);
    }
  };

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <div className="app">
      <TitleBar />

      <div className="app-body">
        <ToolBar activeTool={activeTool} onToolChange={handleToolChange} />

        {activeTool === Tool.Todo && (
          <>
            <Sidebar
              activeView={todoView}
              onViewChange={setTodoView}
              width={sidebarWidth}
            />
            <Resizer onResize={handleSidebarResize} minWidth={160} maxWidth={300} />
          </>
        )}

        <div className="main-content">
          {activeTool === Tool.Home && (
            <HomePage onNavigate={handleToolChange} />
          )}

          {activeTool === Tool.Todo && todoView === TodoView.Kanban && (
            <KanbanBoard
              todos={store.todos}
              projects={store.projects}
              filter={filter}
              onFilterChange={setFilter}
              onStatusChange={updateStatus}
              onReorder={reorderTodos}
              onEdit={handleEdit}
              onAdd={handleAdd}
              onAddProject={addProject}
              onDeleteProject={deleteProject}
            />
          )}

          {activeTool === Tool.Todo && todoView === TodoView.Stats && <StatsPage />}
          {activeTool === Tool.Todo && todoView === TodoView.Report && <Report todos={store.todos} />}
          {activeTool === Tool.Json && <JsonTool />}
          {activeTool === Tool.ApiTest && <ApiTest />}
          {activeTool === Tool.EnvManager && <EnvManager />}
          {activeTool === Tool.Timestamp && <TimestampTool />}
          {activeTool === Tool.Settings && <Settings />}
        </div>
      </div>

      {modalOpen && (
        <TaskModal
          todo={editingTodo}
          projects={store.projects}
          onSave={handleSave}
          onDelete={editingTodo ? handleDelete : undefined}
          onClose={() => {
            setModalOpen(false);
            setEditingTodo(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
