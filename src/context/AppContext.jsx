import React, { createContext, useContext, useReducer, useCallback } from 'react';

// Initial state
const initialState = {
  // WebContainer state
  webContainer: {
    status: 'idle', // idle, booting, ready, error
    serverUrl: null,
    error: null
  },
  
  // Project state
  project: {
    files: {},
    activeFile: null,
    fileTree: [],
    isDirty: false
  },
  
  // Generation state
  generation: {
    status: 'idle', // idle, generating, success, error
    prompt: '',
    requirements: null,
    error: null
  },
  
  // GitHub state
  github: {
    isAuthenticated: false,
    user: null,
    deploymentStatus: 'idle', // idle, deploying, success, error
    deployedUrl: null,
    error: null
  },
  
  // UI state
  ui: {
    activePanel: 'editor', // editor, preview, terminal
    sidebarOpen: true,
    terminalOpen: true,
    showTemplates: false,
    notifications: []
  }
};

// Action types
const ActionTypes = {
  // WebContainer
  SET_WEBCONTAINER_STATUS: 'SET_WEBCONTAINER_STATUS',
  SET_SERVER_URL: 'SET_SERVER_URL',
  SET_WEBCONTAINER_ERROR: 'SET_WEBCONTAINER_ERROR',
  
  // Project
  SET_FILES: 'SET_FILES',
  SET_ACTIVE_FILE: 'SET_ACTIVE_FILE',
  UPDATE_FILE: 'UPDATE_FILE',
  SET_FILE_TREE: 'SET_FILE_TREE',
  SET_PROJECT_DIRTY: 'SET_PROJECT_DIRTY',
  
  // Generation
  SET_GENERATION_STATUS: 'SET_GENERATION_STATUS',
  SET_PROMPT: 'SET_PROMPT',
  SET_REQUIREMENTS: 'SET_REQUIREMENTS',
  SET_GENERATION_ERROR: 'SET_GENERATION_ERROR',
  
  // GitHub
  SET_GITHUB_AUTH: 'SET_GITHUB_AUTH',
  SET_GITHUB_USER: 'SET_GITHUB_USER',
  SET_DEPLOYMENT_STATUS: 'SET_DEPLOYMENT_STATUS',
  SET_DEPLOYED_URL: 'SET_DEPLOYED_URL',
  SET_GITHUB_ERROR: 'SET_GITHUB_ERROR',
  
  // UI
  SET_ACTIVE_PANEL: 'SET_ACTIVE_PANEL',
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  TOGGLE_TERMINAL: 'TOGGLE_TERMINAL',
  SET_SHOW_TEMPLATES: 'SET_SHOW_TEMPLATES',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  
  // Reset
  RESET_STATE: 'RESET_STATE'
};

// Reducer
function appReducer(state, action) {
  switch (action.type) {
    // WebContainer
    case ActionTypes.SET_WEBCONTAINER_STATUS:
      return {
        ...state,
        webContainer: { ...state.webContainer, status: action.payload, error: null }
      };
    case ActionTypes.SET_SERVER_URL:
      return {
        ...state,
        webContainer: { ...state.webContainer, serverUrl: action.payload }
      };
    case ActionTypes.SET_WEBCONTAINER_ERROR:
      return {
        ...state,
        webContainer: { ...state.webContainer, status: 'error', error: action.payload }
      };
      
    // Project
    case ActionTypes.SET_FILES:
      return {
        ...state,
        project: { ...state.project, files: action.payload }
      };
    case ActionTypes.SET_ACTIVE_FILE:
      return {
        ...state,
        project: { ...state.project, activeFile: action.payload }
      };
    case ActionTypes.UPDATE_FILE:
      return {
        ...state,
        project: {
          ...state.project,
          files: {
            ...state.project.files,
            [action.payload.path]: action.payload.content
          },
          isDirty: true
        }
      };
    case ActionTypes.SET_FILE_TREE:
      return {
        ...state,
        project: { ...state.project, fileTree: action.payload }
      };
    case ActionTypes.SET_PROJECT_DIRTY:
      return {
        ...state,
        project: { ...state.project, isDirty: action.payload }
      };
      
    // Generation
    case ActionTypes.SET_GENERATION_STATUS:
      return {
        ...state,
        generation: { ...state.generation, status: action.payload, error: null }
      };
    case ActionTypes.SET_PROMPT:
      return {
        ...state,
        generation: { ...state.generation, prompt: action.payload }
      };
    case ActionTypes.SET_REQUIREMENTS:
      return {
        ...state,
        generation: { ...state.generation, requirements: action.payload }
      };
    case ActionTypes.SET_GENERATION_ERROR:
      return {
        ...state,
        generation: { ...state.generation, status: 'error', error: action.payload }
      };
      
    // GitHub
    case ActionTypes.SET_GITHUB_AUTH:
      return {
        ...state,
        github: { ...state.github, isAuthenticated: action.payload }
      };
    case ActionTypes.SET_GITHUB_USER:
      return {
        ...state,
        github: { ...state.github, user: action.payload, isAuthenticated: !!action.payload }
      };
    case ActionTypes.SET_DEPLOYMENT_STATUS:
      return {
        ...state,
        github: { ...state.github, deploymentStatus: action.payload, error: null }
      };
    case ActionTypes.SET_DEPLOYED_URL:
      return {
        ...state,
        github: { ...state.github, deployedUrl: action.payload }
      };
    case ActionTypes.SET_GITHUB_ERROR:
      return {
        ...state,
        github: { ...state.github, deploymentStatus: 'error', error: action.payload }
      };
      
    // UI
    case ActionTypes.SET_ACTIVE_PANEL:
      return {
        ...state,
        ui: { ...state.ui, activePanel: action.payload }
      };
    case ActionTypes.TOGGLE_SIDEBAR:
      return {
        ...state,
        ui: { ...state.ui, sidebarOpen: !state.ui.sidebarOpen }
      };
    case ActionTypes.TOGGLE_TERMINAL:
      return {
        ...state,
        ui: { ...state.ui, terminalOpen: !state.ui.terminalOpen }
      };
    case ActionTypes.SET_SHOW_TEMPLATES:
      return {
        ...state,
        ui: { ...state.ui, showTemplates: action.payload }
      };
    case ActionTypes.ADD_NOTIFICATION:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: [...state.ui.notifications, { id: Date.now(), ...action.payload }]
        }
      };
    case ActionTypes.REMOVE_NOTIFICATION:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: state.ui.notifications.filter(n => n.id !== action.payload)
        }
      };
      
    // Reset
    case ActionTypes.RESET_STATE:
      return { ...initialState };
      
    default:
      return state;
  }
}

