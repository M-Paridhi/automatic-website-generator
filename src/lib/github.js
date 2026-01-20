/**
 * GitHub Integration
 * Handles OAuth, repository creation, and GitHub Pages deployment
 */

// GitHub OAuth Configuration
// In production, use environment variables or a secure config
const GITHUB_CONFIG = {
  clientId: 'YOUR_GITHUB_CLIENT_ID', // Replace with your GitHub OAuth App Client ID
  redirectUri: window.location.origin + '/callback',
  scope: 'repo user',
  authUrl: 'https://github.com/login/oauth/authorize',
  tokenUrl: 'https://github.com/login/oauth/access_token',
  apiUrl: 'https://api.github.com'
};

class GitHubService {
  constructor() {
    this.accessToken = localStorage.getItem('github_token');
    this.user = null;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.accessToken;
  }

  /**
   * Get stored access token
   */
  getToken() {
    return this.accessToken;
  }

  /**
   * Initiate OAuth flow
   * Opens GitHub authorization page in a popup
   */
  async login() {
    return new Promise((resolve, reject) => {
      // Generate random state for CSRF protection
      const state = Math.random().toString(36).substring(7);
      sessionStorage.setItem('github_oauth_state', state);

      const authUrl = new URL(GITHUB_CONFIG.authUrl);
      authUrl.searchParams.set('client_id', GITHUB_CONFIG.clientId);
      authUrl.searchParams.set('redirect_uri', GITHUB_CONFIG.redirectUri);
      authUrl.searchParams.set('scope', GITHUB_CONFIG.scope);
      authUrl.searchParams.set('state', state);

      // Open popup for OAuth
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      
      const popup = window.open(
        authUrl.toString(),
        'github-oauth',
        `width=${width},height=${height},left=${left},top=${top},popup=1`
      );

      // Listen for message from popup
      const handleMessage = (event) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data.type === 'github-oauth-success') {
          window.removeEventListener('message', handleMessage);
          this.accessToken = event.data.token;
          localStorage.setItem('github_token', this.accessToken);
          popup?.close();
          resolve({ success: true });
        } else if (event.data.type === 'github-oauth-error') {
          window.removeEventListener('message', handleMessage);
          popup?.close();
          reject(new Error(event.data.error));
        }
      };

      window.addEventListener('message', handleMessage);

      // Check if popup was closed without auth
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', handleMessage);
          reject(new Error('OAuth popup was closed'));
        }
      }, 1000);
    });
  }

  /**
   * Handle OAuth callback
   * Call this from your callback page
   */
  async handleCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const storedState = sessionStorage.getItem('github_oauth_state');

    if (state !== storedState) {
      throw new Error('Invalid OAuth state');
    }

    if (!code) {
      throw new Error('No authorization code received');
    }

    // In a real app, you'd exchange the code for a token via your backend
    // Since we're browser-only, we'll use a serverless function or proxy
    // For demo purposes, we'll simulate this with a manual token entry
    
    // Note: GitHub OAuth requires a server-side token exchange for security
    // In production, use a serverless function (Vercel, Netlify, etc.)
    
    return code;
  }

  /**
   * Set access token manually (for demo/testing)
   */
  setToken(token) {
    this.accessToken = token;
    localStorage.setItem('github_token', token);
  }

  /**
   * Logout and clear token
   */
  logout() {
    this.accessToken = null;
    this.user = null;
    localStorage.removeItem('github_token');
  }

  /**
   * Make authenticated API request
   */
  async apiRequest(endpoint, options = {}) {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    const url = endpoint.startsWith('http') ? endpoint : `${GITHUB_CONFIG.apiUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        ...options.headers
      }
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `GitHub API error: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Get authenticated user info
   */
  async getUser() {
    if (this.user) return this.user;
    
    this.user = await this.apiRequest('/user');
    return this.user;
  }

  /**
   * Create a new repository
   */
  async createRepository(name, description = '', isPrivate = false) {
    return this.apiRequest('/user/repos', {
      method: 'POST',
      body: JSON.stringify({
        name,
        description,
        private: isPrivate,
        auto_init: false,
        has_issues: true,
        has_projects: false,
        has_wiki: false
      })
    });
  }

  /**
   * Check if repository exists
   */
  async repositoryExists(owner, repo) {
    try {
      await this.apiRequest(`/repos/${owner}/${repo}`);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get repository info
   */
  async getRepository(owner, repo) {
    return this.apiRequest(`/repos/${owner}/${repo}`);
  }

  /**
   * Create or update a file in repository
   */
  async createOrUpdateFile(owner, repo, path, content, message, sha = null) {
    const body = {
      message,
      content: btoa(unescape(encodeURIComponent(content))), // Base64 encode
      branch: 'main'
    };

    if (sha) {
      body.sha = sha;
    }

    return this.apiRequest(`/repos/${owner}/${repo}/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  }

  /**
   * Get file content from repository
   */
  async getFileContent(owner, repo, path) {
    try {
      const response = await this.apiRequest(`/repos/${owner}/${repo}/contents/${path}`);
      return {
        content: decodeURIComponent(escape(atob(response.content))),
        sha: response.sha
      };
    } catch {
      return null;
    }
  }

  /**
   * Create initial commit with multiple files
   */
  async createInitialCommit(owner, repo, files) {
    // Get the default branch reference
    const ref = await this.apiRequest(`/repos/${owner}/${repo}/git/ref/heads/main`).catch(async () => {
      // If main doesn't exist, create it
      return null;
    });

    // Create blobs for each file
    const blobs = await Promise.all(
      Object.entries(files).map(async ([path, content]) => {
        const blob = await this.apiRequest(`/repos/${owner}/${repo}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({
            content: typeof content === 'string' ? content : JSON.stringify(content, null, 2),
            encoding: 'utf-8'
          })
        });
        return { path, sha: blob.sha, mode: '100644', type: 'blob' };
      })
    );

    // Create tree
    const tree = await this.apiRequest(`/repos/${owner}/${repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        tree: blobs
      })
    });

    // Create commit
    const commit = await this.apiRequest(`/repos/${owner}/${repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({
        message: 'Initial commit - Generated by AI Website Builder',
        tree: tree.sha,
        parents: ref ? [ref.object.sha] : []
      })
    });

    // Update or create reference
    if (ref) {
      await this.apiRequest(`/repos/${owner}/${repo}/git/refs/heads/main`, {
        method: 'PATCH',
        body: JSON.stringify({
          sha: commit.sha,
          force: true
        })
      });
    } else {
      await this.apiRequest(`/repos/${owner}/${repo}/git/refs`, {
        method: 'POST',
        body: JSON.stringify({
          ref: 'refs/heads/main',
          sha: commit.sha
        })
      });
    }

    return commit;
  }

  /**
   * Push files to repository
   */
  async pushFiles(owner, repo, files, message = 'Update from AI Website Builder') {
    // Get the latest commit SHA
    const ref = await this.apiRequest(`/repos/${owner}/${repo}/git/ref/heads/main`);
    const latestCommit = await this.apiRequest(`/repos/${owner}/${repo}/git/commits/${ref.object.sha}`);

    // Create blobs for each file
    const blobs = await Promise.all(
      Object.entries(files).map(async ([path, content]) => {
        const blob = await this.apiRequest(`/repos/${owner}/${repo}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({
            content: typeof content === 'string' ? content : JSON.stringify(content, null, 2),
            encoding: 'utf-8'
          })
        });
        return { path, sha: blob.sha, mode: '100644', type: 'blob' };
      })
    );

    // Create new tree based on the latest commit's tree
    const tree = await this.apiRequest(`/repos/${owner}/${repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: latestCommit.tree.sha,
        tree: blobs
      })
    });

    // Create commit
    const commit = await this.apiRequest(`/repos/${owner}/${repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify({
        message,
        tree: tree.sha,
        parents: [latestCommit.sha]
      })
    });

    // Update reference
    await this.apiRequest(`/repos/${owner}/${repo}/git/refs/heads/main`, {
      method: 'PATCH',
      body: JSON.stringify({
        sha: commit.sha
      })
    });

    return commit;
  }

  /**
   * Enable GitHub Pages
   */
  async enableGitHubPages(owner, repo, branch = 'main', path = '/') {
    try {
      // First, try to get existing Pages config
      const existing = await this.apiRequest(`/repos/${owner}/${repo}/pages`).catch(() => null);
      
      if (existing) {
        // Pages already enabled, update if needed
        return existing;
      }

      // Enable GitHub Pages
      const pages = await this.apiRequest(`/repos/${owner}/${repo}/pages`, {
        method: 'POST',
        body: JSON.stringify({
          source: {
            branch,
            path
          }
        })
      });

      return pages;
    } catch (error) {
      // If Pages API fails, it might need the build_type
      try {
        const pages = await this.apiRequest(`/repos/${owner}/${repo}/pages`, {
          method: 'POST',
          body: JSON.stringify({
            build_type: 'legacy',
            source: {
              branch,
              path
            }
          })
        });
        return pages;
      } catch (e) {
        throw new Error(`Failed to enable GitHub Pages: ${e.message}`);
      }
    }
  }

  /**
   * Get GitHub Pages status
   */
  async getPagesStatus(owner, repo) {
    try {
      const pages = await this.apiRequest(`/repos/${owner}/${repo}/pages`);
      return {
        enabled: true,
        url: pages.html_url,
        status: pages.status,
        source: pages.source
      };
    } catch {
      return { enabled: false };
    }
  }

  /**
   * Get deployment status
   */
  async getDeploymentStatus(owner, repo) {
    try {
      const builds = await this.apiRequest(`/repos/${owner}/${repo}/pages/builds`);
      if (builds.length > 0) {
        return builds[0];
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Full deployment flow
   */
  async deploy(files, repoName, description = '') {
    const user = await this.getUser();
    const owner = user.login;

    // Create unique repo name if it exists
    let finalRepoName = repoName;
    let counter = 1;
    while (await this.repositoryExists(owner, finalRepoName)) {
      finalRepoName = `${repoName}-${counter}`;
      counter++;
    }

    // Create repository
    const repo = await this.createRepository(finalRepoName, description);

    // Wait a moment for repo to be ready
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Convert files object to flat structure
    const flatFiles = flattenFiles(files);

    // Push files
    await this.createInitialCommit(owner, finalRepoName, flatFiles);

    // Wait for files to be committed
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Enable GitHub Pages
    const pages = await this.enableGitHubPages(owner, finalRepoName);

    // Generate the URL
    const pagesUrl = `https://${owner}.github.io/${finalRepoName}/`;

    return {
      repository: repo,
      pages,
      url: pagesUrl,
      repoUrl: repo.html_url
    };
  }
}

/**
 * Flatten nested file structure for GitHub API
 */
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
    } else if (typeof value === 'object' && value.contents) {
      result[path] = value.contents;
    }
  }

  return result;
}

// Export singleton instance
export const githubService = new GitHubService();
export default GitHubService;
