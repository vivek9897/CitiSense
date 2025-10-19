import React from 'react';
import { AlertTriangle, Gauge, Timer, RefreshCw } from 'lucide-react';
import { useTheme } from '../contexts/themeContext';
import CitySelector from '../components/CitySelector';
import TrafficGauge from '../components/TrafficGauge';
import TrafficChart from '../components/TrafficChart';
import MetricCard from '../components/MetricCard';
import ColorAnalysis from '../components/ColorAnalysis';

const TrafficPage = ({ 
  selectedCity, 
  onCityChange, 
  cities, 
  trafficData, 
  historicalData,
  onRefresh,
  isRefreshing 
}) => {
  const { colors } = useTheme();
  
  const currentCity = cities.find(c => c.id === selectedCity);

  // Prepare chart data - use historical if available, otherwise show current data
  const prepareChartData = () => {
    // If we have historical data from API, use it
    if (historicalData && historicalData.length > 0) {
      return historicalData;
    }
    
    // Otherwise, create a simple chart with current data point
    // This ensures the chart always shows something
    const now = new Date();
    return [
      {
        timestamp: new Date(now.getTime() - 3600000).toISOString(), // 1 hour ago
        congestion_percentage: Math.max(0, trafficData.congestion_percentage - 10),
        avg_delay_minutes: Math.max(0, trafficData.avg_delay_minutes - 3)
      },
      {
        timestamp: now.toISOString(), // Now
        congestion_percentage: trafficData.congestion_percentage,
        avg_delay_minutes: trafficData.avg_delay_minutes
      }
    ];
  };

  const chartData = prepareChartData();

  return (
    <div className="space-y-6">
      {/* Skip to main content link for keyboard users */}
      <a 
        href="#main-traffic-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-purple-600 focus:text-white focus:rounded-lg"
      >
        Skip to main traffic content
      </a>

      {/* Page Header */}
      <header className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className={`text-3xl font-bold ${colors.text}`} id="page-title">
              Traffic Visual Analysis
            </h1>
            <p className={`${colors.textSecondary} mt-1`}>
              Real-time traffic monitoring • {currentCity?.name}
            </p>
          </div>
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all
              focus:outline-none focus:ring-2 ${colors.focusRing}
              ${colors.primaryBg} text-white hover:shadow-lg disabled:opacity-50
            `}
            aria-label="Refresh traffic data"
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
      <div 
        id="main-traffic-content" 
        className="grid grid-cols-1 lg:grid-cols-4 gap-6"
        role="main"
        aria-labelledby="page-title"
      >
        {/* City Selector - Sidebar */}
        <aside className="lg:col-span-1" aria-label="City selection">
          <CitySelector 
            selectedCity={selectedCity}
            onCityChange={onCityChange}
            cities={cities}
          />
        </aside>

        {/* Traffic Data - Main Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Congestion Gauge Section */}
          <section 
            className={`${colors.cardBg} backdrop-blur-xl rounded-2xl p-6 border ${colors.cardBorder} shadow-xl`}
            aria-labelledby="congestion-heading"
          >
            <h2 id="congestion-heading" className={`text-xl font-bold ${colors.text} mb-6`}>
              Current Congestion Level
            </h2>
            <div className="flex justify-center">
              <TrafficGauge 
                percentage={trafficData.congestion_percentage} 
                label="Congestion"
              />
            </div>
          </section>

          {/* Key Metrics Section */}
          <section aria-labelledby="metrics-heading">
            <h2 id="metrics-heading" className="sr-only">Key Traffic Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <MetricCard
                icon={Timer}
                label="Average Delay"
                value={trafficData.avg_delay_minutes}
                unit="min"
                trend={5}
                color="orange"
              />
              <MetricCard
                icon={AlertTriangle}
                label="Active Incidents"
                value={trafficData.incidents_detected}
                color="red"
              />
              <MetricCard
                icon={Gauge}
                label="Average Speed"
                value={trafficData.avg_speed_kmh}
                unit="km/h"
                color="green"
              />
            </div>
          </section>

          {/* Historical Chart Section */}
          <section aria-labelledby="chart-heading">
            <h2 id="chart-heading" className="sr-only">Traffic Trends</h2>
            <TrafficChart data={chartData} />
            {historicalData && historicalData.length === 0 && (
              <div className={`mt-2 text-center ${colors.textMuted} text-sm`}>
                <p>📊 Showing current data. Historical trends will appear as more data is collected.</p>
              </div>
            )}
          </section>

          {/* Color Analysis Section */}
          <section aria-labelledby="color-heading">
            <h2 id="color-heading" className="sr-only">Visual Color Analysis</h2>
            <ColorAnalysis colorData={trafficData.color_analysis} />
          </section>
        </div>
      </div>

      {/* Live region for dynamic updates */}
      <div 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        id="traffic-updates"
      />
    </div>
  );
};

export default TrafficPage;