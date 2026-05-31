import React, { useState, useEffect } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Copy, Check, RefreshCw } from 'lucide-react';
import './TimestampTool.css';

export const TimestampTool: React.FC = () => {
  const [now, setNow] = useState(new Date());
  const [timestamp, setTimestamp] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [convertedDate, setConvertedDate] = useState('');
  const [convertedTimestamp, setConvertedTimestamp] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts * 1000);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const handleTimestampConvert = () => {
    try {
      const ts = parseInt(timestamp);
      if (isNaN(ts)) return;
      const ms = timestamp.length === 10 ? ts * 1000 : ts;
      setConvertedDate(formatTimestamp(ts));
    } catch (err) {
      setConvertedDate('无效时间戳');
    }
  };

  const handleDateConvert = () => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return;
      setConvertedTimestamp(Math.floor(date.getTime() / 1000).toString());
    } catch (err) {
      setConvertedTimestamp('无效日期');
    }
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

  const currentTimestamp = Math.floor(now.getTime() / 1000);

  return (
    <div className="timestamp-container">
      <div className="timestamp-header">
        <h1 className="timestamp-title">时间戳工具</h1>
      </div>

      <div className="timestamp-body">
        <div className="timestamp-card current-time">
          <div className="card-label">当前时间</div>
          <div className="time-display">{now.toLocaleString('zh-CN')}</div>
          <div className="timestamp-display">
            <span className="timestamp-value">{currentTimestamp}</span>
            <Button
              variant="ghost"
              onClick={() => handleCopy(currentTimestamp.toString(), 'current')}
            >
              {copied === 'current' ? <Check size={14} /> : <Copy size={14} />}
            </Button>
          </div>
        </div>

        <div className="timestamp-converters">
          <div className="converter-card">
            <div className="card-label">时间戳转日期</div>
            <div className="converter-row">
              <Input
                value={timestamp}
                onChange={setTimestamp}
                placeholder="输入时间戳（秒或毫秒）"
              />
              <Button variant="primary" onClick={handleTimestampConvert}>
                转换
              </Button>
            </div>
            {convertedDate && (
              <div className="converter-result">
                <span className="result-value">{convertedDate}</span>
                <Button
                  variant="ghost"
                  onClick={() => handleCopy(convertedDate, 'date')}
                >
                  {copied === 'date' ? <Check size={14} /> : <Copy size={14} />}
                </Button>
              </div>
            )}
          </div>

          <div className="converter-card">
            <div className="card-label">日期转时间戳</div>
            <div className="converter-row">
              <Input
                value={dateStr}
                onChange={setDateStr}
                placeholder="2024-01-01 12:00:00"
              />
              <Button variant="primary" onClick={handleDateConvert}>
                转换
              </Button>
            </div>
            {convertedTimestamp && (
              <div className="converter-result">
                <span className="result-value">{convertedTimestamp}</span>
                <Button
                  variant="ghost"
                  onClick={() => handleCopy(convertedTimestamp, 'ts')}
                >
                  {copied === 'ts' ? <Check size={14} /> : <Copy size={14} />}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
