import React, { useState } from 'react';
import { Sparkles, Wand2, ChevronDown, LayoutTemplate } from 'lucide-react';
import { templates, categories } from '../lib/templates';

export default function PromptInput({ 
  value, 
  onChange, 
  onGenerate, 
  onSelectTemplate,
  isGenerating,
  disabled 
}) {
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  const handleTemplateSelect = (template) => {
    onChange(template.prompt);
    onSelectTemplate?.(template);
    setShowTemplates(false);
  };

  return (
    <div className="relative">
      {/* Main Input Area */}
      <div className="glass-card p-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1">
            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Describe your website... (e.g., 'Create a modern portfolio with dark theme and contact form')"
              className="w-full bg-transparent border-none outline-none text-dark-100 placeholder-dark-500 resize-none text-lg"
              rows={2}
              disabled={disabled || isGenerating}
            />
            
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-dark-700/50">
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="flex items-center gap-2 text-sm text-dark-400 hover:text-dark-200 transition-colors"
              >
                <LayoutTemplate className="w-4 h-4" />
                <span>Templates</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showTemplates ? 'rotate-180' : ''}`} />
              </button>
              
              <button
                onClick={onGenerate}
                disabled={!value.trim() || isGenerating || disabled}
                className="btn-primary"
              >
                {isGenerating ? (
                  <>
                    <div className="spinner"></div>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Generate Website</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Templates Dropdown */}
      {showTemplates && (
        <div className="glass-card p-4 animate-in">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                    : 'bg-dark-700/50 text-dark-400 hover:text-dark-200 border border-transparent'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Template Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredTemplates.map(template => (
              <button
                key={template.id}
                onClick={() => handleTemplateSelect(template)}
                className="text-left p-4 rounded-xl bg-dark-700/30 hover:bg-dark-700/50 border border-dark-600/50 hover:border-primary-500/30 transition-all group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{template.preview}</span>
                  <div>
                    <h4 className="font-medium text-dark-100 group-hover:text-primary-300 transition-colors">
                      {template.name}
                    </h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      template.theme === 'dark' 
                        ? 'bg-dark-600 text-dark-300' 
                        : 'bg-dark-200 text-dark-700'
                    }`}>
                      {template.theme}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-dark-400 line-clamp-2">{template.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
