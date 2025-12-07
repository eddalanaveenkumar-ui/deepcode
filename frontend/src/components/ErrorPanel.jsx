import React, { useState } from 'react';

const ErrorPanel = ({ errors = [], onFixError, onClearErrors }) => {
  const [expandedError, setExpandedError] = useState(null);

  const getErrorType = (error) => {
    const errorText = error.error?.toLowerCase() || error.analysis?.toLowerCase() || '';
    if (errorText.includes('syntax')) return 'syntax';
    if (errorText.includes('reference')) return 'reference';
    if (errorText.includes('type')) return 'type';
    if (errorText.includes('runtime')) return 'runtime';
    if (errorText.includes('import')) return 'import';
    return 'unknown';
  };

  const getErrorColor = (type) => {
    switch(type) {
      case 'syntax': return 'text-red';
      case 'reference': return 'text-yellow';
      case 'type': return 'text-yellow';
      case 'runtime': return 'text-red';
      case 'import': return 'text-yellow';
      default: return 'text-gray-500';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (errors.length === 0) {
    return (
      <div className="error-panel bg-card rounded border h-full flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-4xl mb-4">✅</div>
          <h3 className="text-lg font-semibold mb-2">No Errors</h3>
          <p className="text-text-secondary">Your code is running smoothly!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="error-panel bg-card rounded border h-full flex flex-col">
      <div className="error-header p-3 border-b border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold">Error Analysis</h3>
          <span className="bg-red text-white rounded-full px-2 py-1 text-xs">
            {errors.length} {errors.length === 1 ? 'Error' : 'Errors'}
          </span>
        </div>
        <div className="error-actions flex gap-2">
          <button
            onClick={onClearErrors}
            className="text-sm hover:bg-gray-800 p-1 px-2 rounded"
          >
            Clear All
          </button>
          {onFixError && (
            <button
              onClick={() => onFixError(errors)}
              className="bg-primary hover:bg-primary-hover text-white rounded p-1 px-3 text-sm"
            >
              Auto Fix All
            </button>
          )}
        </div>
      </div>

      <div className="error-list flex-1 overflow-auto p-3">
        {errors.map((error, index) => {
          const errorType = getErrorType(error);
          const isExpanded = expandedError === index;

          return (
            <div
              key={index}
              className={`error-item border rounded mb-3 overflow-hidden ${
                isExpanded ? 'border-red' : 'border'
              }`}
            >
              <div
                className="error-summary p-3 cursor-pointer hover:bg-gray-800 flex items-center justify-between"
                onClick={() => setExpandedError(isExpanded ? null : index)}
              >
                <div className="flex items-center gap-3">
                  <span className={`text-lg ${getErrorColor(errorType)}`}>
                    {errorType === 'syntax' ? '⚡' :
                     errorType === 'reference' ? '🔍' :
                     errorType === 'type' ? '📝' : '❌'}
                  </span>
                  <div>
                    <div className="font-semibold">
                      {error.file || 'Unknown file'}
                      {error.line && `:${error.line}`}
                    </div>
                    <div className="text-sm text-text-secondary">
                      {error.error?.split('\n')[0] || 'Unknown error'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-text-secondary">
                    {formatTimestamp(error.timestamp)}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${getErrorColor(errorType)}`}>
                    {errorType.toUpperCase()}
                  </span>
                  <span className="text-lg">
                    {isExpanded ? '▾' : '▸'}
                  </span>
                </div>
              </div>

              {isExpanded && error.analysis && (
                <div className="error-details p-3 border-t border bg-black">
                  <div className="error-analysis mb-3">
                    <h4 className="font-semibold mb-2 text-green">DeepSeek R1 Analysis:</h4>
                    <div className="bg-input rounded p-3 whitespace-pre-wrap font-mono text-sm">
                      {error.analysis}
                    </div>
                  </div>

                  {error.suggestions && (
                    <div className="error-suggestions mb-3">
                      <h4 className="font-semibold mb-2">Suggested Fixes:</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {error.suggestions.map((suggestion, idx) => (
                          <li key={idx} className="text-sm">{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="error-actions flex gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(error.error);
                      }}
                      className="text-sm hover:bg-gray-800 p-1 px-2 rounded"
                    >
                      📋 Copy Error
                    </button>
                    <button
                      onClick={() => {
                        if (error.code) {
                          navigator.clipboard.writeText(error.code);
                        }
                      }}
                      className="text-sm hover:bg-gray-800 p-1 px-2 rounded"
                    >
                      📋 Copy Code
                    </button>
                    {onFixError && (
                      <button
                        onClick={() => onFixError([error])}
                        className="text-sm bg-primary hover:bg-primary-hover text-white p-1 px-2 rounded ml-auto"
                      >
                        🔧 Fix This Error
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="error-footer p-2 border-t border text-xs text-text-secondary flex justify-between">
        <div className="flex gap-4">
          <span>Click to expand</span>
          <span>DeepSeek R1 analysis</span>
        </div>
        <span>Last error: {errors.length > 0 ? formatTimestamp(errors[errors.length - 1].timestamp) : 'Never'}</span>
      </div>
    </div>
  );
};

export default ErrorPanel;