/**
 * Website Generator
 * Converts natural language prompts into website code
 */

import { templates, getTemplateById } from './templates';

/**
 * Parse user prompt to extract website requirements
 */
export function parsePrompt(prompt) {
  const promptLower = prompt.toLowerCase();
  
  // Detect website type
  const types = {
    portfolio: ['portfolio', 'personal site', 'resume', 'cv', 'about me'],
    landing: ['landing', 'product', 'startup', 'saas', 'app'],
    blog: ['blog', 'article', 'news', 'journal'],
    ecommerce: ['shop', 'store', 'ecommerce', 'e-commerce', 'product catalog'],
    documentation: ['docs', 'documentation', 'wiki', 'guide'],
    dashboard: ['dashboard', 'admin', 'analytics', 'panel'],
    business: ['business', 'company', 'corporate', 'agency'],
  };

  let websiteType = 'landing'; // default
  for (const [type, keywords] of Object.entries(types)) {
    if (keywords.some(kw => promptLower.includes(kw))) {
      websiteType = type;
      break;
    }
  }

  // Detect theme
  const isDark = promptLower.includes('dark') || promptLower.includes('night');
  const isLight = promptLower.includes('light') || promptLower.includes('bright') || promptLower.includes('white');
  const theme = isDark ? 'dark' : isLight ? 'light' : 'dark'; // default to dark

  // Detect color scheme
  const colors = {
    blue: ['blue', 'ocean', 'sky', 'marine'],
    green: ['green', 'nature', 'eco', 'forest'],
    purple: ['purple', 'violet', 'grape'],
    red: ['red', 'ruby', 'crimson'],
    orange: ['orange', 'sunset', 'amber'],
    pink: ['pink', 'rose', 'magenta'],
    teal: ['teal', 'cyan', 'aqua'],
  };

  let primaryColor = 'blue'; // default
  for (const [color, keywords] of Object.entries(colors)) {
    if (keywords.some(kw => promptLower.includes(kw))) {
      primaryColor = color;
      break;
    }
  }

  // Detect features
  const features = {
    animations: ['animated', 'animation', 'motion', 'dynamic', 'interactive'],
    contactForm: ['contact', 'form', 'message', 'email'],
    gallery: ['gallery', 'photos', 'images', 'pictures'],
    testimonials: ['testimonial', 'review', 'feedback', 'quotes'],
    pricing: ['pricing', 'plans', 'subscription'],
    newsletter: ['newsletter', 'subscribe', 'mailing'],
    socialMedia: ['social', 'twitter', 'facebook', 'instagram', 'linkedin'],
  };

  const detectedFeatures = [];
  for (const [feature, keywords] of Object.entries(features)) {
    if (keywords.some(kw => promptLower.includes(kw))) {
      detectedFeatures.push(feature);
    }
  }

  // Extract potential title/name
  const nameMatch = prompt.match(/(?:called|named|for|titled)\s+["']?([^"'\n,]+)["']?/i);
  const title = nameMatch ? nameMatch[1].trim() : null;

  // Detect framework preference
  const useReact = promptLower.includes('react');
  const useVue = promptLower.includes('vue');
  const useVanilla = promptLower.includes('vanilla') || promptLower.includes('html') || promptLower.includes('simple');
  
  let framework = 'vanilla';
  if (useReact) framework = 'react';
  else if (useVue) framework = 'vue';

  return {
    type: websiteType,
    theme,
    primaryColor,
    features: detectedFeatures,
    title,
    framework,
    originalPrompt: prompt
  };
}

/**
 * Color palettes for different themes
 */
const colorPalettes = {
  blue: {
    primary: '#3b82f6',
    primaryDark: '#2563eb',
    primaryLight: '#60a5fa',
    accent: '#0ea5e9'
  },
  green: {
    primary: '#22c55e',
    primaryDark: '#16a34a',
    primaryLight: '#4ade80',
    accent: '#10b981'
  },
  purple: {
    primary: '#8b5cf6',
    primaryDark: '#7c3aed',
    primaryLight: '#a78bfa',
    accent: '#a855f7'
  },
  red: {
    primary: '#ef4444',
    primaryDark: '#dc2626',
    primaryLight: '#f87171',
    accent: '#f43f5e'
  },
  orange: {
    primary: '#f97316',
    primaryDark: '#ea580c',
    primaryLight: '#fb923c',
    accent: '#f59e0b'
  },
  pink: {
    primary: '#ec4899',
    primaryDark: '#db2777',
    primaryLight: '#f472b6',
    accent: '#e879f9'
  },
  teal: {
    primary: '#14b8a6',
    primaryDark: '#0d9488',
    primaryLight: '#2dd4bf',
    accent: '#06b6d4'
  }
};

/**
 * Generate website files based on parsed requirements
 */
export function generateWebsite(requirements) {
  const { type, theme, primaryColor, features, title, framework } = requirements;
  const colors = colorPalettes[primaryColor] || colorPalettes.blue;
  const siteName = title || getSiteNameByType(type);

  if (framework === 'vanilla') {
    return generateVanillaWebsite(type, theme, colors, features, siteName);
  } else if (framework === 'react') {
    return generateReactWebsite(type, theme, colors, features, siteName);
  }

  return generateVanillaWebsite(type, theme, colors, features, siteName);
}

