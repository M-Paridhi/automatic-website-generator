import React, { useEffect, useRef, useCallback } from 'react';
import { Terminal as TerminalIcon, Trash2, X } from 'lucide-react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export default function Terminal({ 
  output, 
  onClear, 
  onClose,
  isOpen 
}) {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const fitAddonRef = useRef(null);

  // Initialize terminal
  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const term = new XTerm({
      theme: {
        background: '#0f172a',
        foreground: '#e2e8f0',
        cursor: '#38bdf8',
        cursorAccent: '#0f172a',
        selection: 'rgba(56, 189, 248, 0.3)',
        black: '#1e293b',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#eab308',
        blue: '#3b82f6',
        magenta: '#a855f7',
        cyan: '#06b6d4',
        white: '#f1f5f9',
        brightBlack: '#475569',
        brightRed: '#f87171',
        brightGreen: '#4ade80',
        brightYellow: '#facc15',
        brightBlue: '#60a5fa',
        brightMagenta: '#c084fc',
        brightCyan: '#22d3ee',
        brightWhite: '#ffffff'
      },
      fontSize: 13,
      fontFamily: '"JetBrains Mono", Monaco, "Courier New", monospace',
      cursorBlink: true,
      cursorStyle: 'bar',
      scrollback: 1000,
      convertEol: true
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Welcome message
    term.writeln('\x1b[36m┌─────────────────────────────────────────┐\x1b[0m');
    term.writeln('\x1b[36m│\x1b[0m   \x1b[1;35mAI Website Builder Terminal\x1b[0m          \x1b[36m│\x1b[0m');
    term.writeln('\x1b[36m│\x1b[0m   Ready to build amazing websites 🚀   \x1b[36m│\x1b[0m');
    term.writeln('\x1b[36m└─────────────────────────────────────────┘\x1b[0m');
    term.writeln('');

    // Handle resize
    const handleResize = () => {
      if (fitAddonRef.current) {
        fitAddonRef.current.fit();
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
      xtermRef.current = null;
    };
  }, []);

  // Fit terminal when visibility changes
  useEffect(() => {
    if (isOpen && fitAddonRef.current) {
      setTimeout(() => {
        fitAddonRef.current?.fit();
      }, 100);
    }
  }, [isOpen]);

  // Write output to terminal
  const writeOutput = useCallback((text) => {
    if (xtermRef.current) {
      xtermRef.current.write(text);
    }
  }, []);

  // Handle new output
  useEffect(() => {
    if (output && xtermRef.current) {
      // Process ANSI codes if present, otherwise just write
      xtermRef.current.write(output);
    }
  }, [output]);

  const handleClear = useCallback(() => {
    if (xtermRef.current) {
      xtermRef.current.clear();
      xtermRef.current.write('\x1b[2J\x1b[H'); // Clear screen and move cursor to home
    }
    onClear?.();
  }, [onClear]);

  if (!isOpen) return null;

  return (
    <div className="h-full flex flex-col bg-dark-900">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-dark-800 border-b border-dark-700">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-dark-400" />
          <span className="text-sm text-dark-300 font-medium">Terminal</span>
          <span className="px-2 py-0.5 text-xs bg-dark-700 text-dark-400 rounded">bash</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            className="p-1.5 rounded hover:bg-dark-700 transition-colors"
            title="Clear Terminal"
          >
            <Trash2 className="w-4 h-4 text-dark-400" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-dark-700 transition-colors"
            title="Close Terminal"
          >
            <X className="w-4 h-4 text-dark-400" />
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      <div 
        ref={terminalRef} 
        className="flex-1 overflow-hidden"
        style={{ padding: '8px' }}
      />
    </div>
  );
}

// Export a function to write to terminal from outside
export function useTerminalWriter() {
  const terminalRef = useRef(null);
  
  const write = useCallback((text) => {
    // This would be connected to the actual terminal instance
    console.log('[Terminal]', text);
  }, []);

  return { write };
}
