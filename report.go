package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type ReportService struct {
	configService *ConfigService
}

func NewReportService(configService *ConfigService) *ReportService {
	return &ReportService{
		configService: configService,
	}
}

type ChatMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type ChatRequest struct {
	Model    string        `json:"model"`
	Messages []ChatMessage `json:"messages"`
}

type ChatResponse struct {
	Choices []struct {
		Message ChatMessage `json:"message"`
	} `json:"choices"`
}

const reportPrompt = `你是一个周报生成助手。请根据以下本周的待办任务数据，生成一份简洁专业的周报。

要求：
1. 按项目分组展示
2. 区分已完成和进行中的任务
3. 包含任务标题、描述、优先级、分支信息
4. 如果有备注，作为补充说明
5. 语言简洁专业，适合工作汇报
6. 使用 Markdown 格式

本周任务数据：
%s

请生成周报：`

func (s *ReportService) GenerateWeeklyReport(todos []Todo) (string, error) {
	config := s.configService.Get()

	if config.LLM.APIKey == "" {
		return "", fmt.Errorf("请先在设置中配置 LLM API Key")
	}

	weekTodos := filterThisWeekTodos(todos)
	todoData := formatTodosForPrompt(weekTodos)
	prompt := fmt.Sprintf(reportPrompt, todoData)

	reqBody := ChatRequest{
		Model: config.LLM.Model,
		Messages: []ChatMessage{
			{Role: "user", Content: prompt},
		},
	}

	jsonData, err := json.Marshal(reqBody)
	if err != nil {
		return "", err
	}

	url := strings.TrimRight(config.LLM.BaseURL, "/") + "/chat/completions"
	req, err := http.NewRequest("POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		return "", err
	}

	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+config.LLM.APIKey)

	client := &http.Client{Timeout: 60 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return "", fmt.Errorf("请求 LLM API 失败: %v", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	if resp.StatusCode != http.StatusOK {
		return "", fmt.Errorf("LLM API 返回错误 (状态码 %d): %s", resp.StatusCode, string(body))
	}

	var chatResp ChatResponse
	if err := json.Unmarshal(body, &chatResp); err != nil {
		return "", fmt.Errorf("解析响应失败: %v", err)
	}

	if len(chatResp.Choices) == 0 {
		return "", fmt.Errorf("LLM 未返回内容")
	}

	return chatResp.Choices[0].Message.Content, nil
}

func filterThisWeekTodos(todos []Todo) []Todo {
	now := time.Now()
	weekday := int(now.Weekday())
	if weekday == 0 {
		weekday = 7
	}
	weekStart := time.Date(now.Year(), now.Month(), now.Day()-weekday+1, 0, 0, 0, 0, now.Location())

	var result []Todo
	for _, todo := range todos {
		createdAt, err := time.Parse(time.RFC3339, todo.CreatedAt)
		if err != nil {
			continue
		}
		updatedAt, err := time.Parse(time.RFC3339, todo.UpdatedAt)
		if err != nil {
			continue
		}

		if createdAt.After(weekStart) || updatedAt.After(weekStart) {
			result = append(result, todo)
		}
	}
	return result
}

func formatTodosForPrompt(todos []Todo) string {
	if len(todos) == 0 {
		return "本周暂无任务记录"
	}

	var sb strings.Builder

	sb.WriteString("【进行中】\n")
	doingCount := 0
	for _, t := range todos {
		if t.Status == StatusDoing || t.Status == StatusCreated {
			doingCount++
			sb.WriteString(fmt.Sprintf("- %s", t.Title))
			if t.Description != "" {
				sb.WriteString(fmt.Sprintf(": %s", t.Description))
			}
			if t.Project != "" {
				sb.WriteString(fmt.Sprintf(" [项目: %s]", t.Project))
			}
			if t.Branch != "" {
				sb.WriteString(fmt.Sprintf(" [分支: %s]", t.Branch))
			}
			if t.Notes != "" {
				sb.WriteString(fmt.Sprintf(" [备注: %s]", t.Notes))
			}
			sb.WriteString(fmt.Sprintf(" [优先级: %s]", t.Priority))
			sb.WriteString("\n")
		}
	}
	if doingCount == 0 {
		sb.WriteString("无\n")
	}

	sb.WriteString("\n【已完成】\n")
	doneCount := 0
	for _, t := range todos {
		if t.Status == StatusDone {
			doneCount++
			sb.WriteString(fmt.Sprintf("- %s", t.Title))
			if t.Description != "" {
				sb.WriteString(fmt.Sprintf(": %s", t.Description))
			}
			if t.Project != "" {
				sb.WriteString(fmt.Sprintf(" [项目: %s]", t.Project))
			}
			if t.Branch != "" {
				sb.WriteString(fmt.Sprintf(" [分支: %s]", t.Branch))
			}
			sb.WriteString("\n")
		}
	}
	if doneCount == 0 {
		sb.WriteString("无\n")
	}

	return sb.String()
}