function getSiteNameByType(type) {
  const names = {
    portfolio: 'My Portfolio',
    landing: 'Awesome Product',
    blog: 'My Blog',
    ecommerce: 'My Shop',
    documentation: 'Documentation',
    dashboard: 'Dashboard',
    business: 'Our Company'
  };
  return names[type] || 'My Website';
}

/**
 * Generate a vanilla HTML/CSS/JS website
 */
function generateVanillaWebsite(type, theme, colors, features, siteName) {
  const isDark = theme === 'dark';
  
  const bgColor = isDark ? '#0f172a' : '#ffffff';
  const bgSecondary = isDark ? '#1e293b' : '#f8fafc';
  const textColor = isDark ? '#f1f5f9' : '#1e293b';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const borderColor = isDark ? '#334155' : '#e2e8f0';

  // Generate HTML based on type
  const html = generateHTML(type, siteName, features, isDark, colors);
  const css = generateCSS(type, colors, bgColor, bgSecondary, textColor, textSecondary, borderColor, features, isDark);
  const js = generateJS(type, features);

  return {
    'index.html': { file: { contents: html } },
    'style.css': { file: { contents: css } },
    'script.js': { file: { contents: js } },
    'package.json': {
      file: {
        contents: JSON.stringify({
          name: siteName.toLowerCase().replace(/\s+/g, '-'),
          version: '1.0.0',
          description: `Generated website: ${siteName}`,
          scripts: {
            dev: 'node server.js'
          }
        }, null, 2)
      }
    }
  };
}

/**
 * Generate HTML content
 */
function generateHTML(type, siteName, features, isDark, colors) {
  const themeClass = isDark ? 'dark' : 'light';
  
  let sectionsHTML = '';
  
  switch (type) {
    case 'portfolio':
      sectionsHTML = generatePortfolioSections(siteName, features, colors);
      break;
    case 'landing':
      sectionsHTML = generateLandingSections(siteName, features, colors);
      break;
    case 'blog':
      sectionsHTML = generateBlogSections(siteName, features, colors);
      break;
    case 'business':
      sectionsHTML = generateBusinessSections(siteName, features, colors);
      break;
    default:
      sectionsHTML = generateLandingSections(siteName, features, colors);
  }

  return `<!DOCTYPE html>
<html lang="en" class="${themeClass}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${siteName} - Built with AI Website Generator">
    <title>${siteName}</title>
    <link rel="stylesheet" href="style.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body>
    <header class="header">
        <nav class="nav container">
            <a href="#" class="logo">${siteName}</a>
            <button class="nav-toggle" aria-label="Toggle navigation">
                <span></span>
                <span></span>
                <span></span>
            </button>
            <ul class="nav-menu">
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#services">Services</a></li>
                ${features.includes('contactForm') ? '<li><a href="#contact">Contact</a></li>' : ''}
            </ul>
        </nav>
    </header>

    <main>
        ${sectionsHTML}
    </main>

    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-brand">
                    <a href="#" class="logo">${siteName}</a>
                    <p>Built with ❤️ using AI Website Generator</p>
                </div>
                ${features.includes('socialMedia') ? `
                <div class="footer-social">
                    <a href="#" aria-label="Twitter">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                    </a>
                    <a href="#" aria-label="GitHub">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                    </a>
                    <a href="#" aria-label="LinkedIn">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                    </a>
                </div>
                ` : ''}
            </div>
            <div class="footer-bottom">
                <p>&copy; ${new Date().getFullYear()} ${siteName}. All rights reserved.</p>
            </div>
        </div>
    </footer>

    <script src="script.js"></script>
</body>
</html>`;
}

function generatePortfolioSections(siteName, features, colors) {
  return `
        <section id="home" class="hero">
            <div class="container hero-content">
                <div class="hero-text">
                    <span class="hero-badge">Welcome to my portfolio</span>
                    <h1>Hi, I'm <span class="gradient-text">${siteName.replace('Portfolio', '').trim() || 'Developer'}</span></h1>
                    <p class="hero-description">A passionate developer crafting beautiful digital experiences. I specialize in building modern web applications with clean code and intuitive design.</p>
                    <div class="hero-buttons">
                        <a href="#projects" class="btn btn-primary">View My Work</a>
                        <a href="#contact" class="btn btn-secondary">Get In Touch</a>
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="hero-image-container">
                        <div class="hero-shape"></div>
                        <div class="hero-dots"></div>
                    </div>
                </div>
            </div>
        </section>

        <section id="about" class="section">
            <div class="container">
                <h2 class="section-title">About Me</h2>
                <div class="about-grid">
                    <div class="about-content">
                        <p>I'm a creative developer with a passion for building things that live on the internet. I develop exceptional websites and web apps that provide intuitive, pixel-perfect user interfaces with efficient and modern backends.</p>
                        <div class="skills">
                            <span class="skill-tag">JavaScript</span>
                            <span class="skill-tag">React</span>
                            <span class="skill-tag">Node.js</span>
                            <span class="skill-tag">CSS</span>
                            <span class="skill-tag">TypeScript</span>
                            <span class="skill-tag">Python</span>
                        </div>
                    </div>
                    <div class="about-stats">
                        <div class="stat-card">
                            <span class="stat-number">5+</span>
                            <span class="stat-label">Years Experience</span>
                        </div>
                        <div class="stat-card">
                            <span class="stat-number">50+</span>
                            <span class="stat-label">Projects Completed</span>
                        </div>
                        <div class="stat-card">
                            <span class="stat-number">30+</span>
                            <span class="stat-label">Happy Clients</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section id="services" class="section section-alt">
            <div class="container">
                <h2 class="section-title">What I Do</h2>
                <div class="services-grid">
                    <div class="service-card">
                        <div class="service-icon">🎨</div>
                        <h3>Web Design</h3>
                        <p>Beautiful, modern designs that capture your brand essence and engage your audience.</p>
                    </div>
                    <div class="service-card">
                        <div class="service-icon">💻</div>
                        <h3>Web Development</h3>
                        <p>Custom web applications built with modern technologies and best practices.</p>
                    </div>
                    <div class="service-card">
                        <div class="service-icon">📱</div>
                        <h3>Responsive Design</h3>
                        <p>Websites that look and work perfectly on all devices and screen sizes.</p>
                    </div>
                </div>
            </div>
        </section>

        ${features.includes('contactForm') ? `
        <section id="contact" class="section">
            <div class="container">
                <h2 class="section-title">Get In Touch</h2>
                <div class="contact-wrapper">
                    <form class="contact-form" id="contactForm">
                        <div class="form-group">
                            <label for="name">Name</label>
                            <input type="text" id="name" name="name" placeholder="Your name" required>
                        </div>
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" name="email" placeholder="your@email.com" required>
                        </div>
                        <div class="form-group">
                            <label for="message">Message</label>
                            <textarea id="message" name="message" placeholder="Your message..." rows="5" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Send Message</button>
                    </form>
                </div>
            </div>
        </section>
        ` : ''}
    `;
}

