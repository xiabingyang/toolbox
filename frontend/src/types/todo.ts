export type Priority = 'high' | 'medium' | 'low';

export type Status = 'created' | 'doing' | 'done' | 'online';

export enum Tool {
  Home = 'home',
  Todo = 'todo',
  Json = 'json',
  ApiTest = 'apiTest',
  EnvManager = 'envManager',
  Timestamp = 'timestamp',
  Settings = 'settings',
}

export enum TodoView {
  Kanban = 'kanban',
  Stats = 'stats',
  Report = 'report',
}

export interface ApiRequest {
  id: string;
  name: string;
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  bodyType: 'none' | 'json' | 'form' | 'raw';
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  time: number;
  size: number;
}

export interface EnvVariable {
  key: string;
  value: string;
  description: string;
}

export interface EnvGroup {
  id: string;
  name: string;
  variables: EnvVariable[];
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  project: string;
  priority: Priority;
  tags: string[];
  status: Status;
  branch: string;
  notes: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface TodoStore {
  version: number;
  todos: Todo[];
  projects: string[];
  tags: string[];
}

export interface FilterState {
  project: string | null;
  status: Status | null;
  priority: Priority | null;
  search: string;
}

export interface LLMConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface Config {
  version: number;
  llm: LLMConfig;
}

export interface StatusCount {
  created: number;
  doing: number;
  done: number;
  online: number;
  total: number;
}

export interface ProjectStats {
  project: string;
  thisWeek: StatusCount;
  thisMonth: StatusCount;
}

export interface GlobalStats {
  thisWeek: StatusCount;
  thisMonth: StatusCount;
  projects: ProjectStats[];
}
