import React from 'react';
import { useTheme } from '../contexts/themeContext';

const TrafficGauge = ({ percentage, label }) => {
  const { isDark, colors } = useTheme();
  
  const getColor = (pct) => {
    if (pct >= 70) return { 
      gradient: 'from-red-500 to-pink-500', 
      text: 'text-red-600 dark:text-red-400',
      ring: isDark ? '#f87171' : '#dc2626',
      bgGlow: 'bg-red-500/20'
    };
    if (pct >= 40) return { 
      gradient: 'from-orange-500 to-yellow-500', 
      text: 'text-orange-600 dark:text-orange-400',
      ring: isDark ? '#fb923c' : '#ea580c',
      bgGlow: 'bg-orange-500/20'
    };
    return { 
      gradient: 'from-green-500 to-emerald-500', 
      text: 'text-green-600 dark:text-green-400',
      ring: isDark ? '#4ade80' : '#16a34a',
      bgGlow: 'bg-green-500/20'
    };
  };

  const colorConfig = getColor(percentage);
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Get severity level for screen readers
  const getSeverityLevel = (pct) => {
    if (pct >= 70) return 'severe';
    if (pct >= 40) return 'moderate';
    return 'light';
  };

  const severityLevel = getSeverityLevel(percentage);

  return (
    <figure 
      className="flex flex-col items-center"
      role="img"
      aria-label={`Traffic congestion gauge showing ${percentage} percent, ${severityLevel} congestion level`}
    >
      <div className="relative">
        {/* Glow effect */}
        <div 
          className={`absolute inset-0 rounded-full blur-2xl ${colorConfig.bgGlow} opacity-40`}
          aria-hidden="true"
        ></div>
        
        {/* SVG Gauge */}
        <svg 
          className="w-40 h-40 transform -rotate-90 relative z-10"
          viewBox="0 0 160 160"
          role="presentation"
          aria-hidden="true"
        >
          <title>Congestion Level Gauge</title>
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r="54"
            stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}
            strokeWidth="12"
            fill="none"
          />
          
          {/* Progress circle with gradient */}
          <defs>
            <linearGradient id={`gradient-${percentage}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colorConfig.ring} stopOpacity="1" />
              <stop offset="100%" stopColor={colorConfig.ring} stopOpacity="0.6" />
            </linearGradient>
          </defs>
          
          <circle
            cx="80"
            cy="80"
            r="54"
            stroke={`url(#gradient-${percentage})`}
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out drop-shadow-2xl"
            style={{
              filter: `drop-shadow(0 0 8px ${colorConfig.ring})`
            }}
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div 
            className={`text-5xl font-black ${colorConfig.text} drop-shadow-lg`}
            aria-hidden="true"
          >
            {percentage}
          </div>
          <div className={`text-lg font-semibold ${isDark ? 'text-white/60' : 'text-slate-600'}`} aria-hidden="true">
            %
          </div>
        </div>
      </div>
      
      {/* Label */}
      <figcaption className={`mt-4 text-sm font-semibold ${colors.textSecondary} uppercase tracking-wider`}>
        {label}
      </figcaption>
      
      {/* Screen reader only detailed description */}
      <span className="sr-only">
        Current congestion level is {percentage} percent, classified as {severityLevel} congestion. 
        {percentage >= 70 && 'Traffic is heavily congested with significant delays expected.'}
        {percentage >= 40 && percentage < 70 && 'Traffic is moderately congested with some delays expected.'}
        {percentage < 40 && 'Traffic is light with minimal delays expected.'}
      </span>
    </figure>
  );
};

export default TrafficGauge;