function generateLandingSections(siteName, features, colors) {
  return `
        <section id="home" class="hero">
            <div class="container hero-content">
                <div class="hero-text">
                    <span class="hero-badge">✨ Now Available</span>
                    <h1>Build Something <span class="gradient-text">Amazing</span> Today</h1>
                    <p class="hero-description">Transform your ideas into reality with our powerful platform. Fast, reliable, and built for modern teams who want to ship great products.</p>
                    <div class="hero-buttons">
                        <a href="#features" class="btn btn-primary">Get Started Free</a>
                        <a href="#demo" class="btn btn-secondary">Watch Demo</a>
                    </div>
                    <div class="hero-stats-inline">
                        <div class="hero-stat">
                            <strong>10K+</strong>
                            <span>Users</span>
                        </div>
                        <div class="hero-stat">
                            <strong>99.9%</strong>
                            <span>Uptime</span>
                        </div>
                        <div class="hero-stat">
                            <strong>24/7</strong>
                            <span>Support</span>
                        </div>
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="hero-image-container">
                        <div class="hero-mockup">
                            <div class="mockup-header">
                                <span></span><span></span><span></span>
                            </div>
                            <div class="mockup-content">
                                <div class="mockup-line short"></div>
                                <div class="mockup-line"></div>
                                <div class="mockup-line medium"></div>
                                <div class="mockup-box"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section id="about" class="section section-alt">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">Why Choose Us</span>
                    <h2 class="section-title">Everything you need to succeed</h2>
                    <p class="section-description">We provide all the tools and features you need to build, launch, and grow your product.</p>
                </div>
                <div class="features-grid">
                    <div class="feature-card">
                        <div class="feature-icon">🚀</div>
                        <h3>Lightning Fast</h3>
                        <p>Optimized for speed and performance. Your users will love the experience.</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🔒</div>
                        <h3>Secure by Default</h3>
                        <p>Enterprise-grade security to keep your data safe and protected.</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">📊</div>
                        <h3>Analytics Built-in</h3>
                        <p>Track everything with our powerful analytics dashboard.</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🎯</div>
                        <h3>Easy Integration</h3>
                        <p>Connect with your favorite tools in just a few clicks.</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">💡</div>
                        <h3>Smart Automation</h3>
                        <p>Automate repetitive tasks and focus on what matters.</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🌍</div>
                        <h3>Global Scale</h3>
                        <p>Built to scale with your business, from startup to enterprise.</p>
                    </div>
                </div>
            </div>
        </section>

        <section id="services" class="section">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">How It Works</span>
                    <h2 class="section-title">Get started in minutes</h2>
                </div>
                <div class="steps-grid">
                    <div class="step-card">
                        <div class="step-number">1</div>
                        <h3>Sign Up</h3>
                        <p>Create your free account in seconds. No credit card required.</p>
                    </div>
                    <div class="step-card">
                        <div class="step-number">2</div>
                        <h3>Configure</h3>
                        <p>Set up your workspace and invite your team members.</p>
                    </div>
                    <div class="step-card">
                        <div class="step-number">3</div>
                        <h3>Launch</h3>
                        <p>Start building and ship your product to the world.</p>
                    </div>
                </div>
            </div>
        </section>

        ${features.includes('pricing') ? `
        <section id="pricing" class="section section-alt">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">Pricing</span>
                    <h2 class="section-title">Simple, transparent pricing</h2>
                </div>
                <div class="pricing-grid">
                    <div class="pricing-card">
                        <h3>Starter</h3>
                        <div class="price"><span class="currency">$</span>0<span class="period">/mo</span></div>
                        <ul class="pricing-features">
                            <li>✓ Up to 3 projects</li>
                            <li>✓ Basic analytics</li>
                            <li>✓ Community support</li>
                        </ul>
                        <a href="#" class="btn btn-secondary btn-block">Get Started</a>
                    </div>
                    <div class="pricing-card featured">
                        <span class="pricing-badge">Popular</span>
                        <h3>Pro</h3>
                        <div class="price"><span class="currency">$</span>29<span class="period">/mo</span></div>
                        <ul class="pricing-features">
                            <li>✓ Unlimited projects</li>
                            <li>✓ Advanced analytics</li>
                            <li>✓ Priority support</li>
                            <li>✓ Custom domain</li>
                        </ul>
                        <a href="#" class="btn btn-primary btn-block">Get Started</a>
                    </div>
                    <div class="pricing-card">
                        <h3>Enterprise</h3>
                        <div class="price"><span class="currency">$</span>99<span class="period">/mo</span></div>
                        <ul class="pricing-features">
                            <li>✓ Everything in Pro</li>
                            <li>✓ SSO & SAML</li>
                            <li>✓ Dedicated support</li>
                            <li>✓ SLA guarantee</li>
                        </ul>
                        <a href="#" class="btn btn-secondary btn-block">Contact Sales</a>
                    </div>
                </div>
            </div>
        </section>
        ` : ''}

        ${features.includes('testimonials') ? `
        <section id="testimonials" class="section">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">Testimonials</span>
                    <h2 class="section-title">Loved by thousands</h2>
                </div>
                <div class="testimonials-grid">
                    <div class="testimonial-card">
                        <p>"This platform has completely transformed how we build products. Incredible experience!"</p>
                        <div class="testimonial-author">
                            <div class="author-avatar">JD</div>
                            <div>
                                <strong>John Doe</strong>
                                <span>CEO, TechCorp</span>
                            </div>
                        </div>
                    </div>
                    <div class="testimonial-card">
                        <p>"The best decision we made was switching to this platform. Our productivity doubled!"</p>
                        <div class="testimonial-author">
                            <div class="author-avatar">AS</div>
                            <div>
                                <strong>Alice Smith</strong>
                                <span>CTO, StartupXYZ</span>
                            </div>
                        </div>
                    </div>
                    <div class="testimonial-card">
                        <p>"Amazing support team and a product that just works. Highly recommended!"</p>
                        <div class="testimonial-author">
                            <div class="author-avatar">BJ</div>
                            <div>
                                <strong>Bob Johnson</strong>
                                <span>Developer, Agency</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        ` : ''}

        ${features.includes('contactForm') ? `
        <section id="contact" class="section section-alt">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">Contact</span>
                    <h2 class="section-title">Get in touch</h2>
                    <p class="section-description">Have questions? We'd love to hear from you.</p>
                </div>
                <div class="contact-wrapper">
                    <form class="contact-form" id="contactForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="name">Name</label>
                                <input type="text" id="name" name="name" placeholder="Your name" required>
                            </div>
                            <div class="form-group">
                                <label for="email">Email</label>
                                <input type="email" id="email" name="email" placeholder="your@email.com" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="message">Message</label>
                            <textarea id="message" name="message" placeholder="Your message..." rows="5" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Send Message</button>
                    </form>
                </div>
            </div>
        </section>
        ` : ''}

        <section class="section cta-section">
            <div class="container">
                <div class="cta-content">
                    <h2>Ready to get started?</h2>
                    <p>Join thousands of satisfied customers building amazing products.</p>
                    <a href="#" class="btn btn-primary btn-lg">Start Free Trial</a>
                </div>
            </div>
        </section>
    `;
}

