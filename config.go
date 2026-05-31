package main

import (
	"encoding/json"
	"os"
	"path/filepath"
)

type LLMConfig struct {
	APIKey  string `json:"apiKey"`
	BaseURL string `json:"baseUrl"`
	Model   string `json:"model"`
}

type Config struct {
	Version int       `json:"version"`
	LLM     LLMConfig `json:"llm"`
}

type ConfigService struct {
	storePath string
	config    Config
}

func NewConfigService() *ConfigService {
	exePath, _ := os.Executable()
	storePath := filepath.Join(filepath.Dir(exePath), "data", "config.json")

	svc := &ConfigService{
		storePath: storePath,
	}

	svc.load()
	return svc
}

func (s *ConfigService) load() {
	data, err := os.ReadFile(s.storePath)
	if err != nil {
		s.config = Config{
			Version: 1,
			LLM: LLMConfig{
				APIKey:  "",
				BaseURL: "https://api.openai.com/v1",
				Model:   "gpt-3.5-turbo",
			},
		}
		return
	}

	json.Unmarshal(data, &s.config)
}

func (s *ConfigService) save() error {
	dir := filepath.Dir(s.storePath)
	os.MkdirAll(dir, 0755)

	data, err := json.MarshalIndent(s.config, "", "  ")
	if err != nil {
		return err
	}

	return os.WriteFile(s.storePath, data, 0644)
}

func (s *ConfigService) Get() Config {
	return s.config
}

func (s *ConfigService) Save(config Config) {
	s.config = config
	s.save()
}
