import { useState, useEffect, useCallback } from 'react';
import { Todo, TodoStore, FilterState, Priority, Status } from '../types/todo';
import {
  GetAllTodos,
  AddTodo,
  UpdateTodo,
  DeleteTodo,
  ToggleTodoStatus,
  UpdateTodoStatus,
  ReorderTodos,
  AddProject,
  DeleteProject,
} from '../../wailsjs/go/main/App';

export function useTodos() {
  const [store, setStore] = useState<TodoStore>({
    version: 1,
    todos: [],
    projects: [],
    tags: [],
  });
  const [filter, setFilter] = useState<FilterState>({
    project: null,
    status: null,
    priority: null,
    search: '',
  });
  const [loading, setLoading] = useState(true);

  const loadTodos = useCallback(async () => {
    try {
      const data = await GetAllTodos();
      setStore({
        version: data.version || 1,
        todos: (data.todos || []).map((t: any) => ({
          ...t,
          priority: t.priority as Priority,
          status: t.status as Status,
        })),
        projects: data.projects || [],
        tags: data.tags || [],
      });
    } catch (err) {
      console.error('Failed to load todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const addTodo = useCallback(async (
    title: string,
    description: string,
    project: string,
    priority: Priority,
    tags: string[],
    branch: string,
    notes: string,
    status: Status = 'created'
  ) => {
    try {
      await AddTodo(title, description, project, priority, tags, branch, notes);
      await loadTodos();
    } catch (err) {
      console.error('Failed to add todo:', err);
    }
  }, [loadTodos]);

  const updateTodo = useCallback(async (
    id: string,
    title: string,
    description: string,
    project: string,
    priority: Priority,
    tags: string[],
    status: Status,
    branch: string,
    notes: string
  ) => {
    try {
      await UpdateTodo(id, title, description, project, priority, tags, status, branch, notes);
      await loadTodos();
    } catch (err) {
      console.error('Failed to update todo:', err);
    }
  }, [loadTodos]);

  const deleteTodo = useCallback(async (id: string) => {
    try {
      await DeleteTodo(id);
      await loadTodos();
    } catch (err) {
      console.error('Failed to delete todo:', err);
    }
  }, [loadTodos]);

  const toggleStatus = useCallback(async (id: string) => {
    try {
      await ToggleTodoStatus(id);
      await loadTodos();
    } catch (err) {
      console.error('Failed to toggle status:', err);
    }
  }, [loadTodos]);

  const updateStatus = useCallback(async (id: string, status: Status) => {
    try {
      await UpdateTodoStatus(id, status);
      await loadTodos();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  }, [loadTodos]);

  const reorderTodos = useCallback(async (todoIds: string[]) => {
    try {
      await ReorderTodos(todoIds);
      await loadTodos();
    } catch (err) {
      console.error('Failed to reorder todos:', err);
    }
  }, [loadTodos]);

  const addProject = useCallback(async (name: string) => {
    try {
      await AddProject(name);
      await loadTodos();
    } catch (err) {
      console.error('Failed to add project:', err);
    }
  }, [loadTodos]);

  const deleteProject = useCallback(async (name: string) => {
    try {
      await DeleteProject(name);
      await loadTodos();
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  }, [loadTodos]);

  return {
    store,
    filter,
    setFilter,
    loading,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleStatus,
    updateStatus,
    reorderTodos,
    addProject,
    deleteProject,
  };
}
