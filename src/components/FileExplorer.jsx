import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  File, 
  Folder, 
  FolderOpen,
  FileCode,
  FileJson,
  FileText,
  Image,
  RefreshCw
} from 'lucide-react';

// Get icon based on file extension
function getFileIcon(name) {
  const ext = name.split('.').pop()?.toLowerCase();
  
  switch (ext) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
      return <FileCode className="w-4 h-4 text-yellow-400" />;
    case 'html':
      return <FileCode className="w-4 h-4 text-orange-400" />;
    case 'css':
    case 'scss':
    case 'sass':
      return <FileCode className="w-4 h-4 text-blue-400" />;
    case 'json':
      return <FileJson className="w-4 h-4 text-yellow-300" />;
    case 'md':
    case 'txt':
      return <FileText className="w-4 h-4 text-dark-400" />;
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'svg':
      return <Image className="w-4 h-4 text-purple-400" />;
    default:
      return <File className="w-4 h-4 text-dark-400" />;
  }
}

// Tree node component
function TreeNode({ node, level = 0, activeFile, onFileSelect }) {
  const [isOpen, setIsOpen] = useState(level < 2);
  const isActive = activeFile === node.path;
  
  const handleClick = () => {
    if (node.isDirectory) {
      setIsOpen(!isOpen);
    } else {
      onFileSelect(node.path);
    }
  };

  return (
    <div>
      <div
        onClick={handleClick}
        className={`file-tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
      >
        {node.isDirectory ? (
          <>
            {isOpen ? (
              <ChevronDown className="w-4 h-4 text-dark-500 flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-dark-500 flex-shrink-0" />
            )}
            {isOpen ? (
              <FolderOpen className="w-4 h-4 text-primary-400 flex-shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-primary-400 flex-shrink-0" />
            )}
          </>
        ) : (
          <>
            <span className="w-4 flex-shrink-0" />
            {getFileIcon(node.name)}
          </>
        )}
        <span className="text-sm truncate">{node.name}</span>
      </div>
      
      {node.isDirectory && isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              level={level + 1}
              activeFile={activeFile}
              onFileSelect={onFileSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FileExplorer({ fileTree, activeFile, onFileSelect, onRefresh, isLoading }) {
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="panel-header">
        <span className="panel-title">
          <Folder className="w-4 h-4" />
          <span>Explorer</span>
        </span>
        <button
          onClick={onRefresh}
          className="p-1 rounded hover:bg-dark-600 transition-colors"
          disabled={isLoading}
        >
          <RefreshCw className={`w-4 h-4 text-dark-400 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-auto py-2">
        {fileTree.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <Folder className="w-12 h-12 text-dark-600 mb-3" />
            <p className="text-sm text-dark-400">No files yet</p>
            <p className="text-xs text-dark-500 mt-1">Generate a website to see files</p>
          </div>
        ) : (
          fileTree.map((node) => (
            <TreeNode
              key={node.path}
              node={node}
              activeFile={activeFile}
              onFileSelect={onFileSelect}
            />
          ))
        )}
      </div>
    </div>
  );
}
