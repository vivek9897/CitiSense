import React from 'react';
import { useTheme } from '../contexts/themeContext';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ icon: Icon, label, value, unit, trend, color = 'blue' }) => {
  const { isDark, colors } = useTheme();
  
  const colorClasses = {
    blue: {
      gradient: 'from-blue-500/20 to-cyan-500/20',
      iconBg: 'from-blue-500 to-cyan-500',
      valueColor: 'text-blue-600 dark:text-blue-400',
      border: 'border-blue-500/20',
      glow: 'group-hover:shadow-blue-500/30'
    },
    red: {
      gradient: 'from-red-500/20 to-pink-500/20',
      iconBg: 'from-red-500 to-pink-500',
      valueColor: 'text-red-600 dark:text-red-400',
      border: 'border-red-500/20',
      glow: 'group-hover:shadow-red-500/30'
    },
    green: {
      gradient: 'from-green-500/20 to-emerald-500/20',
      iconBg: 'from-green-500 to-emerald-500',
      valueColor: 'text-green-600 dark:text-green-400',
      border: 'border-green-500/20',
      glow: 'group-hover:shadow-green-500/30'
    },
    orange: {
      gradient: 'from-orange-500/20 to-yellow-500/20',
      iconBg: 'from-orange-500 to-yellow-500',
      valueColor: 'text-orange-600 dark:text-orange-400',
      border: 'border-orange-500/20',
      glow: 'group-hover:shadow-orange-500/30'
    },
    purple: {
      gradient: 'from-purple-500/20 to-pink-500/20',
      iconBg: 'from-purple-500 to-pink-500',
      valueColor: 'text-purple-600 dark:text-purple-400',
      border: 'border-purple-500/20',
      glow: 'group-hover:shadow-purple-500/30'
    }
  };

  const colorConfig = colorClasses[color] || colorClasses.blue;

  // Determine trend direction text
  const trendText = trend ? (trend > 0 ? 'increased' : 'decreased') : '';
  const trendValue = trend ? Math.abs(trend) : 0;

  return (
    <article 
      className={`
        group ${colors.cardBg} backdrop-blur-xl bg-gradient-to-br ${colorConfig.gradient} 
        rounded-3xl p-6 border ${colorConfig.border} shadow-2xl 
        hover:scale-105 transition-all duration-300 ${colorConfig.glow} 
        relative overflow-hidden
      `}
      role="region"
      aria-label={`${label} metric card`}
    >
      {/* Animated background gradient */}
      <div 
        className={`
          absolute inset-0 bg-gradient-to-br 
          ${isDark ? 'from-white/5' : 'from-white/50'} 
          to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500
        `}
        aria-hidden="true"
      ></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          {/* Icon with gradient */}
          <div 
            className={`bg-gradient-to-br ${colorConfig.iconBg} rounded-2xl p-3 shadow-lg`}
            aria-hidden="true"
          >
            <Icon className="text-white" size={28} strokeWidth={2.5} />
          </div>
          
          {/* Trend badge */}
          {trend && (
            <div 
              className={`
                px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md flex items-center gap-1
                ${trend > 0 
                  ? 'bg-red-500/30 text-red-700 dark:text-red-200 border border-red-400/30' 
                  : 'bg-green-500/30 text-green-700 dark:text-green-200 border border-green-400/30'
                }
              `}
              role="status"
              aria-label={`Trend: ${trendText} by ${trendValue} percent`}
            >
              {trend > 0 ? (
                <TrendingUp size={14} aria-hidden="true" />
              ) : (
                <TrendingDown size={14} aria-hidden="true" />
              )}
              <span aria-hidden="true">{trendValue}%</span>
            </div>
          )}
        </div>
        
        {/* Value */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span 
              className={`text-5xl font-black ${colorConfig.valueColor} drop-shadow-lg`}
              aria-label={`${value} ${unit || ''}`}
            >
              {value}
            </span>
            {unit && (
              <span 
                className={`text-2xl font-bold ${isDark ? 'text-white/50' : 'text-slate-500'}`}
                aria-hidden="true"
              >
                {unit}
              </span>
            )}
          </div>
          
          {/* Label */}
          <p className={`text-sm font-semibold ${colors.textSecondary} uppercase tracking-wider`}>
            {label}
          </p>
        </div>
      </div>

      {/* Decorative element */}
      <div 
        className={`absolute -bottom-2 -right-2 w-24 h-24 ${isDark ? 'bg-white/5' : 'bg-black/5'} rounded-full blur-2xl`}
        aria-hidden="true"
      ></div>

      {/* Screen reader summary */}
      <div className="sr-only">
        {label}: {value} {unit || ''}. 
        {trend && `This metric has ${trendText} by ${trendValue} percent.`}
      </div>
    </article>
  );
};

export default MetricCard;