function generateBlogSections(siteName, features, colors) {
  return `
        <section id="home" class="hero hero-blog">
            <div class="container">
                <h1>Welcome to <span class="gradient-text">${siteName}</span></h1>
                <p class="hero-description">Thoughts, stories and ideas about technology, design, and life.</p>
            </div>
        </section>

        <section id="posts" class="section">
            <div class="container">
                <div class="blog-grid">
                    <article class="blog-card featured">
                        <div class="blog-image">
                            <div class="blog-image-placeholder"></div>
                        </div>
                        <div class="blog-content">
                            <span class="blog-category">Featured</span>
                            <h2><a href="#">The Future of Web Development in 2026</a></h2>
                            <p>Exploring the latest trends and technologies that are shaping the future of web development...</p>
                            <div class="blog-meta">
                                <span>Jan 15, 2026</span>
                                <span>•</span>
                                <span>5 min read</span>
                            </div>
                        </div>
                    </article>
                    <article class="blog-card">
                        <div class="blog-image">
                            <div class="blog-image-placeholder"></div>
                        </div>
                        <div class="blog-content">
                            <span class="blog-category">Technology</span>
                            <h3><a href="#">Getting Started with AI</a></h3>
                            <p>A beginner's guide to understanding artificial intelligence...</p>
                            <div class="blog-meta">
                                <span>Jan 10, 2026</span>
                                <span>•</span>
                                <span>3 min read</span>
                            </div>
                        </div>
                    </article>
                    <article class="blog-card">
                        <div class="blog-image">
                            <div class="blog-image-placeholder"></div>
                        </div>
                        <div class="blog-content">
                            <span class="blog-category">Design</span>
                            <h3><a href="#">UI Design Best Practices</a></h3>
                            <p>Learn the essential principles of great user interface design...</p>
                            <div class="blog-meta">
                                <span>Jan 5, 2026</span>
                                <span>•</span>
                                <span>4 min read</span>
                            </div>
                        </div>
                    </article>
                </div>
            </div>
        </section>

        ${features.includes('newsletter') ? `
        <section class="section section-alt">
            <div class="container">
                <div class="newsletter-card">
                    <h2>Subscribe to the newsletter</h2>
                    <p>Get the latest posts delivered right to your inbox.</p>
                    <form class="newsletter-form">
                        <input type="email" placeholder="Enter your email" required>
                        <button type="submit" class="btn btn-primary">Subscribe</button>
                    </form>
                </div>
            </div>
        </section>
        ` : ''}
    `;
}

