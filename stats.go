package main

import (
	"time"
)

type StatusCount struct {
	Created int `json:"created"`
	Doing   int `json:"doing"`
	Done    int `json:"done"`
	Online  int `json:"online"`
	Total   int `json:"total"`
}

type ProjectStats struct {
	Project string      `json:"project"`
	ThisWeek StatusCount `json:"thisWeek"`
	ThisMonth StatusCount `json:"thisMonth"`
}

type GlobalStats struct {
	ThisWeek    StatusCount    `json:"thisWeek"`
	ThisMonth   StatusCount    `json:"thisMonth"`
	Projects    []ProjectStats `json:"projects"`
}

type StatsService struct {
	todoService *TodoService
}

func NewStatsService(todoService *TodoService) *StatsService {
	return &StatsService{
		todoService: todoService,
	}
}

func (s *StatsService) GetGlobalStats() GlobalStats {
	todos := s.todoService.GetAll().Todos

	now := time.Now()
	weekStart := getWeekStart(now)
	monthStart := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())

	var thisWeek, thisMonth StatusCount
	projectMap := make(map[string]*ProjectStats)

	for _, todo := range todos {
		updatedAt, err := time.Parse(time.RFC3339, todo.UpdatedAt)
		if err != nil {
			continue
		}

		isThisWeek := updatedAt.After(weekStart) || updatedAt.Equal(weekStart)
		isThisMonth := updatedAt.After(monthStart) || updatedAt.Equal(monthStart)

		if isThisWeek {
			incrementStatus(&thisWeek, todo.Status)
		}

		if isThisMonth {
			incrementStatus(&thisMonth, todo.Status)
		}

		if todo.Project != "" {
			if _, exists := projectMap[todo.Project]; !exists {
				projectMap[todo.Project] = &ProjectStats{
					Project: todo.Project,
				}
			}
			if isThisWeek {
				incrementStatus(&projectMap[todo.Project].ThisWeek, todo.Status)
			}
			if isThisMonth {
				incrementStatus(&projectMap[todo.Project].ThisMonth, todo.Status)
			}
		}
	}

	thisWeek.Total = thisWeek.Created + thisWeek.Doing + thisWeek.Done + thisWeek.Online
	thisMonth.Total = thisMonth.Created + thisMonth.Doing + thisMonth.Done + thisMonth.Online

	var projects []ProjectStats
	for _, ps := range projectMap {
		ps.ThisWeek.Total = ps.ThisWeek.Created + ps.ThisWeek.Doing + ps.ThisWeek.Done + ps.ThisWeek.Online
		ps.ThisMonth.Total = ps.ThisMonth.Created + ps.ThisMonth.Doing + ps.ThisMonth.Done + ps.ThisMonth.Online
		projects = append(projects, *ps)
	}

	return GlobalStats{
		ThisWeek:  thisWeek,
		ThisMonth: thisMonth,
		Projects:  projects,
	}
}

func getWeekStart(t time.Time) time.Time {
	weekday := int(t.Weekday())
	if weekday == 0 {
		weekday = 7
	}
	return time.Date(t.Year(), t.Month(), t.Day()-weekday+1, 0, 0, 0, 0, t.Location())
}

func incrementStatus(count *StatusCount, status Status) {
	switch status {
	case StatusCreated:
		count.Created++
	case StatusDoing:
		count.Doing++
	case StatusDone:
		count.Done++
	case StatusOnline:
		count.Online++
	}
}
