import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return saved ? saved === 'dark' : prefersDark;
  });

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Announce theme change to screen readers
    const announcement = document.getElementById('theme-announcement');
    if (announcement) {
      announcement.textContent = `Theme changed to ${isDark ? 'dark' : 'light'} mode`;
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  // Get WCAG compliant colors based on theme
  const colors = isDark ? {
    // Dark mode - high contrast
    background: 'bg-slate-900',
    backgroundGradient: 'from-slate-900 via-purple-900 to-slate-900',
    cardBg: 'bg-slate-800/90',
    cardBorder: 'border-slate-700',
    text: 'text-white',
    textSecondary: 'text-slate-300',
    textMuted: 'text-slate-400',
    primary: 'text-purple-400',
    primaryBg: 'bg-purple-600',
    accent: 'text-pink-400',
    success: 'text-green-400',
    warning: 'text-orange-400',
    danger: 'text-red-400',
    focusRing: 'ring-purple-500 ring-offset-2 ring-offset-slate-900'
  } : {
    // Light mode - WCAG AA compliant
    background: 'bg-slate-50',
    backgroundGradient: 'from-slate-50 via-purple-50 to-slate-50',
    cardBg: 'bg-white',
    cardBorder: 'border-slate-200',
    text: 'text-slate-900',
    textSecondary: 'text-slate-700',
    textMuted: 'text-slate-600',
    primary: 'text-purple-700',
    primaryBg: 'bg-purple-600',
    accent: 'text-pink-700',
    success: 'text-green-700',
    warning: 'text-orange-700',
    danger: 'text-red-700',
    focusRing: 'ring-purple-600 ring-offset-2 ring-offset-white'
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
      {children}
      {/* Screen reader announcement for theme changes */}
      <div 
        id="theme-announcement" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />
    </ThemeContext.Provider>
  );
};