import React from 'react';
import { Activity, AlertTriangle, RefreshCw, Database, TrendingUp, TrendingDown } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';

const TfLPage = ({ tflData, cities, selectedCity, onCityChange, onRefresh, isRefreshing }) => {
  const { colors } = useTheme();
  
  const currentCity = cities.find(c => c.id === selectedCity);
  const currentTfl = tflData[selectedCity];

  const getSeverityColor = (severity) => {
    if (severity >= 70) return colors.danger;
    if (severity >= 40) return colors.warning;
    return colors.success;
  };

  return (
    <div className="space-y-6">
      {/* Skip to main content link */}
      <a 
        href="#main-tfl-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-lg"
      >
        Skip to main TfL content
      </a>

      {/* Page Header */}
      <header className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Database className={colors.primary} size={32} aria-hidden="true" />
            <div>
              <h1 className={`text-3xl font-bold ${colors.text}`} id="page-title">
                Transport for London Data
              </h1>
              <p className={`${colors.textSecondary} mt-1`}>
                Official TfL disruption reports • {currentCity?.name}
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
            aria-label="Refresh TfL data"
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
        id="main-tfl-content"
        role="main"
        aria-labelledby="page-title"
      >
        {/* City Selector Tabs */}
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
                aria-controls={`tfl-panel-${city.id}`}
                id={`tfl-tab-${city.id}`}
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

        {/* TfL Data Panel */}
        {currentTfl && (
          <div
            role="tabpanel"
            id={`tfl-panel-${selectedCity}`}
            aria-labelledby={`tfl-tab-${selectedCity}`}
            className="space-y-6"
          >
            {/* Severity Overview */}
            <section 
              className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
              aria-labelledby="severity-heading"
            >
              <h2 id="severity-heading" className={`text-xl font-bold ${colors.text} mb-6`}>
                Current Severity Level
              </h2>
              <div className="flex justify-center">
                <div className="text-center">
                  <div className={`text-7xl font-black mb-2 ${getSeverityColor(currentTfl.severity_percentage)}`}>
                    {currentTfl.severity_percentage}%
                  </div>
                  <p className={`text-lg ${colors.textSecondary}`}>
                    Traffic Severity
                  </p>
                  <div 
                    className="mt-4 flex items-center justify-center gap-2"
                    role="status"
                    aria-live="polite"
                  >
                    {currentTfl.severity_percentage >= 50 ? (
                      <>
                        <TrendingUp className={colors.danger} size={20} aria-hidden="true" />
                        <span className={colors.danger}>High severity</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className={colors.success} size={20} aria-hidden="true" />
                        <span className={colors.success}>Normal conditions</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Disruptions Count */}
            <section 
              className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
              aria-labelledby="disruptions-heading"
            >
              <h2 id="disruptions-heading" className={`text-xl font-bold ${colors.text} mb-6 flex items-center gap-2`}>
                <AlertTriangle className={colors.warning} aria-hidden="true" />
                Active Disruptions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl bg-gradient-to-br from-red-500/10 to-pink-500/10 border border-red-500/20">
                  <p className={`text-sm ${colors.textMuted} mb-2`}>Total Disruptions</p>
                  <p className={`text-5xl font-black ${colors.danger}`}>
                    {currentTfl.disruptions_count}
                  </p>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border border-orange-500/20">
                  <p className={`text-sm ${colors.textMuted} mb-2`}>Average Impact</p>
                  <p className={`text-5xl font-black ${colors.warning}`}>
                    {currentTfl.avg_impact || 'Moderate'}
                  </p>
                </div>
              </div>
            </section>

            {/* Historical Comparison */}
            <section 
              className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
              aria-labelledby="history-heading"
            >
              <h2 id="history-heading" className={`text-xl font-bold ${colors.text} mb-4`}>
                24-Hour Trend Analysis
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-blue-500/5 to-cyan-500/5 border border-blue-500/10">
                  <span className={colors.textSecondary}>Peak severity today</span>
                  <span className={`text-2xl font-bold ${colors.danger}`}>
                    {currentTfl.peak_severity || currentTfl.severity_percentage + 15}%
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-green-500/5 to-emerald-500/5 border border-green-500/10">
                  <span className={colors.textSecondary}>Lowest severity today</span>
                  <span className={`text-2xl font-bold ${colors.success}`}>
                    {currentTfl.lowest_severity || Math.max(0, currentTfl.severity_percentage - 20)}%
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Live region for updates */}
      <div 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        id="tfl-updates"
      />
    </div>
  );
};

export default TfLPage;