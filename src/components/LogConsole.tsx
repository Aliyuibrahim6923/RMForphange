import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Trash2, Search, Play, Pause, Database, Server } from 'lucide-react';
import { LogEntry } from '../types.js';

interface LogConsoleProps {
  logs: LogEntry[];
  onClear: () => void;
}

export default function LogConsole({ logs, onClear }: LogConsoleProps) {
  const [filter, setFilter] = useState<string>('');
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter((log) => {
    if (!filter) return true;
    const query = filter.toLowerCase();
    return (
      log.path.toLowerCase().includes(query) ||
      log.method.toLowerCase().includes(query) ||
      (log.payload && log.payload.toLowerCase().includes(query))
    );
  });

  return (
    <div className="flex flex-col h-full bg-[#0d1117] border border-[#30363d] rounded-xl overflow-hidden font-mono text-xs text-[#c9d1d9]">
      {/* Console Header Control Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-[#30363d] select-none">
        <div className="flex items-center space-x-2 text-[#e6edf3]">
          <Terminal size={16} className="text-emerald-400" />
          <span className="font-semibold text-xs tracking-wider uppercase text-[#8b949e]">
            Live Server & DB Logs
          </span>
          <span className="bg-[#21262d] border border-[#30363d] text-[#8b949e] px-1.5 py-0.5 rounded text-[10px] font-mono">
            {logs.length} events
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Filter Input */}
          <div className="relative flex items-center">
            <Search size={12} className="absolute left-2.5 text-[#8b949e]" />
            <input
              type="text"
              placeholder="Filter logs..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-[#0d1117] border border-[#30363d] rounded px-2 py-1 pl-7 text-[11px] text-[#c9d1d9] placeholder-[#8b949e] focus:outline-none focus:border-[#388bfd] w-36 transition"
            />
          </div>

          {/* Autoscroll Toggle */}
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`p-1 rounded border transition ${
              autoScroll
                ? 'bg-[#388bfd] bg-opacity-10 border-[#388bfd] text-[#58a6ff]'
                : 'bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-white'
            }`}
            title="Toggle Autoscroll"
            id="btn_toggle_autoscroll"
          >
            {autoScroll ? <Pause size={13} /> : <Play size={13} />}
          </button>

          {/* Clear Logs */}
          <button
            onClick={onClear}
            className="p-1 bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-red-400 hover:border-red-900 rounded transition"
            title="Clear Terminal logs"
            id="btn_clear_logs"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Terminal Output */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 space-y-2 select-text bg-[#090d13]"
      >
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#8b949e] py-12">
            <Server size={32} className="stroke-1 mb-2 opacity-50" />
            <p>No log events registered yet.</p>
            <p className="text-[10px] mt-1 opacity-75">
              Interact with the Android emulator to trigger API events
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            let methodColor = 'text-gray-400';
            let methodBg = 'bg-gray-500/10';

            switch (log.method) {
              case 'GET':
                methodColor = 'text-[#58a6ff]';
                methodBg = 'bg-[#388bfd]/10 border-[#388bfd]/20';
                break;
              case 'POST':
                methodColor = 'text-emerald-400';
                methodBg = 'bg-emerald-500/10 border-emerald-500/20';
                break;
              case 'PUT':
                methodColor = 'text-amber-400';
                methodBg = 'bg-amber-500/10 border-amber-500/20';
                break;
              case 'DELETE':
                methodColor = 'text-red-400';
                methodBg = 'bg-red-500/10 border-red-500/20';
                break;
              case 'DB':
                methodColor = 'text-purple-400';
                methodBg = 'bg-purple-500/10 border-purple-500/20';
                break;
              case 'SSE':
                methodColor = 'text-pink-400';
                methodBg = 'bg-pink-500/10 border-pink-500/20';
                break;
            }

            return (
              <div
                key={log.id}
                className="group border-b border-[#161b22] pb-1.5 last:border-0 hover:bg-[#161b22]/30 px-1 py-0.5 rounded transition"
              >
                <div className="flex items-start space-x-2 text-[11px] leading-relaxed">
                  {/* Timestamp */}
                  <span className="text-[#8b949e] select-none text-[10px] mt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>

                  {/* Method */}
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border select-none ${methodColor} ${methodBg}`}
                  >
                    {log.method}
                  </span>

                  {/* Icon for DB specific */}
                  {log.method === 'DB' && (
                    <Database size={11} className="text-purple-400 mt-0.5 shrink-0" />
                  )}

                  {/* Path */}
                  <span className="text-[#c9d1d9] font-mono select-all break-all flex-1">
                    {log.path}
                    {log.status !== undefined && (
                      <span
                        className={`ml-2 text-[10px] font-semibold ${
                          log.status >= 400 ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      >
                        ({log.status})
                      </span>
                    )}
                  </span>
                </div>

                {/* Payload details if present */}
                {log.payload && (
                  <div className="mt-1 ml-14 p-2 bg-[#161b22]/60 rounded border border-[#30363d]/40 text-[10px] text-[#8b949e] overflow-x-auto max-w-full leading-normal">
                    <pre className="whitespace-pre-wrap select-all font-mono break-all">
                      {log.payload}
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