function generateBusinessSections(siteName, features, colors) {
  return `
        <section id="home" class="hero">
            <div class="container hero-content">
                <div class="hero-text">
                    <h1>Growing Businesses Through <span class="gradient-text">Innovation</span></h1>
                    <p class="hero-description">We help companies transform their digital presence and achieve remarkable growth through strategic solutions and cutting-edge technology.</p>
                    <div class="hero-buttons">
                        <a href="#services" class="btn btn-primary">Our Services</a>
                        <a href="#contact" class="btn btn-secondary">Contact Us</a>
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="hero-image-container">
                        <div class="hero-shape"></div>
                    </div>
                </div>
            </div>
        </section>

        <section id="about" class="section">
            <div class="container">
                <div class="about-company">
                    <div class="about-text">
                        <span class="section-badge">About Us</span>
                        <h2>We've been helping businesses grow since 2015</h2>
                        <p>With over a decade of experience, we've helped hundreds of companies achieve their goals through innovative solutions and dedicated partnership.</p>
                        <div class="about-stats-grid">
                            <div class="stat-item">
                                <span class="stat-number">200+</span>
                                <span class="stat-label">Clients</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">500+</span>
                                <span class="stat-label">Projects</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">50+</span>
                                <span class="stat-label">Team Members</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section id="services" class="section section-alt">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">Services</span>
                    <h2 class="section-title">What we offer</h2>
                </div>
                <div class="services-grid">
                    <div class="service-card">
                        <div class="service-icon">📈</div>
                        <h3>Digital Strategy</h3>
                        <p>Comprehensive digital strategies tailored to your business objectives and market position.</p>
                    </div>
                    <div class="service-card">
                        <div class="service-icon">🎨</div>
                        <h3>Brand Design</h3>
                        <p>Create a memorable brand identity that resonates with your target audience.</p>
                    </div>
                    <div class="service-card">
                        <div class="service-icon">💻</div>
                        <h3>Web Development</h3>
                        <p>Custom web solutions that drive engagement and deliver results.</p>
                    </div>
                    <div class="service-card">
                        <div class="service-icon">📊</div>
                        <h3>Analytics</h3>
                        <p>Data-driven insights to optimize your digital performance.</p>
                    </div>
                </div>
            </div>
        </section>

        ${features.includes('contactForm') ? `
        <section id="contact" class="section">
            <div class="container">
                <div class="section-header">
                    <span class="section-badge">Contact</span>
                    <h2 class="section-title">Let's work together</h2>
                </div>
                <div class="contact-wrapper">
                    <form class="contact-form" id="contactForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="name">Name</label>
                                <input type="text" id="name" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="email">Email</label>
                                <input type="email" id="email" name="email" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="company">Company</label>
                            <input type="text" id="company" name="company">
                        </div>
                        <div class="form-group">
                            <label for="message">Message</label>
                            <textarea id="message" name="message" rows="5" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Send Message</button>
                    </form>
                </div>
            </div>
        </section>
        ` : ''}
    `;
}

/**
 * Generate CSS content
 */
