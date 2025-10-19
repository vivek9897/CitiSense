import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/accessibility.css';
import App from './App';

// Set document language for accessibility
document.documentElement.lang = 'en';

// Add meta tags for accessibility
const addMetaTags = () => {
  // Viewport meta for responsive design (WCAG 1.4.10)
  if (!document.querySelector('meta[name="viewport"]')) {
    const viewport = document.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=5.0';
    document.head.appendChild(viewport);
  }

  // Description for SEO and screen readers
  if (!document.querySelector('meta[name="description"]')) {
    const description = document.createElement('meta');
    description.name = 'description';
    description.content = 'Traffic Intelligence Hub - WCAG compliant traffic monitoring system with real-time analysis, weather data, and TfL integration';
    document.head.appendChild(description);
  }

  // Theme color for mobile browsers
  const themeColor = document.createElement('meta');
  themeColor.name = 'theme-color';
  themeColor.content = '#8b5cf6';
  themeColor.media = '(prefers-color-scheme: light)';
  document.head.appendChild(themeColor);

  const themeColorDark = document.createElement('meta');
  themeColorDark.name = 'theme-color';
  themeColorDark.content = '#1e293b';
  themeColorDark.media = '(prefers-color-scheme: dark)';
  document.head.appendChild(themeColorDark);
};

addMetaTags();

// Check for reduced motion preference
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) {
  document.documentElement.classList.add('reduce-motion');
}

// Listen for changes in motion preference
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
  if (e.matches) {
    document.documentElement.classList.add('reduce-motion');
  } else {
    document.documentElement.classList.remove('reduce-motion');
  }
});

// Check for high contrast preference
const prefersHighContrast = window.matchMedia('(prefers-contrast: more)').matches;
if (prefersHighContrast) {
  document.documentElement.classList.add('high-contrast');
}

// Add keyboard focus detection
let isMouseUser = false;
let isKeyboardUser = false;

document.addEventListener('mousedown', () => {
  isMouseUser = true;
  isKeyboardUser = false;
  document.documentElement.classList.remove('keyboard-user');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    isKeyboardUser = true;
    isMouseUser = false;
    document.documentElement.classList.add('keyboard-user');
  }
});

// Error boundary for better error handling
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div 
          role="alert" 
          aria-live="assertive"
          className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4"
        >
          <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Something went wrong
            </h1>
            <p className="text-slate-700 dark:text-slate-300 mb-6">
              We're sorry, but an error occurred while loading the application. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all"
            >
              Refresh Page
            </button>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-4">
                <summary className="text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
                  Error Details (Development Only)
                </summary>
                <pre className="mt-2 text-xs text-red-600 dark:text-red-400 overflow-auto bg-slate-100 dark:bg-slate-900 p-3 rounded">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Performance monitoring (optional)
if (process.env.NODE_ENV === 'production') {
  // Web Vitals reporting
  const reportWebVitals = (onPerfEntry) => {
    if (onPerfEntry && onPerfEntry instanceof Function) {
      import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS(onPerfEntry);
        getFID(onPerfEntry);
        getFCP(onPerfEntry);
        getLCP(onPerfEntry);
        getTTFB(onPerfEntry);
      });
    }
  };

  reportWebVitals(console.log);
}

// Render application
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// Service Worker for PWA (optional)
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then(registration => {
        console.log('SW registered:', registration);
      })
      .catch(error => {
        console.log('SW registration failed:', error);
      });
  });
}

// Announce page load to screen readers
window.addEventListener('load', () => {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', 'polite');
  announcement.className = 'sr-only';
  announcement.textContent = 'Traffic Intelligence Hub loaded successfully. Use Tab to navigate through the interface.';
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    announcement.remove();
  }, 3000);
});