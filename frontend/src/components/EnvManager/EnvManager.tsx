import React, { useState, useEffect } from 'react';
import { EnvGroup, EnvVariable } from '../../types/todo';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Plus, Trash2, Copy, Check, FolderOpen, X } from 'lucide-react';
import './EnvManager.css';

export const EnvManager: React.FC = () => {
  const [groups, setGroups] = useState<EnvGroup[]>([]);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('envGroups');
    if (saved) {
      try {
        setGroups(JSON.parse(saved));
      } catch (err) {
        console.error('Failed to load env groups:', err);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('envGroups', JSON.stringify(groups));
  }, [groups]);

  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    const newGroup: EnvGroup = {
      id: Date.now().toString(),
      name: newGroupName.trim(),
      variables: [],
    };
    setGroups([...groups, newGroup]);
    setActiveGroup(newGroup.id);
    setNewGroupName('');
    setShowAddGroup(false);
  };

  const handleDeleteGroup = (id: string) => {
    setGroups(groups.filter((g) => g.id !== id));
    if (activeGroup === id) {
      setActiveGroup(groups.length > 1 ? groups.find((g) => g.id !== id)?.id || null : null);
    }
  };

  const handleAddVariable = () => {
    if (!activeGroup) return;
    setGroups(groups.map((g) => {
      if (g.id === activeGroup) {
        return {
          ...g,
          variables: [...g.variables, { key: '', value: '', description: '' }],
        };
      }
      return g;
    }));
  };

  const handleVariableChange = (index: number, field: keyof EnvVariable, value: string) => {
    if (!activeGroup) return;
    setGroups(groups.map((g) => {
      if (g.id === activeGroup) {
        const newVars = [...g.variables];
        newVars[index] = { ...newVars[index], [field]: value };
        return { ...g, variables: newVars };
      }
      return g;
    }));
  };

  const handleDeleteVariable = (index: number) => {
    if (!activeGroup) return;
    setGroups(groups.map((g) => {
      if (g.id === activeGroup) {
        return {
          ...g,
          variables: g.variables.filter((_, i) => i !== index),
        };
      }
      return g;
    }));
  };

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(''), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleExport = () => {
    if (!activeGroup) return;
    const group = groups.find((g) => g.id === activeGroup);
    if (!group) return;

    const envContent = group.variables
      .filter((v) => v.key.trim())
      .map((v) => `${v.key}=${v.value}`)
      .join('\n');

    handleCopy(envContent, 'export');
  };

  const currentGroup = groups.find((g) => g.id === activeGroup);

  return (
    <div className="env-manager-container">
      <div className="env-manager-header">
        <h1 className="env-manager-title">环境变量管理</h1>
      </div>

      <div className="env-manager-body">
        <div className="env-sidebar">
          <div className="env-sidebar-header">
            <span className="env-sidebar-title">环境组</span>
            <Button variant="ghost" onClick={() => setShowAddGroup(true)}>
              <Plus size={14} />
            </Button>
          </div>

          {showAddGroup && (
            <div className="add-group-row">
              <Input
                value={newGroupName}
                onChange={setNewGroupName}
                placeholder="环境名称"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddGroup();
                  if (e.key === 'Escape') setShowAddGroup(false);
                }}
              />
              <Button variant="primary" onClick={handleAddGroup}>
                添加
              </Button>
              <Button variant="ghost" onClick={() => setShowAddGroup(false)}>
                <X size={14} />
              </Button>
            </div>
          )}

          <div className="env-group-list">
            {groups.map((group) => (
              <div
                key={group.id}
                className={`env-group-item ${activeGroup === group.id ? 'active' : ''}`}
                onClick={() => setActiveGroup(group.id)}
              >
                <FolderOpen size={14} />
                <span className="group-name">{group.name}</span>
                <span className="group-count">{group.variables.length}</span>
                <button
                  className="group-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteGroup(group.id);
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="env-content">
          {currentGroup ? (
            <>
              <div className="env-content-header">
                <span className="env-content-title">{currentGroup.name}</span>
                <div className="env-content-actions">
                  <Button variant="secondary" onClick={handleExport}>
                    <Copy size={14} />
                    导出 .env
                  </Button>
                  <Button variant="primary" onClick={handleAddVariable}>
                    <Plus size={14} />
                    添加变量
                  </Button>
                </div>
              </div>

              <div className="env-variables">
                <div className="env-var-header">
                  <span className="var-col var-key">Key</span>
                  <span className="var-col var-value">Value</span>
                  <span className="var-col var-desc">描述</span>
                  <span className="var-col var-actions"></span>
                </div>

                {currentGroup.variables.map((v, i) => (
                  <div key={i} className="env-var-row">
                    <Input
                      value={v.key}
                      onChange={(val) => handleVariableChange(i, 'key', val)}
                      placeholder="KEY"
                    />
                    <Input
                      value={v.value}
                      onChange={(val) => handleVariableChange(i, 'value', val)}
                      placeholder="value"
                    />
                    <Input
                      value={v.description}
                      onChange={(val) => handleVariableChange(i, 'description', val)}
                      placeholder="描述"
                    />
                    <button
                      className="remove-btn"
                      onClick={() => handleDeleteVariable(i)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {currentGroup.variables.length === 0 && (
                  <div className="env-empty">
                    点击「添加变量」开始
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="env-placeholder">
              选择或创建一个环境组
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