// Context
const AppContext = createContext(null);

// Provider component
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Action creators
  const actions = {
    // WebContainer actions
    setWebContainerStatus: useCallback((status) => {
      dispatch({ type: ActionTypes.SET_WEBCONTAINER_STATUS, payload: status });
    }, []),
    
    setServerUrl: useCallback((url) => {
      dispatch({ type: ActionTypes.SET_SERVER_URL, payload: url });
    }, []),
    
    setWebContainerError: useCallback((error) => {
      dispatch({ type: ActionTypes.SET_WEBCONTAINER_ERROR, payload: error });
    }, []),
    
    // Project actions
    setFiles: useCallback((files) => {
      dispatch({ type: ActionTypes.SET_FILES, payload: files });
    }, []),
    
    setActiveFile: useCallback((file) => {
      dispatch({ type: ActionTypes.SET_ACTIVE_FILE, payload: file });
    }, []),
    
    updateFile: useCallback((path, content) => {
      dispatch({ type: ActionTypes.UPDATE_FILE, payload: { path, content } });
    }, []),
    
    setFileTree: useCallback((tree) => {
      dispatch({ type: ActionTypes.SET_FILE_TREE, payload: tree });
    }, []),
    
    setProjectDirty: useCallback((dirty) => {
      dispatch({ type: ActionTypes.SET_PROJECT_DIRTY, payload: dirty });
    }, []),
    
    // Generation actions
    setGenerationStatus: useCallback((status) => {
      dispatch({ type: ActionTypes.SET_GENERATION_STATUS, payload: status });
    }, []),
    
    setPrompt: useCallback((prompt) => {
      dispatch({ type: ActionTypes.SET_PROMPT, payload: prompt });
    }, []),
    
    setRequirements: useCallback((requirements) => {
      dispatch({ type: ActionTypes.SET_REQUIREMENTS, payload: requirements });
    }, []),
    
    setGenerationError: useCallback((error) => {
      dispatch({ type: ActionTypes.SET_GENERATION_ERROR, payload: error });
    }, []),
    
    // GitHub actions
    setGitHubAuth: useCallback((isAuth) => {
      dispatch({ type: ActionTypes.SET_GITHUB_AUTH, payload: isAuth });
    }, []),
    
    setGitHubUser: useCallback((user) => {
      dispatch({ type: ActionTypes.SET_GITHUB_USER, payload: user });
    }, []),
    
    setDeploymentStatus: useCallback((status) => {
      dispatch({ type: ActionTypes.SET_DEPLOYMENT_STATUS, payload: status });
    }, []),
    
    setDeployedUrl: useCallback((url) => {
      dispatch({ type: ActionTypes.SET_DEPLOYED_URL, payload: url });
    }, []),
    
    setGitHubError: useCallback((error) => {
      dispatch({ type: ActionTypes.SET_GITHUB_ERROR, payload: error });
    }, []),
    
    // UI actions
    setActivePanel: useCallback((panel) => {
      dispatch({ type: ActionTypes.SET_ACTIVE_PANEL, payload: panel });
    }, []),
    
    toggleSidebar: useCallback(() => {
      dispatch({ type: ActionTypes.TOGGLE_SIDEBAR });
    }, []),
    
    toggleTerminal: useCallback(() => {
      dispatch({ type: ActionTypes.TOGGLE_TERMINAL });
    }, []),
    
    setShowTemplates: useCallback((show) => {
      dispatch({ type: ActionTypes.SET_SHOW_TEMPLATES, payload: show });
    }, []),
    
    addNotification: useCallback((notification) => {
      dispatch({ type: ActionTypes.ADD_NOTIFICATION, payload: notification });
      // Auto-remove after 5 seconds
      setTimeout(() => {
        dispatch({ type: ActionTypes.REMOVE_NOTIFICATION, payload: notification.id || Date.now() });
      }, 5000);
    }, []),
    
    removeNotification: useCallback((id) => {
      dispatch({ type: ActionTypes.REMOVE_NOTIFICATION, payload: id });
    }, []),
    
    // Reset
    resetState: useCallback(() => {
      dispatch({ type: ActionTypes.RESET_STATE });
    }, [])
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

// Custom hook to use the context
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
