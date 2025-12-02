import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface Props {
  logs: LogEntry[];
}

const LogTerminal: React.FC<Props> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-black/40 rounded border border-slate-800 p-2 font-mono text-xs h-48 overflow-y-auto">
      {logs.length === 0 && <div className="text-slate-600 italic p-2">Ready...</div>}
      {logs.map(log => (
        <div key={log.id} className="mb-1">
          <span className="text-slate-500">[{log.timestamp}]</span>{' '}
          <span className={`
            ${log.level === 'info' ? 'text-blue-400' : ''}
            ${log.level === 'warning' ? 'text-yellow-400' : ''}
            ${log.level === 'error' ? 'text-red-500' : ''}
            ${log.level === 'success' ? 'text-emerald-400' : ''}
          `}>
            {log.level.toUpperCase()}:
          </span>{' '}
          <span className="text-slate-300">{log.message}</span>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
};

export default LogTerminal;