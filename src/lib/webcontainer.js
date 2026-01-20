/**
 * WebContainer Manager
 * Handles the WebContainer lifecycle, file system operations, and dev server
 */

import { WebContainer } from '@webcontainer/api';

class WebContainerManager {
  constructor() {
    this.instance = null;
    this.serverUrl = null;
    this.serverProcess = null;
    this.isBooting = false;
    this.isReady = false;
    this.listeners = new Map();
  }

  /**
   * Boot the WebContainer instance
   */
  async boot() {
    if (this.instance) {
      return this.instance;
    }

    if (this.isBooting) {
      // Wait for existing boot to complete
      return new Promise((resolve) => {
        const checkReady = setInterval(() => {
          if (this.isReady) {
            clearInterval(checkReady);
            resolve(this.instance);
          }
        }, 100);
      });
    }

    this.isBooting = true;
    this.emit('status', { status: 'booting', message: 'Starting WebContainer...' });

    try {
      this.instance = await WebContainer.boot();
      this.isReady = true;
      this.isBooting = false;
      
      // Listen for server-ready events
      this.instance.on('server-ready', (port, url) => {
        this.serverUrl = url;
        this.emit('server-ready', { port, url });
      });

      // Listen for errors
      this.instance.on('error', (error) => {
        this.emit('error', { error: error.message });
      });

      this.emit('status', { status: 'ready', message: 'WebContainer ready' });
      return this.instance;
    } catch (error) {
      this.isBooting = false;
      this.emit('error', { error: error.message });
      throw error;
    }
  }

  /**
   * Write files to the WebContainer filesystem
   */
  async writeFiles(files) {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    this.emit('status', { status: 'writing', message: 'Writing files...' });

    try {
      await this.instance.mount(files);
      this.emit('files-written', { count: Object.keys(files).length });
      return true;
    } catch (error) {
      this.emit('error', { error: error.message });
      throw error;
    }
  }

  /**
   * Write a single file
   */
  async writeFile(path, contents) {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.instance.fs.writeFile(path, contents);
      this.emit('file-written', { path });
      return true;
    } catch (error) {
      this.emit('error', { error: error.message });
      throw error;
    }
  }

  /**
   * Read a file from the filesystem
   */
  async readFile(path) {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      const contents = await this.instance.fs.readFile(path, 'utf-8');
      return contents;
    } catch (error) {
      this.emit('error', { error: error.message });
      throw error;
    }
  }

  /**
   * List directory contents
   */
  async readDir(path = '/') {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      const entries = await this.instance.fs.readdir(path, { withFileTypes: true });
      return entries.map(entry => ({
        name: entry.name,
        isDirectory: entry.isDirectory(),
        isFile: entry.isFile(),
        path: path === '/' ? `/${entry.name}` : `${path}/${entry.name}`
      }));
    } catch (error) {
      return [];
    }
  }

  /**
   * Create a directory
   */
  async mkdir(path) {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.instance.fs.mkdir(path, { recursive: true });
      return true;
    } catch (error) {
      this.emit('error', { error: error.message });
      throw error;
    }
  }

  /**
   * Delete a file or directory
   */
  async remove(path) {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    try {
      await this.instance.fs.rm(path, { recursive: true });
      this.emit('file-deleted', { path });
      return true;
    } catch (error) {
      this.emit('error', { error: error.message });
      throw error;
    }
  }

  /**
   * Run a command in the WebContainer
   */
  async spawn(command, args = [], options = {}) {
    if (!this.instance) {
      throw new Error('WebContainer not initialized');
    }

    const process = await this.instance.spawn(command, args, options);

    if (options.onOutput) {
      process.output.pipeTo(new WritableStream({
        write(data) {
          options.onOutput(data);
        }
      }));
    }

    return process;
  }

  /**
   * Install npm dependencies
   */
  async installDependencies(onOutput) {
    this.emit('status', { status: 'installing', message: 'Installing dependencies...' });

    const process = await this.spawn('npm', ['install'], {
      onOutput: (data) => {
        this.emit('terminal-output', { data });
        if (onOutput) onOutput(data);
      }
    });

    const exitCode = await process.exit;

    if (exitCode !== 0) {
      throw new Error(`npm install failed with exit code ${exitCode}`);
    }

    this.emit('status', { status: 'installed', message: 'Dependencies installed' });
    return true;
  }

  /**
   * Start a development server
   */
  async startDevServer(command = 'npm', args = ['run', 'dev'], onOutput) {
    if (this.serverProcess) {
      await this.stopDevServer();
    }

    this.emit('status', { status: 'starting', message: 'Starting dev server...' });

    this.serverProcess = await this.spawn(command, args, {
      onOutput: (data) => {
        this.emit('terminal-output', { data });
        if (onOutput) onOutput(data);
      }
    });

    return new Promise((resolve) => {
      const onServerReady = ({ url }) => {
        this.off('server-ready', onServerReady);
        resolve(url);
      };
      this.on('server-ready', onServerReady);

      // Fallback timeout
      setTimeout(() => {
        this.off('server-ready', onServerReady);
        resolve(this.serverUrl);
      }, 10000);
    });
  }

  /**
   * Start a simple static file server
   */
  async startStaticServer(onOutput) {
    // Create a simple static server using a basic HTTP server
    const serverCode = `
const http = require('http');
const fs = require('fs');
const path = require('path');

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let filePath = '.' + (req.url === '/' ? '/index.html' : req.url);
  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || 'text/plain';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        fs.readFile('./index.html', (err2, content2) => {
          if (err2) {
            res.writeHead(404);
            res.end('Not Found');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(content2);
          }
        });
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
`;

    await this.writeFile('/server.js', serverCode);
    return this.startDevServer('node', ['server.js'], onOutput);
  }

  /**
   * Stop the development server
   */
  async stopDevServer() {
    if (this.serverProcess) {
      this.serverProcess.kill();
      this.serverProcess = null;
      this.serverUrl = null;
      this.emit('server-stopped', {});
    }
  }

  /**
   * Get the current server URL
   */
  getServerUrl() {
    return this.serverUrl;
  }

  /**
   * Get file tree structure
   */
  async getFileTree(path = '/', depth = 3) {
    if (depth === 0) return [];

    const entries = await this.readDir(path);
    const tree = [];

    for (const entry of entries) {
      const node = {
        name: entry.name,
        path: entry.path,
        isDirectory: entry.isDirectory,
        children: []
      };

      if (entry.isDirectory && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
        node.children = await this.getFileTree(entry.path, depth - 1);
      }

      tree.push(node);
    }

    // Sort: directories first, then files, alphabetically
    return tree.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name);
    });
  }

  /**
   * Event handling
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }

  /**
   * Cleanup
   */
  async teardown() {
    await this.stopDevServer();
    this.instance = null;
    this.isReady = false;
    this.listeners.clear();
  }
}

// Export singleton instance
export const webContainerManager = new WebContainerManager();
export default WebContainerManager;
