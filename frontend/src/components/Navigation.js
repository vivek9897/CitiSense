import React, { useState } from 'react';
import { Activity, BarChart3, Cloud, GitCompare, Sun, Moon, Menu, X } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';

const Navigation = ({ currentPage, onPageChange }) => {
  const { isDark, toggleTheme, colors } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pages = [
    { id: 'traffic', label: 'Traffic Analysis', icon: BarChart3, description: 'View traffic data by city' },
    { id: 'weather', label: 'Weather Dashboard', icon: Cloud, description: 'Weather across cities' },
    { id: 'tfl', label: 'TfL Data', icon: Activity, description: 'Transport for London data' },
    { id: 'comparison', label: 'Comparison Hub', icon: GitCompare, description: 'Compare all data sources' }
  ];

  const handlePageChange = (pageId) => {
    onPageChange(pageId);
    setMobileMenuOpen(false);
    // Announce page change to screen readers
    const announcement = document.getElementById('page-announcement');
    if (announcement) {
      const page = pages.find(p => p.id === pageId);
      announcement.textContent = `Navigated to ${page.label}`;
    }
  };

  const handleKeyDown = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  return (
    <nav 
      className={`${isDark ? 'bg-slate-800/95' : 'bg-white'} backdrop-blur-xl border-b ${colors.cardBorder} shadow-lg sticky top-0 z-50`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div 
              className={`${colors.primaryBg} p-2 rounded-xl shadow-lg`}
              aria-hidden="true"
            >
              <Activity className="w-6 h-6 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${colors.text}`}>
                Traffic Intelligence Hub
              </h1>
              <p className={`text-xs ${colors.textMuted}`}>Real-time Analysis Platform</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {pages.map((page) => {
              const Icon = page.icon;
              const isActive = currentPage === page.id;
              return (
                <button
                  key={page.id}
                  onClick={() => handlePageChange(page.id)}
                  onKeyDown={(e) => handleKeyDown(e, () => handlePageChange(page.id))}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
                    focus:outline-none focus:ring-2 ${colors.focusRing}
                    ${isActive 
                      ? `${colors.primaryBg} text-white shadow-lg` 
                      : `${isDark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'}`
                    }
                  `}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`${page.label}: ${page.description}`}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{page.label}</span>
                </button>
              );
            })}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              onKeyDown={(e) => handleKeyDown(e, toggleTheme)}
              className={`
                ml-2 p-2 rounded-lg transition-all
                focus:outline-none focus:ring-2 ${colors.focusRing}
                ${isDark ? 'text-yellow-400 hover:bg-slate-700' : 'text-purple-700 hover:bg-slate-100'}
              `}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              aria-pressed={isDark}
            >
              {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              onKeyDown={(e) => handleKeyDown(e, toggleTheme)}
              className={`
                p-2 rounded-lg transition-all
                focus:outline-none focus:ring-2 ${colors.focusRing}
                ${isDark ? 'text-yellow-400 hover:bg-slate-700' : 'text-purple-700 hover:bg-slate-100'}
              `}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              aria-pressed={isDark}
            >
              {isDark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
            
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              onKeyDown={(e) => handleKeyDown(e, () => setMobileMenuOpen(!mobileMenuOpen))}
              className={`
                p-2 rounded-lg transition-all
                focus:outline-none focus:ring-2 ${colors.focusRing}
                ${isDark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'}
              `}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div 
            id="mobile-menu"
            className="md:hidden py-4 border-t border-slate-700"
            role="menu"
          >
            {pages.map((page) => {
              const Icon = page.icon;
              const isActive = currentPage === page.id;
              return (
                <button
                  key={page.id}
                  onClick={() => handlePageChange(page.id)}
                  onKeyDown={(e) => handleKeyDown(e, () => handlePageChange(page.id))}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all text-left
                    focus:outline-none focus:ring-2 ${colors.focusRing}
                    ${isActive 
                      ? `${colors.primaryBg} text-white shadow-lg` 
                      : `${isDark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-700 hover:bg-slate-100'}`
                    }
                  `}
                  role="menuitem"
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={page.label}
                >
                  <Icon size={20} aria-hidden="true" />
                  <div>
                    <div>{page.label}</div>
                    <div className={`text-xs ${colors.textMuted}`}>{page.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Screen reader announcement for page changes */}
      <div 
        id="page-announcement" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />
    </nav>
  );
};

export default Navigation;