# AI Website Generator

An AI-powered web-based platform that allows users to describe a website in natural language, automatically generate the code, preview it live in the browser using WebContainers, and deploy to GitHub Pages with one click.

## Features

### 🎨 AI-Powered Website Generation
- Enter natural language prompts to describe your website
- Automatically generates HTML, CSS, and JavaScript
- Supports multiple website types: portfolios, landing pages, blogs, business sites
- Customizable themes (dark/light) and color schemes

### 🖥️ WebContainer Environment
- Full Node.js runtime in the browser
- File system access and management
- Live dev server for instant preview
- No backend required - everything runs client-side

### 📝 Code Editor
- Syntax highlighting for HTML, CSS, JavaScript, and JSON
- File explorer with tree view
- Real-time editing capabilities
- Save and sync with WebContainer filesystem

### 👁️ Live Preview
- Responsive preview with device toggles (mobile, tablet, desktop)
- Auto-refresh on file changes
- Full-screen mode for detailed viewing

### 🚀 GitHub Pages Deployment
- One-click deployment to GitHub Pages
- Automatic repository creation
- GitHub Pages configuration
- Get your live URL instantly

### 📦 Export Options
- Download project as ZIP file
- Ready-to-deploy static files

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Modern browser with WebContainer support (Chrome, Edge, or other Chromium-based browsers)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/automatic-website-generator.git
cd automatic-website-generator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open http://localhost:3000 in your browser

### Important Notes

**WebContainers require specific headers to function properly.** The Vite configuration includes:
- `Cross-Origin-Embedder-Policy: require-corp`
- `Cross-Origin-Opener-Policy: same-origin`

These are automatically configured in the development server.

## Usage

### Generating a Website

1. Enter a descriptive prompt in the input field, for example:
   - "Create a personal portfolio with dark theme and contact form"
   - "Build a SaaS landing page with pricing section and testimonials"
   - "Make a tech blog with newsletter subscription"

2. Click **Generate Website** or use one of the pre-built templates

3. Wait for the generation to complete (usually < 5 seconds)

4. View your website in the Preview tab

### Editing Files

1. Select a file from the Explorer panel
2. Edit the code in the Code Editor
3. Press `Ctrl+S` or click Save to update
4. Changes are reflected in the preview

### Deploying to GitHub Pages

1. Click **Sign in with GitHub** and provide your Personal Access Token
2. Go to the Deploy tab
3. Enter a repository name
4. Click **Deploy to GitHub Pages**
5. Your site will be live at `{username}.github.io/{repo-name}`

## Architecture

```
src/
├── components/
│   ├── Header.jsx          # Top navigation bar
│   ├── PromptInput.jsx     # AI prompt input with templates
│   ├── FileExplorer.jsx    # File tree sidebar
│   ├── CodeEditor.jsx      # Syntax-highlighted code editor
│   ├── Terminal.jsx        # XTerm.js terminal emulator
│   ├── Preview.jsx         # Live website preview
│   ├── DeployPanel.jsx     # GitHub deployment UI
│   └── UI.jsx              # Reusable UI components
├── context/
│   └── AppContext.jsx      # Global state management
├── lib/
│   ├── webcontainer.js     # WebContainer API wrapper
│   ├── generator.js        # Website generation logic
│   ├── github.js           # GitHub API integration
│   └── templates.js        # Pre-built website templates
├── styles/
│   └── index.css           # Tailwind + custom styles
├── App.jsx                 # Main application component
└── main.jsx                # Entry point
```

## Tech Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Runtime**: WebContainers (Node.js in browser)
- **Terminal**: XTerm.js
- **Icons**: Lucide React
- **Syntax Highlighting**: Highlight.js
- **Code Export**: JSZip
- **Deployment**: GitHub REST API

## GitHub Authentication

For security reasons, GitHub OAuth requires a server-side component to exchange the authorization code for an access token. This project supports two methods:

1. **Personal Access Token (PAT)** - For development/testing:
   - Create a PAT at https://github.com/settings/tokens
   - Required scopes: `repo`, `user`
   - Enter the token when prompted

2. **OAuth Flow** - For production:
   - Set up a GitHub OAuth App
   - Configure a serverless function to handle token exchange
   - Update `GITHUB_CONFIG` in `src/lib/github.js`

## Security Considerations

- All code execution happens in isolated WebContainers
- No user data is sent to external servers (except GitHub for deployment)
- GitHub tokens are stored in localStorage (consider more secure alternatives for production)
- All external requests are made directly from the browser

## Browser Support

WebContainers currently support:
- ✅ Google Chrome
- ✅ Microsoft Edge  
- ✅ Other Chromium-based browsers
- ❌ Firefox (limited support)
- ❌ Safari (not supported)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- [WebContainers](https://webcontainers.io/) by StackBlitz
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [XTerm.js](https://xtermjs.org/)