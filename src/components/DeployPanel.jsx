import React, { useState } from 'react';
import { 
  Rocket, 
  Github, 
  Check, 
  ExternalLink, 
  Copy, 
  Loader,
  AlertCircle,
  Globe
} from 'lucide-react';

export default function DeployPanel({
  isAuthenticated,
  user,
  onLogin,
  onDeploy,
  deploymentStatus,
  deployedUrl,
  repoUrl,
  error,
  files
}) {
  const [repoName, setRepoName] = useState('my-website');
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = () => {
    if (deployedUrl) {
      navigator.clipboard.writeText(deployedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const hasFiles = files && Object.keys(files).length > 0;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="panel-header">
        <span className="panel-title">
          <Rocket className="w-4 h-4" />
          <span>Deploy</span>
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 overflow-auto">
        {!isAuthenticated ? (
          /* Not authenticated state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 mb-4 rounded-2xl bg-dark-700 flex items-center justify-center">
              <Github className="w-8 h-8 text-dark-400" />
            </div>
            <h3 className="text-lg font-medium text-dark-200 mb-2">Connect GitHub</h3>
            <p className="text-sm text-dark-400 mb-6 max-w-xs">
              Sign in with GitHub to deploy your website to GitHub Pages
            </p>
            <button onClick={onLogin} className="btn-primary">
              <Github className="w-4 h-4" />
              <span>Sign in with GitHub</span>
            </button>
          </div>
        ) : deploymentStatus === 'success' && deployedUrl ? (
          /* Success state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <Check className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-lg font-medium text-dark-200 mb-2">Deployed Successfully!</h3>
            <p className="text-sm text-dark-400 mb-6">
              Your website is now live on GitHub Pages
            </p>
            
            {/* URL Display */}
            <div className="w-full max-w-sm mb-4">
              <div className="flex items-center gap-2 p-3 bg-dark-700/50 rounded-lg border border-dark-600">
                <Globe className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-sm text-dark-200 truncate flex-1">{deployedUrl}</span>
                <button
                  onClick={handleCopyUrl}
                  className="p-1.5 rounded hover:bg-dark-600 transition-colors"
                  title="Copy URL"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-dark-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <a
                href={deployedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Visit Site</span>
              </a>
              {repoUrl && (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Github className="w-4 h-4" />
                  <span>View Repo</span>
                </a>
              )}
            </div>

            <p className="text-xs text-dark-500 mt-4">
              Note: It may take a few minutes for GitHub Pages to become fully available
            </p>
          </div>
        ) : deploymentStatus === 'error' ? (
          /* Error state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h3 className="text-lg font-medium text-dark-200 mb-2">Deployment Failed</h3>
            <p className="text-sm text-red-400 mb-6 max-w-xs">
              {error || 'An error occurred during deployment'}
            </p>
            <button onClick={() => onDeploy(repoName)} className="btn-primary">
              <Rocket className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        ) : deploymentStatus === 'deploying' ? (
          /* Deploying state */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-primary-500/20 flex items-center justify-center">
              <Loader className="w-8 h-8 text-primary-400 animate-spin" />
            </div>
            <h3 className="text-lg font-medium text-dark-200 mb-2">Deploying...</h3>
            <p className="text-sm text-dark-400 mb-4">
              Creating repository and enabling GitHub Pages
            </p>
            
            {/* Progress steps */}
            <div className="w-full max-w-xs space-y-2 text-left">
              <div className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-dark-300">Creating repository</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Loader className="w-4 h-4 text-primary-400 animate-spin" />
                <span className="text-dark-400">Pushing files</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-4 h-4 rounded-full border-2 border-dark-600"></div>
                <span className="text-dark-500">Enabling GitHub Pages</span>
              </div>
            </div>
          </div>
        ) : (
          /* Ready to deploy state */
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-dark-700/30 rounded-lg">
              {user?.avatar_url && (
                <img src={user.avatar_url} alt="" className="w-10 h-10 rounded-full" />
              )}
              <div>
                <p className="text-sm font-medium text-dark-200">{user?.name || user?.login}</p>
                <p className="text-xs text-dark-400">@{user?.login}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm text-dark-300 mb-2">Repository Name</label>
              <input
                type="text"
                value={repoName}
                onChange={(e) => setRepoName(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                className="input"
                placeholder="my-awesome-website"
              />
              <p className="text-xs text-dark-500 mt-1">
                Will be created as: github.com/{user?.login}/{repoName}
              </p>
            </div>

            <div className="p-3 bg-primary-500/10 rounded-lg border border-primary-500/20">
              <h4 className="text-sm font-medium text-primary-300 mb-1">GitHub Pages</h4>
              <p className="text-xs text-dark-400">
                Your site will be deployed to: {user?.login}.github.io/{repoName}
              </p>
            </div>

            <button
              onClick={() => onDeploy(repoName)}
              disabled={!hasFiles || !repoName.trim()}
              className="btn-success w-full"
            >
              <Rocket className="w-4 h-4" />
              <span>Deploy to GitHub Pages</span>
            </button>

            {!hasFiles && (
              <p className="text-xs text-center text-dark-500">
                Generate a website first before deploying
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
