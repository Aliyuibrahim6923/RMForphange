import React, { useState } from 'react';
import { File, Folder, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';
import { CODEBASE_FILES, FolderNode, SourceFile } from '../codebaseFiles.js';

interface CodeViewerProps {
  onFileSelect: (file: SourceFile) => void;
  selectedFilePath: string;
}

export default function CodeViewer({ onFileSelect, selectedFilePath }: CodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const [selectedFile, setSelectedFile] = useState<SourceFile | null>(() => {
    // Default to the server.js backend file if available
    const backendFolder = CODEBASE_FILES.find(f => f.name === 'backend');
    if (backendFolder) {
      const serverFile = backendFolder.files.find(f => f.name === 'server.js');
      if (serverFile) return serverFile;
    }
    return CODEBASE_FILES[0]?.files[0] || null;
  });

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectFile = (file: SourceFile) => {
    setSelectedFile(file);
    onFileSelect(file);
  };

  return (
    <div className="flex flex-col h-full bg-[#0d1117] text-[#c9d1d9] border border-[#30363d] rounded-xl overflow-hidden font-sans">
      {/* File Tree + Code Editor Grid */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Sidebar File Tree */}
        <div className="w-64 border-r border-[#30363d] bg-[#161b22] overflow-y-auto p-3 flex flex-col select-none">
          <div className="text-xs font-semibold text-[#8b949e] uppercase tracking-wider mb-3 px-2">
            Project Workspace
          </div>
          <div className="flex-1 space-y-1">
            {CODEBASE_FILES.map((folder) => (
              <FolderElement 
                key={folder.name} 
                node={folder} 
                onFileSelect={selectFile} 
                selectedFilePath={selectedFile?.path || ''} 
              />
            ))}
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col bg-[#0d1117] min-w-0">
          {selectedFile ? (
            <>
              {/* Header Tab */}
              <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-[#30363d]">
                <div className="flex items-center space-x-2 text-sm text-[#c9d1d9] font-mono truncate">
                  <File size={16} className="text-[#388bfd]" />
                  <span>{selectedFile.path}</span>
                </div>
                <button
                  onClick={() => handleCopy(selectedFile.content)}
                  className="flex items-center space-x-1 text-xs text-[#8b949e] hover:text-white bg-[#21262d] hover:bg-[#30363d] px-2 py-1 rounded transition border border-[#30363d]"
                  id="btn_copy_code"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-emerald-500" />
                      <span className="text-emerald-500">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>

              {/* Code Pre container */}
              <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed select-text">
                <pre className="text-[#c9d1d9]">
                  <code>{selectedFile.content}</code>
                </pre>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[#8b949e]">
              <File size={48} className="stroke-1 mb-2 opacity-50" />
              <p>Select a file to inspect its source code</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface FolderElementProps {
  key?: string;
  node: FolderNode;
  onFileSelect: (file: SourceFile) => void;
  selectedFilePath: string;
  depth?: number;
}

function FolderElement({ node, onFileSelect, selectedFilePath, depth = 0 }: FolderElementProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="text-xs">
      {/* Folder Name */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        className="flex items-center space-x-2 py-1.5 px-2 hover:bg-[#21262d] rounded cursor-pointer transition text-[#e6edf3]"
      >
        {isOpen ? <ChevronDown size={14} className="text-[#8b949e]" /> : <ChevronRight size={14} className="text-[#8b949e]" />}
        <Folder size={14} className="text-[#ecb365] fill-[#ecb365] fill-opacity-20" />
        <span className="font-semibold">{node.name}</span>
      </div>

      {isOpen && (
        <div className="mt-0.5 space-y-0.5">
          {/* Subfolders */}
          {node.subfolders?.map((sub) => (
            <FolderElement 
              key={sub.name} 
              node={sub} 
              onFileSelect={onFileSelect} 
              selectedFilePath={selectedFilePath} 
              depth={depth + 1} 
            />
          ))}

          {/* Files */}
          {node.files.map((file) => {
            const isSelected = selectedFilePath === file.path;
            return (
              <div
                key={file.name}
                onClick={() => onFileSelect(file)}
                style={{ paddingLeft: `${(depth + 1) * 12 + 8}px` }}
                className={`flex items-center space-x-2 py-1.5 px-2 rounded cursor-pointer transition ${
                  isSelected 
                    ? 'bg-[#388bfd] bg-opacity-15 text-[#58a6ff]' 
                    : 'text-[#c9d1d9] hover:bg-[#21262d]'
                }`}
              >
                <File size={13} className={isSelected ? 'text-[#58a6ff]' : 'text-[#8b949e]'} />
                <span className="font-mono truncate">{file.name}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
