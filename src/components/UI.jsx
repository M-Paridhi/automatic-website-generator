import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export function Toast({ message, type = 'info', onClose }) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-400" />,
    error: <AlertCircle className="w-5 h-5 text-red-400" />,
    info: <Info className="w-5 h-5 text-primary-400" />
  };

  const styles = {
    success: 'toast-success',
    error: 'toast-error',
    info: 'toast-info'
  };

  return (
    <div className={`toast ${styles[type]}`}>
      {icons[type]}
      <span className="text-sm text-dark-200 flex-1">{message}</span>
      <button onClick={onClose} className="p-1 hover:bg-dark-600 rounded transition-colors">
        <X className="w-4 h-4 text-dark-400" />
      </button>
    </div>
  );
}

export function ToastContainer({ notifications, onRemove }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          message={notification.message}
          type={notification.type}
          onClose={() => onRemove(notification.id)}
        />
      ))}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-dark-700">
          <h3 className="text-lg font-medium text-dark-100">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-dark-600 rounded transition-colors">
            <X className="w-5 h-5 text-dark-400" />
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
}

export function LoadingOverlay({ message = 'Loading...' }) {
  return (
    <div className="fixed inset-0 bg-dark-900/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-dark-600 rounded-full"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-dark-300 font-medium">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      <div className="w-20 h-20 rounded-2xl bg-dark-700/50 flex items-center justify-center mb-4">
        <Icon className="w-10 h-10 text-dark-500" />
      </div>
      <h3 className="text-lg font-medium text-dark-300 mb-2">{title}</h3>
      <p className="text-sm text-dark-500 max-w-sm mb-4">{description}</p>
      {action}
    </div>
  );
}

export function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="flex items-center gap-1 p-1 bg-dark-800 rounded-lg">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            activeTab === tab.id
              ? 'bg-primary-500/20 text-primary-300'
              : 'text-dark-400 hover:text-dark-200 hover:bg-dark-700'
          }`}
        >
          {tab.icon && <tab.icon className="w-4 h-4" />}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

export function ProgressBar({ progress, showLabel = true }) {
  return (
    <div className="w-full">
      <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary-500 to-primary-400 transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-xs text-dark-400 mt-1 text-right">{progress}%</p>
      )}
    </div>
  );
}
