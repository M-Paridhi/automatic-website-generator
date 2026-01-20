import React from 'react';
import { Code2, Sparkles, Menu, Github, LogOut, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header({ onGitHubLogin, onGitHubLogout }) {
  const { state } = useApp();
  const { github, webContainer } = state;

  return (
    <header className="h-14 bg-dark-800/80 backdrop-blur-xl border-b border-dark-700/50 flex items-center justify-between px-4 z-50">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-primary-400 to-primary-300 bg-clip-text text-transparent">
            WebBuilder
          </span>
        </div>
        
        {/* Status indicator */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-dark-700/50 rounded-full">
          <span className={`status-dot ${webContainer.status === 'ready' ? 'online' : webContainer.status === 'booting' ? 'loading' : 'offline'}`}></span>
          <span className="text-xs text-dark-400">
            {webContainer.status === 'ready' ? 'Ready' : webContainer.status === 'booting' ? 'Starting...' : 'Offline'}
          </span>
        </div>
      </div>

      {/* Center: AI Badge */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary-500/10 to-purple-500/10 rounded-full border border-primary-500/20">
        <Sparkles className="w-4 h-4 text-primary-400" />
        <span className="text-sm text-primary-300 font-medium">AI Powered</span>
      </div>

      {/* Right: GitHub Auth */}
      <div className="flex items-center gap-3">
        {github.isAuthenticated && github.user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-dark-700/50 rounded-lg">
              {github.user.avatar_url ? (
                <img 
                  src={github.user.avatar_url} 
                  alt={github.user.login}
                  className="w-6 h-6 rounded-full"
                />
              ) : (
                <User className="w-4 h-4 text-dark-400" />
              )}
              <span className="text-sm text-dark-200 hidden sm:inline">{github.user.login}</span>
            </div>
            <button
              onClick={onGitHubLogout}
              className="btn-ghost p-2 rounded-lg"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onGitHubLogin}
            className="flex items-center gap-2 px-4 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors border border-dark-600"
          >
            <Github className="w-4 h-4" />
            <span className="text-sm font-medium hidden sm:inline">Sign in with GitHub</span>
            <span className="text-sm font-medium sm:hidden">Sign in</span>
          </button>
        )}
      </div>
    </header>
  );
}