function generateCSS(type, colors, bgColor, bgSecondary, textColor, textSecondary, borderColor, features, isDark) {
  return `/* Base Reset & Variables */
:root {
    --primary: ${colors.primary};
    --primary-dark: ${colors.primaryDark};
    --primary-light: ${colors.primaryLight};
    --accent: ${colors.accent};
    --bg: ${bgColor};
    --bg-secondary: ${bgSecondary};
    --text: ${textColor};
    --text-secondary: ${textSecondary};
    --border: ${borderColor};
    --radius: 12px;
    --radius-lg: 20px;
    --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --shadow-lg: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    --transition: all 0.3s ease;
}

*, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

html {
    scroll-behavior: smooth;
}

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: var(--bg);
    color: var(--text);
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
}

/* Container */
.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 24px;
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 0.5em;
}

h1 { font-size: clamp(2.5rem, 5vw, 4rem); }
h2 { font-size: clamp(2rem, 4vw, 3rem); }
h3 { font-size: clamp(1.25rem, 2vw, 1.5rem); }

p {
    color: var(--text-secondary);
    margin-bottom: 1rem;
}

a {
    color: var(--primary);
    text-decoration: none;
    transition: var(--transition);
}

a:hover {
    color: var(--primary-light);
}

/* Gradient Text */
.gradient-text {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

/* Buttons */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 28px;
    font-size: 1rem;
    font-weight: 600;
    border-radius: var(--radius);
    border: none;
    cursor: pointer;
    transition: var(--transition);
    text-decoration: none;
}

.btn-primary {
    background: linear-gradient(135deg, var(--primary), var(--primary-dark));
    color: white;
    box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
    color: white;
}

.btn-secondary {
    background: transparent;
    color: var(--text);
    border: 2px solid var(--border);
}

.btn-secondary:hover {
    border-color: var(--primary);
    color: var(--primary);
}

.btn-block {
    width: 100%;
}

.btn-lg {
    padding: 18px 36px;
    font-size: 1.125rem;
}

/* Header & Navigation */
.header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 1000;
    background: ${isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.8)'};
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
}

.nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 72px;
}

.logo {
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--text);
    background: linear-gradient(135deg, var(--primary), var(--accent));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.nav-menu {
    display: flex;
    align-items: center;
    gap: 32px;
    list-style: none;
}

.nav-menu a {
    color: var(--text-secondary);
    font-weight: 500;
    font-size: 0.95rem;
    transition: var(--transition);
}

.nav-menu a:hover {
    color: var(--primary);
}

.nav-toggle {
    display: none;
    flex-direction: column;
    gap: 5px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
}

.nav-toggle span {
    display: block;
    width: 24px;
    height: 2px;
    background: var(--text);
    transition: var(--transition);
}

@media (max-width: 768px) {
    .nav-toggle {
        display: flex;
    }
    
    .nav-menu {
        position: absolute;
        top: 72px;
        left: 0;
        right: 0;
        flex-direction: column;
        background: var(--bg);
        padding: 24px;
        gap: 16px;
        border-bottom: 1px solid var(--border);
        display: none;
    }
    
    .nav-menu.active {
        display: flex;
    }
}

/* Hero Section */
.hero {
    padding: 160px 0 100px;
    min-height: 100vh;
    display: flex;
    align-items: center;
}

.hero-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 60px;
    align-items: center;
}

.hero-text {
    max-width: 600px;
}

.hero-badge {
    display: inline-block;
    padding: 8px 16px;
    background: ${isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
    color: var(--primary);
    border-radius: 50px;
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 24px;
    border: 1px solid ${isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.2)'};
}

.hero-description {
    font-size: 1.25rem;
    color: var(--text-secondary);
    margin: 24px 0 32px;
    line-height: 1.7;
}

.hero-buttons {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
}

.hero-stats-inline {
    display: flex;
    gap: 40px;
    margin-top: 48px;
    padding-top: 32px;
    border-top: 1px solid var(--border);
}

.hero-stat strong {
    display: block;
    font-size: 1.5rem;
    color: var(--text);
}

.hero-stat span {
    font-size: 0.875rem;
    color: var(--text-secondary);
}

.hero-visual {
    display: flex;
    justify-content: center;
    align-items: center;
}

.hero-image-container {
    position: relative;
    width: 100%;
    max-width: 500px;
    aspect-ratio: 1;
}

.hero-shape {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
    opacity: 0.1;
    animation: blob 8s ease-in-out infinite;
}

@keyframes blob {
    0%, 100% { border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%; }
    50% { border-radius: 70% 30% 30% 70% / 70% 70% 30% 30%; }
}

.hero-mockup {
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    overflow: hidden;
    box-shadow: var(--shadow-lg);
    width: 100%;
    max-width: 450px;
}

.mockup-header {
    display: flex;
    gap: 8px;
    padding: 16px;
    border-bottom: 1px solid var(--border);
}

.mockup-header span {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--border);
}

.mockup-header span:first-child { background: #ef4444; }
.mockup-header span:nth-child(2) { background: #f59e0b; }
.mockup-header span:nth-child(3) { background: #22c55e; }

.mockup-content {
    padding: 24px;
}

.mockup-line {
    height: 12px;
    background: var(--border);
    border-radius: 6px;
    margin-bottom: 12px;
}

.mockup-line.short { width: 40%; }
.mockup-line.medium { width: 70%; }

.mockup-box {
    height: 120px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    border-radius: var(--radius);
    margin-top: 24px;
    opacity: 0.2;
}

@media (max-width: 968px) {
    .hero-content {
        grid-template-columns: 1fr;
        text-align: center;
    }
    
    .hero-text {
        max-width: 100%;
    }
    
    .hero-buttons {
        justify-content: center;
    }
    
    .hero-stats-inline {
        justify-content: center;
    }
    
    .hero-visual {
        display: none;
    }
}

/* Sections */
.section {
    padding: 100px 0;
}

.section-alt {
    background: var(--bg-secondary);
}

.section-header {
    text-align: center;
    max-width: 700px;
    margin: 0 auto 60px;
}

.section-badge {
    display: inline-block;
    padding: 6px 14px;
    background: ${isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
    color: var(--primary);
    border-radius: 50px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 16px;
}

.section-title {
    margin-bottom: 16px;
}

.section-description {
    font-size: 1.125rem;
    color: var(--text-secondary);
}

/* Feature Grid */
.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 24px;
}

.feature-card {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 32px;
    transition: var(--transition);
}

.feature-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
    border-color: var(--primary);
}

.feature-icon {
    font-size: 2.5rem;
    margin-bottom: 20px;
}

.feature-card h3 {
    margin-bottom: 12px;
}

.feature-card p {
    margin: 0;
}

/* Services Grid */
.services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
}

.service-card {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 32px;
    text-align: center;
    transition: var(--transition);
}

.service-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
}

.service-icon {
    font-size: 3rem;
    margin-bottom: 20px;
}

/* Steps */
.steps-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 40px;
    counter-reset: step;
}

.step-card {
    text-align: center;
    position: relative;
}

.step-number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    color: white;
    font-size: 1.25rem;
    font-weight: 700;
    border-radius: 50%;
    margin-bottom: 20px;
}

/* About Section */
.about-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 60px;
    align-items: start;
}

.about-content p {
    font-size: 1.125rem;
    margin-bottom: 24px;
}

.skills {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.skill-tag {
    padding: 8px 16px;
    background: ${isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
    color: var(--primary);
    border-radius: 50px;
    font-size: 0.875rem;
    font-weight: 500;
}

.about-stats {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.stat-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 24px;
    text-align: center;
}

.stat-number {
    display: block;
    font-size: 2.5rem;
    font-weight: 800;
    color: var(--primary);
    line-height: 1;
}

.stat-label {
    display: block;
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin-top: 8px;
}

@media (max-width: 768px) {
    .about-grid {
        grid-template-columns: 1fr;
    }
    
    .about-stats {
        flex-direction: row;
        justify-content: center;
        flex-wrap: wrap;
    }
}

/* Pricing */
.pricing-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 24px;
    max-width: 1000px;
    margin: 0 auto;
}

.pricing-card {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 40px 32px;
    text-align: center;
    position: relative;
    transition: var(--transition);
}

.pricing-card.featured {
    border-color: var(--primary);
    transform: scale(1.05);
    box-shadow: 0 25px 50px -12px rgba(59, 130, 246, 0.25);
}

.pricing-badge {
    position: absolute;
    top: -12px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--primary);
    color: white;
    padding: 6px 20px;
    border-radius: 50px;
    font-size: 0.8rem;
    font-weight: 600;
}

.price {
    font-size: 3.5rem;
    font-weight: 800;
    color: var(--text);
    margin: 16px 0;
}

.price .currency {
    font-size: 1.5rem;
    vertical-align: super;
}

.price .period {
    font-size: 1rem;
    color: var(--text-secondary);
    font-weight: 400;
}

.pricing-features {
    list-style: none;
    margin: 32px 0;
    text-align: left;
}

.pricing-features li {
    padding: 12px 0;
    color: var(--text-secondary);
    border-bottom: 1px solid var(--border);
}

.pricing-features li:last-child {
    border: none;
}

/* Testimonials */
.testimonials-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 24px;
}

.testimonial-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 32px;
}

.testimonial-card p {
    font-size: 1.125rem;
    font-style: italic;
    margin-bottom: 24px;
    color: var(--text);
}

.testimonial-author {
    display: flex;
    align-items: center;
    gap: 16px;
}

.author-avatar {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 600;
}

.testimonial-author strong {
    display: block;
    color: var(--text);
}

.testimonial-author span {
    font-size: 0.875rem;
    color: var(--text-secondary);
}

/* Contact Form */
.contact-wrapper {
    max-width: 600px;
    margin: 0 auto;
}

.contact-form {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 40px;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
}

@media (max-width: 600px) {
    .form-row {
        grid-template-columns: 1fr;
    }
}

.form-group {
    margin-bottom: 20px;
}

.form-group label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: var(--text);
}

.form-group input,
.form-group textarea {
    width: 100%;
    padding: 14px 18px;
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text);
    font-size: 1rem;
    font-family: inherit;
    transition: var(--transition);
}

.form-group input:focus,
.form-group textarea:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group textarea {
    resize: vertical;
    min-height: 120px;
}

/* Blog */
.hero-blog {
    min-height: auto;
    padding: 160px 0 60px;
    text-align: center;
}

.blog-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 32px;
}

.blog-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
    transition: var(--transition);
}

.blog-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
}

.blog-card.featured {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: 1fr 1fr;
}

@media (max-width: 768px) {
    .blog-card.featured {
        grid-template-columns: 1fr;
    }
}

.blog-image {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    min-height: 200px;
}

.blog-image-placeholder {
    width: 100%;
    height: 100%;
    min-height: 200px;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    opacity: 0.3;
}

.blog-content {
    padding: 24px;
}

.blog-category {
    display: inline-block;
    padding: 4px 12px;
    background: ${isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)'};
    color: var(--primary);
    border-radius: 50px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    margin-bottom: 12px;
}

.blog-content h2,
.blog-content h3 {
    margin-bottom: 12px;
}

.blog-content h2 a,
.blog-content h3 a {
    color: var(--text);
}

.blog-content h2 a:hover,
.blog-content h3 a:hover {
    color: var(--primary);
}

.blog-meta {
    display: flex;
    gap: 8px;
    color: var(--text-secondary);
    font-size: 0.875rem;
}

/* Newsletter */
.newsletter-card {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    border-radius: var(--radius-lg);
    padding: 60px;
    text-align: center;
    color: white;
}

.newsletter-card h2 {
    color: white;
}

.newsletter-card p {
    color: rgba(255, 255, 255, 0.8);
    margin-bottom: 32px;
}

.newsletter-form {
    display: flex;
    gap: 12px;
    max-width: 500px;
    margin: 0 auto;
}

.newsletter-form input {
    flex: 1;
    padding: 16px 20px;
    border: none;
    border-radius: var(--radius);
    font-size: 1rem;
}

.newsletter-form .btn {
    white-space: nowrap;
}

@media (max-width: 600px) {
    .newsletter-form {
        flex-direction: column;
    }
}

/* CTA Section */
.cta-section {
    background: linear-gradient(135deg, var(--primary), var(--accent));
    text-align: center;
}

.cta-content h2 {
    color: white;
    margin-bottom: 16px;
}

.cta-content p {
    color: rgba(255, 255, 255, 0.8);
    font-size: 1.25rem;
    margin-bottom: 32px;
}

.cta-content .btn-primary {
    background: white;
    color: var(--primary);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
}

.cta-content .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* Footer */
.footer {
    background: var(--bg-secondary);
    border-top: 1px solid var(--border);
    padding: 60px 0 24px;
}

.footer-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 24px;
    margin-bottom: 40px;
}

.footer-brand p {
    margin-top: 12px;
    font-size: 0.875rem;
}

.footer-social {
    display: flex;
    gap: 16px;
}

.footer-social a {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 50%;
    color: var(--text-secondary);
    transition: var(--transition);
}

.footer-social a:hover {
    background: var(--primary);
    border-color: var(--primary);
    color: white;
}

.footer-bottom {
    padding-top: 24px;
    border-top: 1px solid var(--border);
    text-align: center;
}

.footer-bottom p {
    font-size: 0.875rem;
    margin: 0;
}

/* Animations */
@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.hero-text,
.section-header,
.feature-card,
.service-card,
.pricing-card,
.testimonial-card {
    animation: fadeInUp 0.6s ease-out forwards;
}

/* Utility Classes */
.text-center { text-align: center; }
.mb-0 { margin-bottom: 0; }
.mt-4 { margin-top: 1rem; }
.hidden { display: none; }
`;
}

