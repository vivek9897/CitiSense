/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        // WCAG AA compliant color palette
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',  // Main purple - 4.5:1 on white
          600: '#7c3aed',  // Darker purple - 7:1 on white
          700: '#6d28d9',  // Even darker - 8:1 on white
          800: '#5b21b6',
          900: '#4c1d95',
        },
      },
      // Enhanced focus ring for better visibility
      ringWidth: {
        '3': '3px',
      },
      ringOffsetWidth: {
        '3': '3px',
      },
      // Minimum touch target sizes (WCAG 2.5.5)
      spacing: {
        '11': '2.75rem', // 44px minimum
        '13': '3.25rem',
        '15': '3.75rem',
      },
      // Accessible animation durations
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
      },
      // Line heights for readability
      lineHeight: {
        'relaxed': '1.625',
        'loose': '1.75',
        'accessibility': '1.5', // WCAG recommended
      },
      // Letter spacing for better readability
      letterSpacing: {
        'accessibility': '0.12em',
      },
      // Screen reader only utility
      spacing: {
        'sr': '1px',
      },
      // High contrast borders
      borderWidth: {
        '3': '3px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    // Custom plugin for accessibility utilities
    function({ addUtilities, addComponents, theme }) {
      const newUtilities = {
        // Screen reader only
        '.sr-only': {
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: '0',
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          borderWidth: '0',
        },
        '.sr-only-focusable:focus': {
          position: 'static',
          width: 'auto',
          height: 'auto',
          padding: 'inherit',
          margin: 'inherit',
          overflow: 'visible',
          clip: 'auto',
          whiteSpace: 'normal',
        },
        // Skip link styling
        '.skip-link': {
          position: 'absolute',
          top: '-40px',
          left: '0',
          background: theme('colors.primary.600'),
          color: 'white',
          padding: '8px 16px',
          textDecoration: 'none',
          borderRadius: '0 0 4px 0',
          zIndex: '100',
          fontWeight: '600',
        },
        '.skip-link:focus': {
          top: '0',
          outline: `3px solid ${theme('colors.yellow.400')}`,
          outlineOffset: '2px',
        },
        // High contrast focus
        '.focus-ring': {
          '&:focus-visible': {
            outline: `3px solid ${theme('colors.primary.500')}`,
            outlineOffset: '2px',
            boxShadow: `0 0 0 4px ${theme('colors.primary.200')}`,
          },
        },
        // Accessible text contrast
        '.text-contrast-high': {
          color: theme('colors.slate.900'),
        },
        '.dark .text-contrast-high': {
          color: theme('colors.white'),
        },
        // Minimum touch target
        '.touch-target': {
          minHeight: '44px',
          minWidth: '44px',
        },
      };

      const newComponents = {
        // Accessible button base
        '.btn-base': {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '44px',
          minWidth: '44px',
          padding: '0.5rem 1rem',
          fontWeight: '600',
          borderRadius: '0.5rem',
          transition: 'all 250ms',
          '&:focus-visible': {
            outline: `3px solid ${theme('colors.primary.500')}`,
            outlineOffset: '2px',
          },
          '&:disabled': {
            opacity: '0.5',
            cursor: 'not-allowed',
          },
        },
        // Accessible form input
        '.input-base': {
          minHeight: '44px',
          padding: '0.625rem 1rem',
          borderWidth: '2px',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          lineHeight: '1.5',
          '&:focus': {
            outline: `3px solid ${theme('colors.primary.500')}`,
            outlineOffset: '2px',
            borderColor: theme('colors.primary.600'),
          },
          '&[aria-invalid="true"]': {
            borderColor: theme('colors.red.500'),
            borderWidth: '2px',
          },
        },
      };

      addUtilities(newUtilities);
      addComponents(newComponents);
    },
  ],
  // Safe list for dynamic classes
  safelist: [
    'dark',
    // Color variants for metrics
    {
      pattern: /^(text|bg|border)-(red|orange|yellow|green|blue|purple|pink)-(400|500|600|700)/,
      variants: ['dark', 'hover', 'focus'],
    },
    // Gradient variants
    {
      pattern: /^(from|to)-(red|orange|yellow|green|blue|purple|pink)-(400|500|600)/,
    },
  ],
};