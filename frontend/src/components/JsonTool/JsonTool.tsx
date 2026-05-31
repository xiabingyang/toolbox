import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Copy, Check, Minimize2, Maximize2, ArrowRightLeft } from 'lucide-react';
import './JsonTool.css';

export const JsonTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const formatJson = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch (err: any) {
      setError(err.message);
      setOutput('');
    }
  };

  const minifyJson = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError('');
    } catch (err: any) {
      setError(err.message);
      setOutput('');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleSwap = () => {
    setInput(output);
    setOutput('');
    setError('');
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setError('');
  };

  return (
    <div className="json-tool-container">
      <div className="json-tool-header">
        <h1 className="json-tool-title">JSON 工具</h1>
        <div className="json-tool-actions">
          <Button variant="secondary" onClick={formatJson}>
            <Maximize2 size={14} />
            格式化
          </Button>
          <Button variant="secondary" onClick={minifyJson}>
            <Minimize2 size={14} />
            压缩
          </Button>
          <Button variant="secondary" onClick={handleSwap}>
            <ArrowRightLeft size={14} />
            互换
          </Button>
          <Button variant="ghost" onClick={handleClear}>
            清空
          </Button>
        </div>
      </div>

      <div className="json-tool-body">
        <div className="json-panel">
          <div className="panel-header">
            <span className="panel-title">输入</span>
            <span className="panel-hint">粘贴 JSON 数据</span>
          </div>
          <textarea
            className="json-textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"key": "value"}'
            spellCheck={false}
          />
        </div>

        <div className="json-divider">
          {error && <div className="json-error">{error}</div>}
        </div>

        <div className="json-panel">
          <div className="panel-header">
            <span className="panel-title">输出</span>
            <Button variant="ghost" onClick={handleCopy} disabled={!output}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? '已复制' : '复制'}
            </Button>
          </div>
          <textarea
            className="json-textarea"
            value={output}
            readOnly
            placeholder="格式化结果"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
};