/**
 * Generate JavaScript content
 */
function generateJS(type, features) {
  return `// Website JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });
    
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Header background on scroll
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.boxShadow = 'none';
        }
        
        lastScroll = currentScroll;
    });
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for scroll animations
    document.querySelectorAll('.feature-card, .service-card, .pricing-card, .testimonial-card, .blog-card, .stat-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    ${features.includes('contactForm') ? `
    // Contact Form Handler
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            // Show success message (in production, send to server)
            const btn = this.querySelector('button[type="submit"]');
            const originalText = btn.textContent;
            btn.textContent = 'Message Sent!';
            btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
                this.reset();
            }, 3000);
            
            console.log('Form submitted:', data);
        });
    }
    ` : ''}

    ${features.includes('newsletter') ? `
    // Newsletter Form Handler
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            
            const btn = this.querySelector('button');
            const originalText = btn.textContent;
            btn.textContent = 'Subscribed!';
            
            setTimeout(() => {
                btn.textContent = originalText;
                this.reset();
            }, 3000);
            
            console.log('Newsletter subscription:', email);
        });
    }
    ` : ''}
    
    // Add active class to current navigation item
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        
        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');
            const navLink = document.querySelector('.nav-menu a[href="#' + sectionId + '"]');
            
            if (navLink && scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-menu a').forEach(link => link.classList.remove('active'));
                navLink.classList.add('active');
            }
        });
    });
    
    console.log('Website initialized successfully!');
});
`;
}

