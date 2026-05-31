package main

import (
	"context"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx            context.Context
	todoService    *TodoService
	configService  *ConfigService
	reportService  *ReportService
	statsService   *StatsService
}

// NewApp creates a new App application struct
func NewApp() *App {
	configService := NewConfigService()
	todoService := NewTodoService()
	return &App{
		todoService:   todoService,
		configService: configService,
		reportService: NewReportService(configService),
		statsService:  NewStatsService(todoService),
	}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// WindowMinimise minimizes the window
func (a *App) WindowMinimise() {
	runtime.WindowMinimise(a.ctx)
}

// WindowToggleMaximise toggles window maximized state
func (a *App) WindowToggleMaximise() {
	runtime.WindowToggleMaximise(a.ctx)
}

// WindowClose closes the window
func (a *App) WindowClose() {
	runtime.Quit(a.ctx)
}

// WindowIsMaximised returns whether the window is maximized
func (a *App) WindowIsMaximised() bool {
	return runtime.WindowIsMaximised(a.ctx)
}

// GetAllTodos returns all todos, projects, and tags
func (a *App) GetAllTodos() TodoStore {
	return a.todoService.GetAll()
}

// AddTodo creates a new todo
func (a *App) AddTodo(title, description, project string, priority Priority, tags []string, branch, notes string) Todo {
	return a.todoService.AddTodo(title, description, project, priority, tags, branch, notes)
}

// UpdateTodo updates an existing todo
func (a *App) UpdateTodo(id, title, description, project string, priority Priority, tags []string, status Status, branch, notes string) *Todo {
	return a.todoService.UpdateTodo(id, title, description, project, priority, tags, status, branch, notes)
}

// DeleteTodo deletes a todo
func (a *App) DeleteTodo(id string) bool {
	return a.todoService.DeleteTodo(id)
}

// ToggleTodoStatus toggles the status of a todo
func (a *App) ToggleTodoStatus(id string) *Todo {
	return a.todoService.ToggleStatus(id)
}

// UpdateTodoStatus updates the status of a todo
func (a *App) UpdateTodoStatus(id string, status Status) *Todo {
	return a.todoService.UpdateStatus(id, status)
}

// ReorderTodos updates the order of todos
func (a *App) ReorderTodos(todoIDs []string) {
	a.todoService.ReorderTodos(todoIDs)
}

// GetGlobalStats returns global statistics
func (a *App) GetGlobalStats() GlobalStats {
	return a.statsService.GetGlobalStats()
}

// AddProject adds a new project
func (a *App) AddProject(name string) []string {
	return a.todoService.AddProject(name)
}

// DeleteProject deletes a project
func (a *App) DeleteProject(name string) []string {
	return a.todoService.DeleteProject(name)
}

// GetConfig returns the current config
func (a *App) GetConfig() Config {
	return a.configService.Get()
}

// SaveConfig saves the config
func (a *App) SaveConfig(config Config) {
	a.configService.Save(config)
}

// GenerateReport generates a weekly report
func (a *App) GenerateReport() (string, error) {
	todos := a.todoService.GetAll().Todos
	return a.reportService.GenerateWeeklyReport(todos)
}
