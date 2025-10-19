import React from 'react';
import { GitCompare, RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';
import TfLComparison from '../components/TfLComparison';

const ComparisonPage = ({ 
  trafficData, 
  tflData, 
  weatherData, 
  cities, 
  selectedCity, 
  onCityChange, 
  onRefresh, 
  isRefreshing 
}) => {
  const { colors } = useTheme();
  
  const currentCity = cities.find(c => c.id === selectedCity);
  const currentTraffic = trafficData;
  const currentTfl = tflData[selectedCity];
  const currentWeather = weatherData[selectedCity];

  // Calculate correlations
  const trafficWeatherCorrelation = () => {
    if (!currentWeather) return null;
    
    const badWeather = currentWeather.condition.toLowerCase().includes('rain') || 
                       currentWeather.condition.toLowerCase().includes('storm');
    const highCongestion = currentTraffic.congestion_percentage > 50;
    
    if (badWeather && highCongestion) {
      return { status: 'Strong Correlation', color: colors.danger, Icon: TrendingUp };
    } else if (badWeather || highCongestion) {
      return { status: 'Moderate Correlation', color: colors.warning, Icon: Minus };
    }
    return { status: 'No Correlation', color: colors.success, Icon: TrendingDown };
  };

  const correlation = trafficWeatherCorrelation();

  return (
    <div className="space-y-6">
      {/* Skip to main content link */}
      <a 
        href="#main-comparison-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-lg"
      >
        Skip to main comparison content
      </a>

      {/* Page Header */}
      <header className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <GitCompare className={colors.primary} size={32} aria-hidden="true" />
            <div>
              <h1 className={`text-3xl font-bold ${colors.text}`} id="page-title">
                Data Comparison Hub
              </h1>
              <p className={`${colors.textSecondary} mt-1`}>
                Comprehensive analysis across all data sources • {currentCity?.name}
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
            aria-label="Refresh all data"
            aria-busy={isRefreshing}
          >
            <RefreshCw 
              size={18} 
              className={isRefreshing ? 'animate-spin' : ''} 
              aria-hidden="true" 
            />
            {isRefreshing ? 'Refreshing...' : 'Refresh All'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main 
        id="main-comparison-content"
        role="main"
        aria-labelledby="page-title"
      >
        {/* City Selector */}
        <div 
          className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-4 border ${colors.cardBorder} shadow-xl mb-6`}
        >
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="City selection">
            {cities.map((city) => (
              <button
                key={city.id}
                onClick={() => onCityChange(city.id)}
                role="tab"
                aria-selected={selectedCity === city.id}
                aria-controls={`comparison-panel-${city.id}`}
                id={`comparison-tab-${city.id}`}
                className={`
                  px-4 py-2 rounded-lg font-medium transition-all
                  focus:outline-none focus:ring-2 ${colors.focusRing}
                  ${selectedCity === city.id 
                    ? `${colors.primaryBg} text-white shadow-lg` 
                    : `${colors.text} hover:bg-opacity-10`
                  }
                `}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>

        {/* Comparison Panel */}
        <div
          role="tabpanel"
          id={`comparison-panel-${selectedCity}`}
          aria-labelledby={`comparison-tab-${selectedCity}`}
          className="space-y-6"
        >
          {/* Visual vs TfL Comparison */}
          <section aria-labelledby="tfl-comparison-heading">
            <h2 id="tfl-comparison-heading" className="sr-only">
              Visual analysis compared to TfL data
            </h2>
            {currentTfl && (
              <TfLComparison 
                visualData={currentTraffic}
                tflData={currentTfl}
              />
            )}
          </section>

          {/* Data Source Summary */}
          <section 
            className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
            aria-labelledby="summary-heading"
          >
            <h2 id="summary-heading" className={`text-2xl font-bold ${colors.text} mb-6`}>
              Multi-Source Data Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Visual Analysis Card */}
              <article 
                className="p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20"
                aria-labelledby="visual-summary-heading"
              >
                <h3 id="visual-summary-heading" className={`text-lg font-bold ${colors.text} mb-4`}>
                  Visual Analysis
                </h3>
                <dl className="space-y-3">
                  <div>
                    <dt className={`text-sm ${colors.textMuted}`}>Congestion</dt>
                    <dd className={`text-3xl font-black ${colors.primary}`}>
                      {currentTraffic.congestion_percentage}%
                    </dd>
                  </div>
                  <div>
                    <dt className={`text-sm ${colors.textMuted}`}>Incidents</dt>
                    <dd className={`text-2xl font-bold ${colors.text}`}>
                      {currentTraffic.incidents_detected}
                    </dd>
                  </div>
                  <div>
                    <dt className={`text-sm ${colors.textMuted}`}>Avg Speed</dt>
                    <dd className={`text-2xl font-bold ${colors.text}`}>
                      {currentTraffic.avg_speed_kmh} km/h
                    </dd>
                  </div>
                </dl>
              </article>

              {/* TfL Data Card */}
              {currentTfl && (
                <article 
                  className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20"
                  aria-labelledby="tfl-summary-heading"
                >
                  <h3 id="tfl-summary-heading" className={`text-lg font-bold ${colors.text} mb-4`}>
                    TfL Official Data
                  </h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className={`text-sm ${colors.textMuted}`}>Severity</dt>
                      <dd className={`text-3xl font-black text-blue-600 dark:text-blue-400`}>
                        {currentTfl.severity_percentage}%
                      </dd>
                    </div>
                    <div>
                      <dt className={`text-sm ${colors.textMuted}`}>Disruptions</dt>
                      <dd className={`text-2xl font-bold ${colors.text}`}>
                        {currentTfl.disruptions_count}
                      </dd>
                    </div>
                  </dl>
                </article>
              )}

              {/* Weather Card */}
              {currentWeather && (
                <article 
                  className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20"
                  aria-labelledby="weather-summary-heading"
                >
                  <h3 id="weather-summary-heading" className={`text-lg font-bold ${colors.text} mb-4`}>
                    Weather Conditions
                  </h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className={`text-sm ${colors.textMuted}`}>Temperature</dt>
                      <dd className={`text-3xl font-black text-green-600 dark:text-green-400`}>
                        {currentWeather.temperature}°C
                      </dd>
                    </div>
                    <div>
                      <dt className={`text-sm ${colors.textMuted}`}>Condition</dt>
                      <dd className={`text-xl font-bold ${colors.text} capitalize`}>
                        {currentWeather.condition}
                      </dd>
                    </div>
                    <div>
                      <dt className={`text-sm ${colors.textMuted}`}>Wind</dt>
                      <dd className={`text-xl font-bold ${colors.text}`}>
                        {currentWeather.wind_speed} km/h
                      </dd>
                    </div>
                  </dl>
                </article>
              )}
            </div>
          </section>

          {/* Weather-Traffic Correlation */}
          {correlation && currentWeather && (
            <section 
              className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
              aria-labelledby="correlation-heading"
            >
              <h2 id="correlation-heading" className={`text-xl font-bold ${colors.text} mb-6`}>
                Weather-Traffic Correlation Analysis
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className={`text-lg font-semibold ${colors.text} mb-4`}>Current Conditions</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-purple-500/5 to-pink-500/5">
                      <span className={colors.textSecondary}>Traffic Congestion</span>
                      <span className={`font-bold ${colors.text}`}>{currentTraffic.congestion_percentage}%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-blue-500/5 to-cyan-500/5">
                      <span className={colors.textSecondary}>Weather</span>
                      <span className={`font-bold ${colors.text} capitalize`}>{currentWeather.condition}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <div className="text-center">
                    <div className="mb-4" aria-hidden="true">
                      <correlation.Icon className={correlation.color} size={48} />
                    </div>
                    <p className={`text-2xl font-bold ${correlation.color}`}>
                      {correlation.status}
                    </p>
                    <p className={`text-sm ${colors.textMuted} mt-2`}>
                      Between weather and traffic
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Key Insights */}
          <section 
            className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
            aria-labelledby="insights-heading"
          >
            <h2 id="insights-heading" className={`text-xl font-bold ${colors.text} mb-4`}>
              Key Insights
            </h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-purple-500/5 to-pink-500/5">
                <span className={`${colors.primary} font-bold`}>•</span>
                <p className={colors.text}>
                  Visual analysis shows {currentTraffic.congestion_percentage}% congestion with {currentTraffic.incidents_detected} active incidents
                </p>
              </li>
              {currentTfl && (
                <li className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-blue-500/5 to-cyan-500/5">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
                  <p className={colors.text}>
                    TfL reports {currentTfl.severity_percentage}% severity with {currentTfl.disruptions_count} disruptions
                  </p>
                </li>
              )}
              {currentWeather && (
                <li className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-green-500/5 to-emerald-500/5">
                  <span className="text-green-600 dark:text-green-400 font-bold">•</span>
                  <p className={colors.text}>
                    Current weather: {currentWeather.condition} at {currentWeather.temperature}°C
                  </p>
                </li>
              )}
            </ul>
          </section>
        </div>
      </main>

      {/* Live region for updates */}
      <div 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        id="comparison-updates"
      />
    </div>
  );
};

export default ComparisonPage;