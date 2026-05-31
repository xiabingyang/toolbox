import React, { useState, useEffect } from 'react';
import { Todo, Priority, Status } from '../../types/todo';
import { Button } from '../common/Button';
import { Input, Textarea } from '../common/Input';
import { Select } from '../common/Select';
import { Badge } from '../common/Badge';
import { GitBranch, StickyNote } from 'lucide-react';
import './TaskModal.css';

interface TaskModalProps {
  todo?: Todo | null;
  projects: string[];
  onSave: (data: {
    title: string;
    description: string;
    project: string;
    priority: Priority;
    tags: string[];
    status: Status;
    branch: string;
    notes: string;
  }) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  todo,
  projects,
  onSave,
  onDelete,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [project, setProject] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState<Status>('created');
  const [branch, setBranch] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description);
      setProject(todo.project);
      setPriority(todo.priority);
      setTags(todo.tags);
      setStatus(todo.status);
      setBranch(todo.branch || '');
      setNotes(todo.notes || '');
    }
  }, [todo]);

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ title, description, project, priority, tags, status, branch, notes });
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const priorityOptions = [
    { value: 'high', label: '高优先级' },
    { value: 'medium', label: '中优先级' },
    { value: 'low', label: '低优先级' },
  ];

  const statusOptions = [
    { value: 'created', label: '已创建' },
    { value: 'doing', label: '进行中' },
    { value: 'done', label: '已完成' },
    { value: 'online', label: '已上线' },
  ];

  const isEditing = !!todo;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? '编辑任务' : '新建任务'}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">标题 *</label>
            <Input
              value={title}
              onChange={setTitle}
              placeholder="输入任务标题"
            />
          </div>

          <div className="form-group">
            <label className="form-label">描述</label>
            <Textarea
              value={description}
              onChange={setDescription}
              placeholder="输入任务描述（可选）"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">项目</label>
              <Select
                value={project}
                onChange={setProject}
                options={projects.map((p) => ({ value: p, label: p }))}
                placeholder="选择项目"
                allowCustom
              />
            </div>

            <div className="form-group">
              <label className="form-label">优先级</label>
              <Select
                value={priority}
                onChange={(v) => setPriority(v as Priority)}
                options={priorityOptions}
                placeholder="选择优先级"
              />
            </div>

            {isEditing && (
              <div className="form-group">
                <label className="form-label">状态</label>
                <Select
                  value={status}
                  onChange={(v) => setStatus(v as Status)}
                  options={statusOptions}
                  placeholder="选择状态"
                />
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                <GitBranch size={12} />
                分支记录
              </label>
              <Input
                value={branch}
                onChange={setBranch}
                placeholder="feature/xxx 或 bugfix/xxx"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <StickyNote size={12} />
              备注
            </label>
            <Textarea
              value={notes}
              onChange={setNotes}
              placeholder="补充说明、注意事项等"
              rows={2}
            />
          </div>

          <div className="form-group">
            <label className="form-label">标签</label>
            <div className="tag-input-row">
              <Input
                value={tagInput}
                onChange={setTagInput}
                placeholder="输入标签后回车"
                onKeyDown={handleKeyDown}
              />
              <Button variant="secondary" onClick={handleAddTag}>
                添加
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="tag-list-edit">
                {tags.map((tag) => (
                  <Badge key={tag} variant="default" removable onRemove={() => handleRemoveTag(tag)}>
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          {isEditing && onDelete && (
            <Button variant="ghost" onClick={onDelete} className="delete-btn">
              删除任务
            </Button>
          )}
          <div className="footer-actions">
            <Button variant="secondary" onClick={onClose}>
              取消
            </Button>
            <Button variant="primary" onClick={handleSave} disabled={!title.trim()}>
              {isEditing ? '保存' : '创建'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
