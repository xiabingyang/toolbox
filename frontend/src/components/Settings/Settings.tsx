import React, { useState, useEffect } from 'react';
import { Config } from '../../types/todo';
import { GetConfig, SaveConfig } from '../../../wailsjs/go/main/App';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Save, TestTube } from 'lucide-react';
import './Settings.css';

export const Settings: React.FC = () => {
  const [config, setConfig] = useState<Config>({
    version: 1,
    llm: {
      apiKey: '',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-3.5-turbo',
    },
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const data = await GetConfig();
      setConfig(data);
    } catch (err) {
      console.error('Failed to load config:', err);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await SaveConfig(config as any);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save config:', err);
    } finally {
      setSaving(false);
    }
  };

  const updateLLM = (field: string, value: string) => {
    setConfig({
      ...config,
      llm: {
        ...config.llm,
        [field]: value,
      },
    });
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1 className="settings-title">设置</h1>
      </div>

      <div className="settings-body">
        <div className="settings-section">
          <h2 className="section-title">LLM 配置</h2>
          <p className="section-desc">配置用于生成周报的语言模型 API</p>

          <div className="settings-form">
            <div className="form-group">
              <label className="form-label">API Base URL</label>
              <Input
                value={config.llm.baseUrl}
                onChange={(v) => updateLLM('baseUrl', v)}
                placeholder="https://api.openai.com/v1"
              />
              <span className="form-hint">
                OpenAI: https://api.openai.com/v1
                <br />
                其他兼容接口请填写对应地址
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">API Key</label>
              <Input
                value={config.llm.apiKey}
                onChange={(v) => updateLLM('apiKey', v)}
                placeholder="sk-..."
                type="password"
              />
            </div>

            <div className="form-group">
              <label className="form-label">模型名称</label>
              <Input
                value={config.llm.model}
                onChange={(v) => updateLLM('model', v)}
                placeholder="gpt-3.5-turbo"
              />
              <span className="form-hint">
                可选: gpt-4, gpt-3.5-turbo, claude-3-sonnet 等
              </span>
            </div>

            <div className="form-actions">
              <Button
                variant="primary"
                onClick={handleSave}
                disabled={saving}
              >
                <Save size={14} />
                {saving ? '保存中...' : saved ? '已保存' : '保存配置'}
              </Button>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h2 className="section-title">数据存储</h2>
          <p className="section-desc">
            数据文件位于程序目录下的 data 文件夹
          </p>
          <div className="storage-info">
            <div className="storage-item">
              <span className="storage-label">待办数据</span>
              <span className="storage-path">data/todos.json</span>
            </div>
            <div className="storage-item">
              <span className="storage-label">配置文件</span>
              <span className="storage-path">data/config.json</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
