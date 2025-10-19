import React from 'react';
import { Cloud, RefreshCw, MapPin } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';
import WeatherWidget from '../components/WeatherWidget';

const WeatherPage = ({ weatherData, cities, onRefresh, isRefreshing }) => {
  const { colors } = useTheme();

  return (
    <div className="space-y-6">
      {/* Skip to main content link */}
      <a 
        href="#main-weather-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-lg"
      >
        Skip to main weather content
      </a>

      {/* Page Header */}
      <header className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Cloud className={colors.primary} size={32} aria-hidden="true" />
            <div>
              <h1 className={`text-3xl font-bold ${colors.text}`} id="page-title">
                Weather Dashboard
              </h1>
              <p className={`${colors.textSecondary} mt-1`}>
                Current conditions across all cities
              </p>
            </div>
          </div>
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all
              focus:outline-none focus:ring-2 ${colors.focusRing}
              ${colors.primaryBg} text-white hover:shadow-lg disabled:opacity-50
            `}
            aria-label="Refresh weather data"
            aria-busy={isRefreshing}
          >
            <RefreshCw 
              size={18} 
              className={isRefreshing ? 'animate-spin' : ''} 
              aria-hidden="true" 
            />
            {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main 
        id="main-weather-content"
        role="main"
        aria-labelledby="page-title"
      >
        {/* City Weather Cards */}
        <section aria-labelledby="weather-cards-heading">
          <h2 id="weather-cards-heading" className="sr-only">
            Weather conditions by city
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cities.map((city) => {
              const cityWeather = weatherData[city.id];
              return (
                <article 
                  key={city.id}
                  aria-labelledby={`weather-${city.id}-heading`}
                >
                  <div className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-4 border ${colors.cardBorder} shadow-xl mb-4`}>
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin size={16} className={colors.primary} aria-hidden="true" />
                      <h3 
                        id={`weather-${city.id}-heading`}
                        className={`text-lg font-bold ${colors.text}`}
                      >
                        {city.name}
                      </h3>
                    </div>
                    <p className={`text-sm ${colors.textMuted}`}>{city.route}</p>
                  </div>
                  {cityWeather && <WeatherWidget weather={cityWeather} />}
                </article>
              );
            })}
          </div>
        </section>

        {/* Weather Summary */}
        <section 
          className={`mt-6 ${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
          aria-labelledby="summary-heading"
        >
          <h2 id="summary-heading" className={`text-xl font-bold ${colors.text} mb-4`}>
            Weather Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
              <p className={`text-sm ${colors.textMuted} mb-1`}>Average Temperature</p>
              <p className={`text-3xl font-bold ${colors.primary}`}>
                {Object.values(weatherData).length > 0 
                  ? Math.round(Object.values(weatherData).reduce((acc, w) => acc + w.temperature, 0) / Object.values(weatherData).length)
                  : 0}°C
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
              <p className={`text-sm ${colors.textMuted} mb-1`}>Average Wind Speed</p>
              <p className={`text-3xl font-bold ${colors.success}`}>
                {Object.values(weatherData).length > 0 
                  ? Math.round(Object.values(weatherData).reduce((acc, w) => acc + w.wind_speed, 0) / Object.values(weatherData).length)
                  : 0} km/h
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
              <p className={`text-sm ${colors.textMuted} mb-1`}>Average Humidity</p>
              <p className={`text-3xl font-bold ${colors.accent}`}>
                {Object.values(weatherData).length > 0 
                  ? Math.round(Object.values(weatherData).reduce((acc, w) => acc + w.humidity, 0) / Object.values(weatherData).length)
                  : 0}%
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Live region for updates */}
      <div 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        id="weather-updates"
      />
    </div>
  );
};

export default WeatherPage;