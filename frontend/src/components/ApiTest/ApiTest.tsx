import React, { useState } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Send, Copy, Check, Plus, Trash2 } from 'lucide-react';
import './ApiTest.css';

interface Header {
  key: string;
  value: string;
}

export const ApiTest: React.FC = () => {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [headers, setHeaders] = useState<Header[]>([{ key: '', value: '' }]);
  const [body, setBody] = useState('');
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState<number | null>(null);
  const [time, setTime] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const methods = [
    { value: 'GET', label: 'GET' },
    { value: 'POST', label: 'POST' },
    { value: 'PUT', label: 'PUT' },
    { value: 'DELETE', label: 'DELETE' },
    { value: 'PATCH', label: 'PATCH' },
  ];

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '' }]);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const handleHeaderChange = (index: number, field: 'key' | 'value', value: string) => {
    const newHeaders = [...headers];
    newHeaders[index][field] = value;
    setHeaders(newHeaders);
  };

  const handleSend = async () => {
    if (!url) return;

    setLoading(true);
    setResponse('');
    setStatus(null);
    setTime(null);

    const startTime = Date.now();

    try {
      const headerObj: Record<string, string> = {};
      headers.forEach((h) => {
        if (h.key.trim()) {
          headerObj[h.key.trim()] = h.value;
        }
      });

      const options: RequestInit = {
        method,
        headers: headerObj,
      };

      if (method !== 'GET' && body) {
        options.body = body;
      }

      const res = await fetch(url, options);
      const text = await res.text();
      const elapsed = Date.now() - startTime;

      setStatus(res.status);
      setTime(elapsed);

      try {
        setResponse(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResponse(text);
      }
    } catch (err: any) {
      setStatus(0);
      setTime(Date.now() - startTime);
      setResponse(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(response);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="api-test-container">
      <div className="api-test-header">
        <h1 className="api-test-title">API 测试</h1>
      </div>

      <div className="api-test-body">
        <div className="request-section">
          <div className="url-bar">
            <Select
              value={method}
              onChange={setMethod}
              options={methods}
              placeholder="Method"
            />
            <Input
              value={url}
              onChange={setUrl}
              placeholder="输入请求 URL"
            />
            <Button variant="primary" onClick={handleSend} disabled={loading || !url}>
              {loading ? '发送中...' : <><Send size={14} /> 发送</>}
            </Button>
          </div>

          <div className="request-tabs">
            <div className="tab-content">
              <div className="headers-section">
                <div className="section-header">
                  <span className="section-label">请求头</span>
                  <Button variant="ghost" onClick={handleAddHeader}>
                    <Plus size={14} />
                  </Button>
                </div>
                {headers.map((h, i) => (
                  <div key={i} className="header-row">
                    <Input
                      value={h.key}
                      onChange={(v) => handleHeaderChange(i, 'key', v)}
                      placeholder="Key"
                    />
                    <Input
                      value={h.value}
                      onChange={(v) => handleHeaderChange(i, 'value', v)}
                      placeholder="Value"
                    />
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveHeader(i)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {(method === 'POST' || method === 'PUT' || method === 'PATCH') && (
                <div className="body-section">
                  <div className="section-header">
                    <span className="section-label">请求体</span>
                  </div>
                  <textarea
                    className="body-textarea"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder='{"key": "value"}'
                    spellCheck={false}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="response-section">
          <div className="response-header">
            <span className="section-label">响应</span>
            {status !== null && (
              <div className="response-meta">
                <span className={`status-badge ${status >= 200 && status < 300 ? 'success' : 'error'}`}>
                  {status}
                </span>
                {time !== null && (
                  <span className="time-badge">{time}ms</span>
                )}
              </div>
            )}
            {response && (
              <Button variant="ghost" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </Button>
            )}
          </div>
          <textarea
            className="response-textarea"
            value={response}
            readOnly
            placeholder="响应内容"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
};