/**
 * Generate React-based website
 */
function generateReactWebsite(type, theme, colors, features, siteName) {
  const isDark = theme === 'dark';
  
  return {
    'package.json': {
      file: {
        contents: JSON.stringify({
          name: siteName.toLowerCase().replace(/\s+/g, '-'),
          version: '1.0.0',
          type: 'module',
          scripts: {
            dev: 'vite',
            build: 'vite build',
            preview: 'vite preview'
          },
          dependencies: {
            react: '^18.2.0',
            'react-dom': '^18.2.0'
          },
          devDependencies: {
            '@vitejs/plugin-react': '^4.2.1',
            vite: '^5.0.8'
          }
        }, null, 2)
      }
    },
    'vite.config.js': {
      file: {
        contents: `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`
      }
    },
    'index.html': {
      file: {
        contents: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${siteName}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`
      }
    },
    src: {
      directory: {
        'main.jsx': {
          file: {
            contents: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`
          }
        },
        'App.jsx': {
          file: {
            contents: `import React from 'react'

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <nav className="nav container">
          <a href="#" className="logo">${siteName}</a>
          <ul className="nav-menu">
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </nav>
      </header>
      
      <main>
        <section id="home" className="hero">
          <div className="container">
            <h1>Welcome to <span className="gradient-text">${siteName}</span></h1>
            <p>Built with React and powered by AI</p>
            <button className="btn btn-primary">Get Started</button>
          </div>
        </section>
      </main>
      
      <footer className="footer">
        <div className="container">
          <p>&copy; ${new Date().getFullYear()} ${siteName}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}`
          }
        },
        'index.css': {
          file: {
            contents: `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary: ${colors.primary};
  --bg: ${isDark ? '#0f172a' : '#ffffff'};
  --text: ${isDark ? '#f1f5f9' : '#1e293b'};
  --text-secondary: ${isDark ? '#94a3b8' : '#64748b'};
}

body {
  font-family: 'Inter', sans-serif;
  background: var(--bg);
  color: var(--text);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: ${isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)'};
  backdrop-filter: blur(12px);
  z-index: 100;
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 72px;
}

.logo {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary), #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-decoration: none;
}

.nav-menu {
  display: flex;
  gap: 32px;
  list-style: none;
}

.nav-menu a {
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.3s;
}

.nav-menu a:hover {
  color: var(--primary);
}

.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  text-align: center;
}

.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 24px;
}

.gradient-text {
  background: linear-gradient(135deg, var(--primary), #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero p {
  font-size: 1.25rem;
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.btn {
  padding: 14px 32px;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.btn-primary {
  background: linear-gradient(135deg, var(--primary), #8b5cf6);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 40px rgba(59, 130, 246, 0.4);
}

.footer {
  padding: 40px 0;
  text-align: center;
  border-top: 1px solid ${isDark ? '#334155' : '#e2e8f0'};
}

.footer p {
  color: var(--text-secondary);
}`
          }
        }
      }
    }
  };
}

export { colorPalettes };

