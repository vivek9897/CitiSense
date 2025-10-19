import React from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';

const WeatherWidget = ({ weather }) => {
  const { isDark, colors } = useTheme();
  
  const getWeatherConfig = (condition) => {
    switch(condition?.toLowerCase()) {
      case 'rain':
      case 'rainy':
        return {
          icon: CloudRain,
          gradient: 'from-blue-500/20 to-cyan-500/20',
          iconColor: 'text-blue-600 dark:text-blue-400',
          bgGlow: 'bg-blue-500/20',
          border: 'border-blue-500/20'
        };
      case 'cloudy':
      case 'clouds':
        return {
          icon: Cloud,
          gradient: 'from-slate-500/20 to-gray-500/20',
          iconColor: 'text-slate-600 dark:text-slate-400',
          bgGlow: 'bg-slate-500/20',
          border: 'border-slate-500/20'
        };
      case 'clear':
      case 'sunny':
        return {
          icon: Sun,
          gradient: 'from-yellow-500/20 to-orange-500/20',
          iconColor: 'text-yellow-600 dark:text-yellow-400',
          bgGlow: 'bg-yellow-500/20',
          border: 'border-yellow-500/20'
        };
      default:
        return {
          icon: Cloud,
          gradient: 'from-slate-500/20 to-gray-500/20',
          iconColor: 'text-slate-600 dark:text-slate-400',
          bgGlow: 'bg-slate-500/20',
          border: 'border-slate-500/20'
        };
    }
  };

  const config = getWeatherConfig(weather.condition);
  const WeatherIcon = config.icon;

  return (
    <article 
      className={`
        ${colors.cardBg} backdrop-blur-xl bg-gradient-to-br ${config.gradient} 
        rounded-3xl p-6 border ${config.border} shadow-2xl 
        hover:scale-105 transition-all duration-300 relative overflow-hidden
      `}
      aria-labelledby="weather-heading"
      role="region"
    >
      {/* Animated background glow */}
      <div 
        className={`absolute top-0 right-0 w-40 h-40 ${config.bgGlow} rounded-full blur-3xl opacity-30 animate-pulse`}
        aria-hidden="true"
      ></div>
      
      <div className="relative z-10">
        <h3 
          id="weather-heading"
          className={`text-xl font-bold ${colors.text} mb-6 flex items-center gap-2`}
        >
          <WeatherIcon size={24} className={config.iconColor} aria-hidden="true" />
          Current Weather
        </h3>
        
        {/* Main Weather Display */}
        <div className="flex items-center justify-between mb-6">
          {/* Icon */}
          <div className="relative" aria-hidden="true">
            <div className={`absolute inset-0 ${config.bgGlow} rounded-full blur-xl`}></div>
            <WeatherIcon size={80} className={`${config.iconColor} drop-shadow-2xl relative z-10`} strokeWidth={1.5} />
          </div>
          
          {/* Temperature */}
          <div className="text-right">
            <div 
              className={`text-6xl font-black ${colors.text} drop-shadow-2xl`}
              aria-label={`${weather.temperature} degrees celsius`}
            >
              <span>{weather.temperature}</span>
              <span aria-hidden="true">°</span>
            </div>
            <p className={`${colors.textMuted} text-sm mt-1 font-semibold`}>
              Feels like {weather.feels_like}°C
            </p>
          </div>
        </div>

        {/* Condition */}
        <div 
          className={`
            backdrop-blur-md ${isDark ? 'bg-white/10' : 'bg-white/50'} 
            rounded-2xl p-4 mb-4 border ${isDark ? 'border-white/20' : 'border-slate-200'}
          `}
        >
          <p className={`text-2xl font-bold ${colors.text} capitalize text-center`}>
            {weather.condition}
          </p>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Wind Speed */}
          <div 
            className={`
              backdrop-blur-md ${isDark ? 'bg-white/5' : 'bg-white/50'} 
              rounded-xl p-3 border ${isDark ? 'border-white/10' : 'border-slate-200'}
            `}
          >
            <div className="flex items-center gap-2 mb-1">
              <Wind size={16} className="text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span className={`text-xs ${colors.textMuted} font-semibold`}>Wind</span>
            </div>
            <p className={`text-2xl font-bold ${colors.text}`}>
              <span aria-label={`${weather.wind_speed} kilometers per hour`}>
                {weather.wind_speed}
              </span>
              <span className={`text-sm ${colors.textMuted} ml-1`} aria-hidden="true">km/h</span>
            </p>
          </div>
          
          {/* Humidity */}
          <div 
            className={`
              backdrop-blur-md ${isDark ? 'bg-white/5' : 'bg-white/50'} 
              rounded-xl p-3 border ${isDark ? 'border-white/10' : 'border-slate-200'}
            `}
          >
            <div className="flex items-center gap-2 mb-1">
              <Droplets size={16} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span className={`text-xs ${colors.textMuted} font-semibold`}>Humidity</span>
            </div>
            <p className={`text-2xl font-bold ${colors.text}`}>
              <span aria-label={`${weather.humidity} percent humidity`}>
                {weather.humidity}
              </span>
              <span className={`text-sm ${colors.textMuted} ml-1`} aria-hidden="true">%</span>
            </p>
          </div>
        </div>

        {/* Location */}
        <div className={`mt-4 pt-4 border-t ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <p className={`text-xs ${colors.textMuted} text-center flex items-center justify-center gap-1`}>
            <span aria-label="Location">📍</span>
            {weather.location}
          </p>
        </div>
      </div>

      {/* Screen reader summary */}
      <div className="sr-only">
        Weather summary for {weather.location}: 
        Current conditions are {weather.condition} with a temperature of {weather.temperature} degrees celsius, 
        feels like {weather.feels_like} degrees. 
        Wind speed is {weather.wind_speed} kilometers per hour with {weather.humidity} percent humidity.
      </div>
    </article>
  );
};

export default WeatherWidget;