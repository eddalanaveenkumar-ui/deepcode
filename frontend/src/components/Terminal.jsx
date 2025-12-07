import React, { useState, useRef, useEffect } from 'react';

const Terminal = ({ output = '', onCommand, title = 'Terminal' }) => {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output, history]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (command.trim()) {
      if (onCommand) {
        onCommand(command);
      }
      setHistory(prev => [...prev, command]);
      setHistoryIndex(-1);
      setCommand('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCommand(history[newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex >= 0) {
        const newIndex = Math.min(history.length - 1, historyIndex + 1);
        setHistoryIndex(newIndex);
        setCommand(newIndex === -1 ? '' : history[newIndex] || '');
      }
    }
  };

  const getOutputLines = () => {
    if (!output) return [];
    return output.split('\n');
  };

  const clearTerminal = () => {
    if (onCommand) {
      onCommand('clear');
    }
  };

  return (
    <div className="terminal-container bg-black rounded border h-full flex flex-col">
      <div className="terminal-header p-2 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-green">🖥️</span>
          <h3 className="font-mono font-semibold">{title}</h3>
        </div>
        <div className="terminal-actions flex gap-2">
          <button
            onClick={clearTerminal}
            className="text-xs hover:bg-gray-800 p-1 px-2 rounded"
            title="Clear terminal"
          >
            Clear
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(output);
            }}
            className="text-xs hover:bg-gray-800 p-1 px-2 rounded"
            title="Copy output"
          >
            Copy
          </button>
        </div>
      </div>

      <div
        ref={terminalRef}
        className="terminal-output flex-1 overflow-auto p-3 font-mono text-sm"
        style={{
          background: '#000',
          color: '#00ff00',
          fontFamily: 'Consolas, Monaco, "Courier New", monospace'
        }}
      >
        {getOutputLines().map((line, index) => (
          <div key={index} className="terminal-line">
            <span className="text-green">$</span>{' '}
            <span className={line.toLowerCase().includes('error') ? 'text-red' : ''}>
              {line}
            </span>
          </div>
        ))}

        {history.map((cmd, index) => (
          <div key={`cmd-${index}`} className="terminal-history text-gray-500">
            <span className="text-green">$</span> {cmd}
          </div>
        ))}

        {!output && history.length === 0 && (
          <div className="text-gray-500">
            <p>Terminal ready. Type commands below.</p>
            <p className="mt-2">Try: node --version or python --version</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="terminal-input border-t border-gray-800">
        <div className="flex items-center p-2">
          <span className="text-green font-mono mr-2">$</span>
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none outline-none font-mono text-green"
            placeholder="Type a command..."
            autoComplete="off"
            spellCheck="false"
          />
          <button
            type="submit"
            className="ml-2 bg-green text-black rounded p-1 px-3 text-sm font-mono hover:opacity-90"
          >
            Run
          </button>
        </div>
      </form>

      <div className="terminal-footer p-2 border-t border-gray-800 text-xs text-gray-500 flex justify-between">
        <div className="flex gap-4">
          <span>↑↓ History</span>
          <span>Enter Run</span>
          <span>Ctrl+C Cancel</span>
        </div>
        <span>{getOutputLines().length} lines</span>
      </div>
    </div>
  );
};

export default Terminal;