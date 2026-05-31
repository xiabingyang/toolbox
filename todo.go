package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"time"

	"github.com/google/uuid"
)

type Priority string

const (
	PriorityHigh   Priority = "high"
	PriorityMedium Priority = "medium"
	PriorityLow    Priority = "low"
)

type Status string

const (
	StatusCreated Status = "created"
	StatusDoing   Status = "doing"
	StatusDone    Status = "done"
	StatusOnline  Status = "online"
)

type Todo struct {
	ID          string   `json:"id"`
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Project     string   `json:"project"`
	Priority    Priority `json:"priority"`
	Tags        []string `json:"tags"`
	Status      Status   `json:"status"`
	Branch      string   `json:"branch"`
	Notes       string   `json:"notes"`
	Order       int      `json:"order"`
	CreatedAt   string   `json:"createdAt"`
	UpdatedAt   string   `json:"updatedAt"`
}

type TodoStore struct {
	Version  int      `json:"version"`
	Todos    []Todo   `json:"todos"`
	Projects []string `json:"projects"`
	Tags     []string `json:"tags"`
}

type TodoService struct {
	storePath string
	store     TodoStore
}

func NewTodoService() *TodoService {
	exePath, _ := os.Executable()
	storePath := filepath.Join(filepath.Dir(exePath), "data", "todos.json")

	svc := &TodoService{
		storePath: storePath,
	}

	svc.load()
	return svc
}

func (s *TodoService) load() {
	data, err := os.ReadFile(s.storePath)
	if err != nil {
		s.store = TodoStore{
			Version:  1,
			Todos:    []Todo{},
			Projects: []string{},
			Tags:     []string{},
		}
		return
	}

	json.Unmarshal(data, &s.store)
}

func (s *TodoService) save() error {
	dir := filepath.Dir(s.storePath)
	os.MkdirAll(dir, 0755)

	data, err := json.MarshalIndent(s.store, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(s.storePath, data, 0644)
}

func (s *TodoService) GetAll() TodoStore {
	return s.store
}

func (s *TodoService) AddTodo(title, description, project string, priority Priority, tags []string, branch, notes string) Todo {
	now := time.Now().Format(time.RFC3339)
	todo := Todo{
		ID:          uuid.New().String(),
		Title:       title,
		Description: description,
		Project:     project,
		Priority:    priority,
		Tags:        tags,
		Status:      StatusCreated,
		Branch:      branch,
		Notes:       notes,
		CreatedAt:   now,
		UpdatedAt:   now,
	}

	s.store.Todos = append(s.store.Todos, todo)
	s.addProject(project)
	s.addTags(tags)
	s.save()

	return todo
}

func (s *TodoService) UpdateTodo(id, title, description, project string, priority Priority, tags []string, status Status, branch, notes string) *Todo {
	now := time.Now().Format(time.RFC3339)

	for i, todo := range s.store.Todos {
		if todo.ID == id {
			s.store.Todos[i].Title = title
			s.store.Todos[i].Description = description
			s.store.Todos[i].Project = project
			s.store.Todos[i].Priority = priority
			s.store.Todos[i].Tags = tags
			s.store.Todos[i].Status = status
			s.store.Todos[i].Branch = branch
			s.store.Todos[i].Notes = notes
			s.store.Todos[i].UpdatedAt = now

			s.addProject(project)
			s.addTags(tags)
			s.save()

			return &s.store.Todos[i]
		}
	}

	return nil
}

func (s *TodoService) DeleteTodo(id string) bool {
	for i, todo := range s.store.Todos {
		if todo.ID == id {
			s.store.Todos = append(s.store.Todos[:i], s.store.Todos[i+1:]...)
			s.save()
			return true
		}
	}

	return false
}

func (s *TodoService) ToggleStatus(id string) *Todo {
	now := time.Now().Format(time.RFC3339)

	for i, todo := range s.store.Todos {
		if todo.ID == id {
			switch s.store.Todos[i].Status {
			case StatusCreated:
				s.store.Todos[i].Status = StatusDoing
			case StatusDoing:
				s.store.Todos[i].Status = StatusDone
			case StatusDone:
				s.store.Todos[i].Status = StatusOnline
			case StatusOnline:
				s.store.Todos[i].Status = StatusCreated
			}
			s.store.Todos[i].UpdatedAt = now
			s.save()
			return &s.store.Todos[i]
		}
	}

	return nil
}

func (s *TodoService) UpdateStatus(id string, status Status) *Todo {
	now := time.Now().Format(time.RFC3339)

	for i, todo := range s.store.Todos {
		if todo.ID == id {
			s.store.Todos[i].Status = status
			s.store.Todos[i].UpdatedAt = now
			s.save()
			return &s.store.Todos[i]
		}
	}

	return nil
}

func (s *TodoService) ReorderTodos(todoIDs []string) {
	idOrder := make(map[string]int)
	for i, id := range todoIDs {
		idOrder[id] = i
	}

	for i, todo := range s.store.Todos {
		if order, ok := idOrder[todo.ID]; ok {
			s.store.Todos[i].Order = order
		}
	}

	s.save()
}

func (s *TodoService) addProject(project string) {
	for _, p := range s.store.Projects {
		if p == project {
			return
		}
	}
	if project != "" {
		s.store.Projects = append(s.store.Projects, project)
	}
}

func (s *TodoService) addTags(tags []string) {
	existing := make(map[string]bool)
	for _, t := range s.store.Tags {
		existing[t] = true
	}

	for _, tag := range tags {
		if !existing[tag] {
			s.store.Tags = append(s.store.Tags, tag)
		}
	}
}

func (s *TodoService) AddProject(name string) []string {
	for _, p := range s.store.Projects {
		if p == name {
			return s.store.Projects
		}
	}
	if name != "" {
		s.store.Projects = append(s.store.Projects, name)
		s.save()
	}
	return s.store.Projects
}

func (s *TodoService) DeleteProject(name string) []string {
	for i, p := range s.store.Projects {
		if p == name {
			s.store.Projects = append(s.store.Projects[:i], s.store.Projects[i+1:]...)
			s.save()
			break
		}
	}
	return s.store.Projects
}
