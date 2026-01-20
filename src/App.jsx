import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Code2, 
  Eye, 
  Terminal as TerminalIcon, 
  Rocket,
  PanelLeftClose,
  PanelLeft,
  Download
} from 'lucide-react';
import JSZip from 'jszip';

// Components
import Header from './components/Header';
import PromptInput from './components/PromptInput';
import FileExplorer from './components/FileExplorer';
import CodeEditor from './components/CodeEditor';
import Terminal from './components/Terminal';
import Preview from './components/Preview';
import DeployPanel from './components/DeployPanel';
import { ToastContainer, Tabs } from './components/UI';

// Context and hooks
import { AppProvider, useApp } from './context/AppContext';

// Services
import { webContainerManager } from './lib/webcontainer';
import { githubService } from './lib/github';
import { parsePrompt, generateWebsite } from './lib/generator';

function AppContent() {
  const { state, actions } = useApp();
  
  // Local state
  const [prompt, setPrompt] = useState('');
  const [activeTab, setActiveTab] = useState('editor');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
  const [activeFileContent, setActiveFileContent] = useState('');
  
  const terminalOutputRef = useRef('');

  // Initialize WebContainer on mount
  useEffect(() => {
    async function init() {
      try {
        actions.setWebContainerStatus('booting');
        await webContainerManager.boot();
        actions.setWebContainerStatus('ready');
        
        // Set up event listeners
        webContainerManager.on('server-ready', ({ url }) => {
          actions.setServerUrl(url);
        });
        
        webContainerManager.on('terminal-output', ({ data }) => {
          terminalOutputRef.current += data;
          setTerminalOutput(prev => prev + data);
        });
        
        webContainerManager.on('error', ({ error }) => {
          actions.addNotification({ message: error, type: 'error' });
        });
        
      } catch (error) {
        actions.setWebContainerError(error.message);
        actions.addNotification({ 
          message: 'Failed to initialize WebContainer. Please refresh the page.', 
          type: 'error' 
        });
      }
    }
    
    init();
    
    // Check GitHub auth status
    if (githubService.isAuthenticated()) {
      githubService.getUser().then(user => {
        actions.setGitHubUser(user);
      }).catch(() => {
        githubService.logout();
      });
    }
    
    return () => {
      webContainerManager.teardown();
    };
  }, []);

  // Generate website from prompt
  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    
    try {
      actions.setGenerationStatus('generating');
      setTerminalOutput('');
      terminalOutputRef.current = '';
      
      // Parse prompt to requirements
      const requirements = parsePrompt(prompt);
      actions.setRequirements(requirements);
      
      // Log to terminal
      const logMessage = `\r\n\x1b[36m[Generator]\x1b[0m Analyzing prompt...\r\n`;
      setTerminalOutput(prev => prev + logMessage);
      
      // Generate website files
      const files = generateWebsite(requirements);
      actions.setFiles(files);
      
      // Log generation success
      const successMsg = `\x1b[32m[Generator]\x1b[0m Generated ${Object.keys(flattenFiles(files)).length} files\r\n`;
      setTerminalOutput(prev => prev + successMsg);
      
      // Write files to WebContainer
      if (webContainerManager.isReady) {
        setTerminalOutput(prev => prev + '\x1b[36m[WebContainer]\x1b[0m Writing files...\r\n');
        await webContainerManager.writeFiles(files);
        
        // Refresh file tree
        const tree = await webContainerManager.getFileTree();
        actions.setFileTree(tree);
        
        // Start static server
        setTerminalOutput(prev => prev + '\x1b[36m[WebContainer]\x1b[0m Starting server...\r\n');
        await webContainerManager.startStaticServer((data) => {
          setTerminalOutput(prev => prev + data);
        });
        
        setTerminalOutput(prev => prev + '\x1b[32m[Server]\x1b[0m Server started successfully!\r\n');
      }
      
      actions.setGenerationStatus('success');
      actions.addNotification({ message: 'Website generated successfully!', type: 'success' });
      
      // Switch to preview tab
      setActiveTab('preview');
      
    } catch (error) {
      actions.setGenerationError(error.message);
      actions.addNotification({ message: `Generation failed: ${error.message}`, type: 'error' });
      setTerminalOutput(prev => prev + `\x1b[31m[Error]\x1b[0m ${error.message}\r\n`);
    }
  }, [prompt, actions]);

  // Handle file selection
  const handleFileSelect = useCallback(async (path) => {
    actions.setActiveFile(path);
    
    try {
      if (webContainerManager.isReady) {
        const content = await webContainerManager.readFile(path);
        setActiveFileContent(content);
      }
    } catch (error) {
      console.error('Failed to read file:', error);
    }
  }, [actions]);

  // Handle file save
  const handleFileSave = useCallback(async () => {
    const { activeFile } = state.project;
    if (!activeFile) return;
    
    try {
      if (webContainerManager.isReady) {
        await webContainerManager.writeFile(activeFile, activeFileContent);
        actions.setProjectDirty(false);
        actions.addNotification({ message: 'File saved', type: 'success' });
      }
    } catch (error) {
      actions.addNotification({ message: `Failed to save: ${error.message}`, type: 'error' });
    }
  }, [state.project.activeFile, activeFileContent, actions]);

  // Handle file content change
  const handleFileChange = useCallback((content) => {
    setActiveFileContent(content);
    actions.setProjectDirty(true);
  }, [actions]);

  // Refresh file tree
  const handleRefreshTree = useCallback(async () => {
    if (webContainerManager.isReady) {
      const tree = await webContainerManager.getFileTree();
      actions.setFileTree(tree);
    }
  }, [actions]);

  // GitHub login
  const handleGitHubLogin = useCallback(async () => {
    // For demo purposes, we'll use a token input
    // In production, use proper OAuth flow
    const token = window.prompt('Enter your GitHub Personal Access Token:');
    if (token) {
      githubService.setToken(token);
      try {
        const user = await githubService.getUser();
        actions.setGitHubUser(user);
        actions.addNotification({ message: `Welcome, ${user.login}!`, type: 'success' });
      } catch (error) {
        githubService.logout();
        actions.addNotification({ message: 'Invalid token', type: 'error' });
      }
    }
  }, [actions]);

  // GitHub logout
  const handleGitHubLogout = useCallback(() => {
    githubService.logout();
    actions.setGitHubUser(null);
    actions.setDeploymentStatus('idle');
    actions.setDeployedUrl(null);
  }, [actions]);

  // Deploy to GitHub
  const handleDeploy = useCallback(async (repoName) => {
    if (!githubService.isAuthenticated()) {
      actions.addNotification({ message: 'Please sign in with GitHub first', type: 'error' });
      return;
    }
    
    try {
      actions.setDeploymentStatus('deploying');
      setTerminalOutput(prev => prev + '\r\n\x1b[36m[Deploy]\x1b[0m Starting deployment...\r\n');
      
      const { files } = state.project;
      const flatFiles = flattenFiles(files);
      
      setTerminalOutput(prev => prev + `\x1b[36m[Deploy]\x1b[0m Creating repository: ${repoName}\r\n`);
      
      const result = await githubService.deploy(files, repoName, 'Generated by AI Website Builder');
      
      setTerminalOutput(prev => prev + `\x1b[32m[Deploy]\x1b[0m Repository created: ${result.repoUrl}\r\n`);
      setTerminalOutput(prev => prev + `\x1b[32m[Deploy]\x1b[0m Site deployed to: ${result.url}\r\n`);
      
      actions.setDeployedUrl(result.url);
      actions.setDeploymentStatus('success');
      actions.addNotification({ message: 'Deployed successfully!', type: 'success' });
      
    } catch (error) {
      actions.setGitHubError(error.message);
      actions.addNotification({ message: `Deployment failed: ${error.message}`, type: 'error' });
      setTerminalOutput(prev => prev + `\x1b[31m[Deploy Error]\x1b[0m ${error.message}\r\n`);
    }
  }, [state.project.files, actions]);

  // Export as ZIP
  const handleExportZip = useCallback(async () => {
    const { files } = state.project;
    if (!files || Object.keys(files).length === 0) {
      actions.addNotification({ message: 'No files to export', type: 'error' });
      return;
    }
    
    try {
      const zip = new JSZip();
      const flatFiles = flattenFiles(files);
      
      Object.entries(flatFiles).forEach(([path, content]) => {
        zip.file(path, content);
      });
      
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'website.zip';
      a.click();
      URL.revokeObjectURL(url);
      
      actions.addNotification({ message: 'Downloaded website.zip', type: 'success' });
    } catch (error) {
      actions.addNotification({ message: 'Failed to export', type: 'error' });
    }
  }, [state.project.files, actions]);

  // Refresh preview
  const handleRefreshPreview = useCallback(() => {
    // Force iframe refresh by updating URL
    const url = state.webContainer.serverUrl;
    if (url) {
      actions.setServerUrl(url + '?' + Date.now());
      setTimeout(() => {
        actions.setServerUrl(url);
      }, 100);
    }
  }, [state.webContainer.serverUrl, actions]);

  const tabs = [
    { id: 'editor', label: 'Editor', icon: Code2 },
    { id: 'preview', label: 'Preview', icon: Eye },
    { id: 'deploy', label: 'Deploy', icon: Rocket }
  ];

  return (
    <div className="h-screen flex flex-col bg-dark-900 overflow-hidden">
      {/* Header */}
      <Header 
        onGitHubLogin={handleGitHubLogin}
        onGitHubLogout={handleGitHubLogout}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Prompt Input Area */}
        <div className="p-4 border-b border-dark-700/50">
          <PromptInput
            value={prompt}
            onChange={setPrompt}
            onGenerate={handleGenerate}
            isGenerating={state.generation.status === 'generating'}
            disabled={state.webContainer.status !== 'ready'}
          />
        </div>

        {/* Workspace Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Toggle + File Explorer */}
          {sidebarOpen && (
            <div className="w-64 border-r border-dark-700/50 flex flex-col bg-dark-800/50">
              <FileExplorer
                fileTree={state.project.fileTree}
                activeFile={state.project.activeFile}
                onFileSelect={handleFileSelect}
                onRefresh={handleRefreshTree}
                isLoading={false}
              />
              
              {/* Export Button */}
              <div className="p-3 border-t border-dark-700/50">
                <button
                  onClick={handleExportZip}
                  disabled={Object.keys(state.project.files).length === 0}
                  className="btn-secondary w-full text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Export ZIP</span>
                </button>
              </div>
            </div>
          )}

          {/* Main Panel */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Tab Bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-dark-800/50 border-b border-dark-700/50">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-1.5 rounded hover:bg-dark-700 transition-colors"
                >
                  {sidebarOpen ? (
                    <PanelLeftClose className="w-4 h-4 text-dark-400" />
                  ) : (
                    <PanelLeft className="w-4 h-4 text-dark-400" />
                  )}
                </button>
                <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
              </div>
              
              <button
                onClick={() => setTerminalOpen(!terminalOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  terminalOpen 
                    ? 'bg-dark-700 text-dark-200' 
                    : 'text-dark-400 hover:text-dark-200'
                }`}
              >
                <TerminalIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Terminal</span>
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Tab Content */}
              <div className={`flex-1 overflow-hidden ${isPreviewMaximized ? 'hidden' : ''}`}>
                {activeTab === 'editor' && (
                  <CodeEditor
                    activeFile={state.project.activeFile}
                    content={activeFileContent}
                    onChange={handleFileChange}
                    onSave={handleFileSave}
                    onClose={() => actions.setActiveFile(null)}
                    isDirty={state.project.isDirty}
                  />
                )}
                
                {activeTab === 'preview' && (
                  <Preview
                    url={state.webContainer.serverUrl}
                    isLoading={state.generation.status === 'generating'}
                    onRefresh={handleRefreshPreview}
                    isMaximized={isPreviewMaximized}
                    onToggleMaximize={() => setIsPreviewMaximized(!isPreviewMaximized)}
                  />
                )}
                
                {activeTab === 'deploy' && (
                  <DeployPanel
                    isAuthenticated={state.github.isAuthenticated}
                    user={state.github.user}
                    onLogin={handleGitHubLogin}
                    onDeploy={handleDeploy}
                    deploymentStatus={state.github.deploymentStatus}
                    deployedUrl={state.github.deployedUrl}
                    error={state.github.error}
                    files={state.project.files}
                  />
                )}
              </div>

              {/* Terminal */}
              {terminalOpen && !isPreviewMaximized && (
                <div className="h-48 border-t border-dark-700/50">
                  <Terminal
                    output={terminalOutput}
                    onClear={() => setTerminalOutput('')}
                    onClose={() => setTerminalOpen(false)}
                    isOpen={terminalOpen}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Notifications */}
      <ToastContainer
        notifications={state.ui.notifications}
        onRemove={actions.removeNotification}
      />
    </div>
  );
}

// Helper function to flatten nested file structure
function flattenFiles(files, prefix = '') {
  const result = {};

  for (const [key, value] of Object.entries(files)) {
    const path = prefix ? `${prefix}/${key}` : key;

    if (value.file) {
      result[path] = value.file.contents;
    } else if (value.directory) {
      Object.assign(result, flattenFiles(value.directory, path));
    } else if (typeof value === 'string') {
      result[path] = value;
    }
  }

  return result;
}

// Main App with Provider
export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
