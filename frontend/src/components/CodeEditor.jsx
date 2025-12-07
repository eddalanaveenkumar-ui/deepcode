import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ language = 'javascript', value = '', onChange }) => {
  const [theme, setTheme] = useState('vs-dark');
  const editorRef = useRef(null);
  const containerRef = useRef(null);

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;

    // Force layout on resize
    const resizeObserver = new ResizeObserver(() => {
      if (editor) {
        editor.layout();
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
  };

  const handleEditorChange = (value) => {
    onChange(value);
  };

  return (
    <div ref={containerRef} className="code-editor-container">
      <div className="editor-toolbar flex items-center justify-between p-2 bg-card border-b border">
        <div className="language-selector">
          <select
            className="bg-input border rounded p-1 text-sm"
            value={language}
            onChange={(e) => onChange({ target: { name: 'language', value: e.target.value } })}
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
        </div>
        <div className="editor-actions flex gap-2">
          <button
            onClick={() => setTheme(theme === 'vs-dark' ? 'light' : 'vs-dark')}
            className="bg-input border rounded p-1 px-2 text-sm hover:bg-gray-800"
          >
            {theme === 'vs-dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button
            className="bg-input border rounded p-1 px-2 text-sm hover:bg-gray-800"
            onClick={() => navigator.clipboard.writeText(value)}
          >
            📋 Copy
          </button>
          <button
            className="bg-input border rounded p-1 px-2 text-sm hover:bg-gray-800"
            onClick={() => onChange('')}
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      {/* Editor container with fixed height behavior */}
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <Editor
          height="100%"
          language={language}
          value={value}
          theme={theme}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false }, // Disable minimap to save space
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true, // Important for resizing
            formatOnPaste: true,
            formatOnType: true,
            scrollBeyondLastLine: false,
            scrollbar: {
              vertical: 'auto',
              horizontal: 'auto'
            },
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            renderLineHighlight: 'all',
            lineNumbers: 'on',
            folding: true,
            lineDecorationsWidth: 15,
            lineNumbersMinChars: 3,
            readOnly: false,
            glyphMargin: false
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor;