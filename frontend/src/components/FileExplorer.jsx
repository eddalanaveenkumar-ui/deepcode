import React, { useState } from 'react';

const FileExplorer = ({
  files = {},
  activeFile,
  onFileSelect,
  onNewFile,
  onDeleteFile,
  onRenameFile
}) => {
  const [isAddingFile, setIsAddingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [editingFile, setEditingFile] = useState(null);
  const [editName, setEditName] = useState('');

  const handleAddFile = () => {
    if (newFileName.trim()) {
      const fileName = newFileName.includes('.') ? newFileName : `${newFileName}.js`;
      onNewFile(fileName);
      setNewFileName('');
      setIsAddingFile(false);
    }
  };

  const handleRename = (oldName) => {
    if (editName.trim() && editName !== oldName) {
      onRenameFile(oldName, editName);
    }
    setEditingFile(null);
    setEditName('');
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    switch(ext) {
      case 'js': return '🟨';
      case 'jsx': return '⚛️';
      case 'ts': case 'tsx': return '🟦';
      case 'py': return '🐍';
      case 'html': return '🌐';
      case 'css': return '🎨';
      case 'json': return '📋';
      case 'md': return '📝';
      default: return '📄';
    }
  };

  return (
    <div className="file-explorer bg-card rounded border h-full overflow-hidden flex flex-col">
      <div className="file-explorer-header p-3 border-b border flex items-center justify-between">
        <h3 className="font-semibold">Files</h3>
        <button
          onClick={() => setIsAddingFile(true)}
          className="bg-primary hover:bg-primary-hover text-white rounded p-1 px-2 text-sm"
          title="Add new file"
        >
          + New
        </button>
      </div>

      <div className="file-list flex-1 overflow-auto p-2">
        {isAddingFile && (
          <div className="add-file-form mb-2 p-2 border rounded">
            <input
              type="text"
              placeholder="filename.js"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              className="w-full bg-input border rounded p-1 text-sm mb-2"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddFile}
                className="bg-primary hover:bg-primary-hover text-white rounded p-1 px-2 text-sm flex-1"
              >
                Add
              </button>
              <button
                onClick={() => setIsAddingFile(false)}
                className="bg-input border rounded p-1 px-2 text-sm flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {Object.keys(files).map((fileName) => (
          <div
            key={fileName}
            className={`file-item flex items-center justify-between p-2 rounded mb-1 cursor-pointer ${
              activeFile === fileName ? 'bg-gray-800' : 'hover:bg-gray-800'
            }`}
            onClick={() => onFileSelect(fileName)}
          >
            <div className="flex items-center gap-2 flex-1">
              <span className="text-lg">{getFileIcon(fileName)}</span>
              {editingFile === fileName ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={() => handleRename(fileName)}
                  onKeyPress={(e) => e.key === 'Enter' && handleRename(fileName)}
                  className="bg-input border rounded p-1 text-sm flex-1"
                  autoFocus
                />
              ) : (
                <span className="truncate">{fileName}</span>
              )}
            </div>

            <div className="file-actions flex gap-1 opacity-0 group-hover:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingFile(fileName);
                  setEditName(fileName);
                }}
                className="p-1 hover:bg-gray-700 rounded text-xs"
                title="Rename"
              >
                ✏️
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Delete ${fileName}?`)) {
                    onDeleteFile(fileName);
                  }
                }}
                className="p-1 hover:bg-gray-700 rounded text-xs text-red"
                title="Delete"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}

        {Object.keys(files).length === 0 && !isAddingFile && (
          <div className="text-center p-4 text-text-secondary">
            <p>No files yet</p>
            <button
              onClick={() => setIsAddingFile(true)}
              className="text-primary hover:underline mt-2"
            >
              Create your first file
            </button>
          </div>
        )}
      </div>

      <div className="file-explorer-footer p-2 border-t border text-xs text-text-secondary">
        <div className="flex justify-between">
          <span>Total: {Object.keys(files).length} files</span>
          <span>{Object.keys(files).reduce((acc, file) => acc + (files[file]?.length || 0), 0)} chars</span>
        </div>
      </div>
    </div>
  );
};

export default FileExplorer;