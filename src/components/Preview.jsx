import React from 'react';
import { ExternalLink, RefreshCw, Maximize2, Minimize2, Smartphone, Monitor, Tablet } from 'lucide-react';

export default function Preview({ 
  url, 
  isLoading, 
  onRefresh,
  isMaximized,
  onToggleMaximize 
}) {
  const [viewMode, setViewMode] = React.useState('desktop');
  
  const viewModes = {
    mobile: { width: '375px', label: 'Mobile' },
    tablet: { width: '768px', label: 'Tablet' },
    desktop: { width: '100%', label: 'Desktop' }
  };

  return (
    <div className="h-full flex flex-col bg-dark-900">
      {/* Preview Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-dark-800 border-b border-dark-700">
        <div className="flex items-center gap-2">
          {/* URL bar */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-dark-900 rounded-lg border border-dark-700 min-w-[200px]">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            <span className="text-xs text-dark-400 truncate">
              {url || 'No preview available'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Device toggles */}
          <div className="flex items-center gap-1 mr-2 p-1 bg-dark-700/50 rounded-lg">
            <button
              onClick={() => setViewMode('mobile')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'mobile' 
                  ? 'bg-primary-500/20 text-primary-400' 
                  : 'text-dark-400 hover:text-dark-200'
              }`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('tablet')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'tablet' 
                  ? 'bg-primary-500/20 text-primary-400' 
                  : 'text-dark-400 hover:text-dark-200'
              }`}
              title="Tablet View"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('desktop')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'desktop' 
                  ? 'bg-primary-500/20 text-primary-400' 
                  : 'text-dark-400 hover:text-dark-200'
              }`}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onRefresh}
            className="p-1.5 rounded hover:bg-dark-700 transition-colors"
            title="Refresh Preview"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 text-dark-400 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded hover:bg-dark-700 transition-colors"
              title="Open in New Tab"
            >
              <ExternalLink className="w-4 h-4 text-dark-400" />
            </a>
          )}
          
          <button
            onClick={onToggleMaximize}
            className="p-1.5 rounded hover:bg-dark-700 transition-colors"
            title={isMaximized ? 'Minimize' : 'Maximize'}
          >
            {isMaximized ? (
              <Minimize2 className="w-4 h-4 text-dark-400" />
            ) : (
              <Maximize2 className="w-4 h-4 text-dark-400" />
            )}
          </button>
        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 bg-dark-950 flex items-center justify-center p-4 overflow-hidden">
        {url ? (
          <div 
            className="bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300"
            style={{ 
              width: viewModes[viewMode].width,
              height: '100%',
              maxWidth: '100%'
            }}
          >
            <iframe
              src={url}
              title="Website Preview"
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        ) : (
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-dark-800 flex items-center justify-center">
              <Monitor className="w-12 h-12 text-dark-600" />
            </div>
            <h3 className="text-lg font-medium text-dark-300 mb-2">No Preview Available</h3>
            <p className="text-sm text-dark-500 max-w-xs">
              Generate a website to see the live preview here
            </p>
          </div>
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-dark-900/80 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="spinner w-8 h-8 border-3"></div>
              <span className="text-sm text-dark-300">Loading preview...</span>
            </div>
          </div>
        )}
      </div>

      {/* Preview Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-dark-800 border-t border-dark-700 text-xs text-dark-500">
        <span>{viewModes[viewMode].label} view</span>
        <span>{url ? 'Live' : 'Waiting for content'}</span>
      </div>
    </div>
  );
}
