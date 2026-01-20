/**
 * Website Templates
 * Pre-built templates for quick website generation
 */

export const templates = [
  {
    id: 'portfolio-dark',
    name: 'Modern Portfolio',
    description: 'A sleek dark-themed portfolio for developers and designers',
    category: 'portfolio',
    theme: 'dark',
    preview: '🎨',
    features: ['animations', 'contactForm', 'socialMedia'],
    prompt: 'Create a modern dark portfolio website with animations and contact form'
  },
  {
    id: 'portfolio-minimal',
    name: 'Minimal Portfolio',
    description: 'Clean and minimal portfolio with focus on content',
    category: 'portfolio',
    theme: 'light',
    preview: '✨',
    features: ['contactForm'],
    prompt: 'Create a minimal light portfolio website with clean design'
  },
  {
    id: 'landing-saas',
    name: 'SaaS Landing Page',
    description: 'Modern landing page for SaaS products',
    category: 'landing',
    theme: 'dark',
    preview: '🚀',
    features: ['pricing', 'testimonials', 'contactForm'],
    prompt: 'Create a SaaS landing page with pricing section and testimonials'
  },
  {
    id: 'landing-startup',
    name: 'Startup Landing',
    description: 'Bold landing page for startups',
    category: 'landing',
    theme: 'dark',
    preview: '💡',
    features: ['animations', 'newsletter'],
    prompt: 'Create a startup landing page with bold design and newsletter signup'
  },
  {
    id: 'blog-personal',
    name: 'Personal Blog',
    description: 'Clean blog template for personal writing',
    category: 'blog',
    theme: 'light',
    preview: '📝',
    features: ['newsletter'],
    prompt: 'Create a personal blog with newsletter subscription'
  },
  {
    id: 'blog-tech',
    name: 'Tech Blog',
    description: 'Dark-themed blog for tech content',
    category: 'blog',
    theme: 'dark',
    preview: '💻',
    features: ['newsletter', 'socialMedia'],
    prompt: 'Create a tech blog with dark theme and social media links'
  },
  {
    id: 'business-corporate',
    name: 'Corporate Business',
    description: 'Professional website for businesses',
    category: 'business',
    theme: 'light',
    preview: '🏢',
    features: ['contactForm', 'testimonials'],
    prompt: 'Create a corporate business website with contact form and testimonials'
  },
  {
    id: 'business-agency',
    name: 'Creative Agency',
    description: 'Bold design for creative agencies',
    category: 'business',
    theme: 'dark',
    preview: '🎯',
    features: ['gallery', 'contactForm', 'animations'],
    prompt: 'Create a creative agency website with portfolio gallery'
  }
];

export const categories = [
  { id: 'all', name: 'All Templates', icon: '📦' },
  { id: 'portfolio', name: 'Portfolio', icon: '🎨' },
  { id: 'landing', name: 'Landing Page', icon: '🚀' },
  { id: 'blog', name: 'Blog', icon: '📝' },
  { id: 'business', name: 'Business', icon: '🏢' }
];

export function getTemplateById(id) {
  return templates.find(t => t.id === id);
}

export function getTemplatesByCategory(category) {
  if (category === 'all') return templates;
  return templates.filter(t => t.category === category);
}

export function searchTemplates(query) {
  const q = query.toLowerCase();
  return templates.filter(t => 
    t.name.toLowerCase().includes(q) ||
    t.description.toLowerCase().includes(q) ||
    t.category.toLowerCase().includes(q)
  );
}

export default templates;
