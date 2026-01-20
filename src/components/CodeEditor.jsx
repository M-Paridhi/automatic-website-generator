import React, { useState, useEffect, useCallback } from 'react';
import { Save, X, FileCode } from 'lucide-react';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import 'highlight.js/styles/github-dark.css';

// Register languages
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);

function getLanguage(filename) {
  const ext = filename?.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
      return 'javascript';
    case 'ts':
    case 'tsx':
      return 'javascript';
    case 'html':
      return 'html';
    case 'css':
    case 'scss':
      return 'css';
    case 'json':
      return 'json';
    default:
      return 'plaintext';
  }
}

export default function CodeEditor({ 
  activeFile, 
  content, 
  onChange, 
  onSave, 
  onClose,
  isDirty 
}) {
  const [editedContent, setEditedContent] = useState(content || '');
  const [highlightedContent, setHighlightedContent] = useState('');

  useEffect(() => {
    setEditedContent(content || '');
  }, [content, activeFile]);

  useEffect(() => {
    if (editedContent) {
      const language = getLanguage(activeFile);
      try {
        const highlighted = hljs.highlight(editedContent, { 
          language,
          ignoreIllegals: true 
        }).value;
        setHighlightedContent(highlighted);
      } catch {
        setHighlightedContent(editedContent);
      }
    } else {
      setHighlightedContent('');
    }
  }, [editedContent, activeFile]);

  const handleChange = useCallback((e) => {
    const newContent = e.target.value;
    setEditedContent(newContent);
    onChange?.(newContent);
  }, [onChange]);

  const handleKeyDown = useCallback((e) => {
    // Handle Tab
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newContent = editedContent.substring(0, start) + '  ' + editedContent.substring(end);
      setEditedContent(newContent);
      onChange?.(newContent);
      
      // Reset cursor position
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
    
    // Handle Ctrl+S
    if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSave?.();
    }
  }, [editedContent, onChange, onSave]);

  if (!activeFile) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8">
        <FileCode className="w-16 h-16 text-dark-600 mb-4" />
        <h3 className="text-lg font-medium text-dark-300 mb-2">No file selected</h3>
        <p className="text-sm text-dark-500">Select a file from the explorer to edit</p>
      </div>
    );
  }

  const filename = activeFile.split('/').pop();

  return (
    <div className="h-full flex flex-col">
      {/* Tab Bar */}
      <div className="flex items-center bg-dark-800 border-b border-dark-700">
        <div className="flex items-center gap-2 px-4 py-2 bg-dark-900 border-r border-dark-700">
          <FileCode className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-dark-200">{filename}</span>
          {isDirty && <span className="w-2 h-2 rounded-full bg-primary-400"></span>}
          <button
            onClick={onClose}
            className="ml-2 p-0.5 rounded hover:bg-dark-700 transition-colors"
          >
            <X className="w-3 h-3 text-dark-400" />
          </button>
        </div>
        
        <div className="flex-1"></div>
        
        <button
          onClick={onSave}
          className="flex items-center gap-1 px-3 py-1 mr-2 text-sm text-dark-400 hover:text-dark-200 transition-colors"
          title="Save (Ctrl+S)"
        >
          <Save className="w-4 h-4" />
          <span className="hidden sm:inline">Save</span>
        </button>
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative overflow-hidden">
        {/* Line numbers */}
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-dark-900 border-r border-dark-700 overflow-hidden">
          <div className="py-4 px-2 text-right">
            {editedContent.split('\n').map((_, i) => (
              <div key={i} className="text-xs text-dark-500 leading-6 select-none">
                {i + 1}
              </div>
            ))}
          </div>
        </div>
        
        {/* Code container */}
        <div className="absolute left-12 right-0 top-0 bottom-0 overflow-auto">
          <div className="relative min-h-full">
            {/* Syntax highlighted display */}
            <pre 
              className="code-editor p-4 min-h-full pointer-events-none"
              aria-hidden="true"
            >
              <code 
                className="hljs"
                dangerouslySetInnerHTML={{ __html: highlightedContent + '\n' }}
              />
            </pre>
            
            {/* Actual textarea */}
            <textarea
              value={editedContent}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="absolute inset-0 w-full h-full p-4 bg-transparent text-transparent caret-primary-400 resize-none outline-none code-editor"
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
            />
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-dark-800 border-t border-dark-700 text-xs text-dark-400">
        <span>{getLanguage(activeFile).toUpperCase()}</span>
        <span>
          {editedContent.split('\n').length} lines | {editedContent.length} chars
        </span>
      </div>
    </div>
  );
}
