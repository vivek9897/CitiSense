import React, { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './contexts/themeContext';
import Navigation from './components/Navigation';
import TrafficPage from './pages/TrafficPage';
import WeatherPage from './pages/WeatherPage';
import TfLPage from './pages/TfLPage';
import ComparisonPage from './pages/ComparisonPage';

// Mock data import for fallback
import * as MockData from './mockData';

// Cities configuration
const CITIES = [
  { id: 'london', name: 'London', route: 'Central London to Heathrow' },
  { id: 'colchester', name: 'Colchester', route: 'Colchester Town to A12' },
  { id: 'manchester', name: 'Manchester', route: 'City Centre to Airport' }
];

// API Base URL - change this to your backend URL
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const AppContent = () => {
  const { isDark, colors } = useTheme();
  const [currentPage, setCurrentPage] = useState('traffic');
  const [selectedCity, setSelectedCity] = useState('london');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // State for real API data
  const [trafficData, setTrafficData] = useState({
    route_origin: 'Central London',
    route_destination: 'Heathrow Airport',
    congestion_percentage: 0,
    avg_delay_minutes: 0,
    incidents_detected: 0,
    avg_speed_kmh: 0,
    color_analysis: {
      red_pixels: 0,
      orange_pixels: 0,
      yellow_pixels: 0,
      green_pixels: 0,
      dark_red_pixels: 0,
      total_analyzed: 0
    }
  });

  const [historicalData, setHistoricalData] = useState([]);
  const [weatherData, setWeatherData] = useState({});
  const [tflData, setTflData] = useState({});

  /**
   * Fetch data from backend API
   */
  const fetchData = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setIsRefreshing(true);
    
    try {
      console.log('🔄 Fetching data from API:', API_BASE_URL);
      
      // Fetch all data in parallel
      const [trafficRes, historyRes, weatherRes, tflRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/traffic/current`).catch(err => {
          console.error('Traffic API error:', err);
          return { ok: false };
        }),
        fetch(`${API_BASE_URL}/api/traffic/history?hours=24&page_size=50`).catch(err => {
          console.error('History API error:', err);
          return { ok: false };
        }),
        fetch(`${API_BASE_URL}/api/weather/all`).catch(err => {
          console.error('Weather API error:', err);
          return { ok: false };
        }),
        fetch(`${API_BASE_URL}/api/tfl/all`).catch(err => {
          console.error('TfL API error:', err);
          return { ok: false };
        })
      ]);

      let dataFetched = false;

      // Parse traffic data
      if (trafficRes.ok) {
        const traffic = await trafficRes.json();
        console.log('✅ Traffic data:', traffic);
        setTrafficData({
          route_origin: traffic.route_origin || 'Central London',
          route_destination: traffic.route_destination || 'Heathrow Airport',
          congestion_percentage: traffic.congestion_percentage || 0,
          avg_delay_minutes: traffic.avg_delay_minutes || 0,
          incidents_detected: traffic.incidents_detected || 0,
          avg_speed_kmh: traffic.avg_speed_kmh || 0,
          color_analysis: traffic.color_analysis || {
            red_pixels: 0,
            orange_pixels: 0,
            yellow_pixels: 0,
            green_pixels: 0,
            dark_red_pixels: 0,
            total_analyzed: 0
          }
        });
        dataFetched = true;
      } else {
        console.warn('⚠️ Using mock traffic data');
        setTrafficData(MockData.getCurrentTraffic());
      }

      // Parse historical data
      if (historyRes.ok) {
        const history = await historyRes.json();
        console.log('✅ History data:', history);
        setHistoricalData(history.data || []);
        dataFetched = true;
      } else {
        console.warn('⚠️ Using mock history data');
        setHistoricalData(MockData.getHistoricalTraffic());
      }

      // Parse weather data
      if (weatherRes.ok) {
        const weather = await weatherRes.json();
        console.log('✅ Weather data:', weather);
        setWeatherData(weather);
        dataFetched = true;
      } else {
        console.warn('⚠️ Using mock weather data');
        setWeatherData(MockData.getAllWeather());
      }

      // Parse TfL data
      if (tflRes.ok) {
        const tfl = await tflRes.json();
        console.log('✅ TfL data:', tfl);
        // Handle both formats: { cities: {...} } or direct {...}
        setTflData(tfl.cities || tfl);
        dataFetched = true;
      } else {
        console.warn('⚠️ Using mock TfL data');
        setTflData(MockData.getAllTfLData());
      }

      if (dataFetched) {
        console.log('✅ Data fetched successfully from API');
      } else {
        console.warn('⚠️ All API calls failed, using mock data');
      }

      setLastUpdate(new Date());
      
    } catch (error) {
      console.error('❌ Error fetching data:', error);
      // Fallback to mock data on error
      setTrafficData(MockData.getCurrentTraffic());
      setHistoricalData(MockData.getHistoricalTraffic());
      setWeatherData(MockData.getAllWeather());
      setTflData(MockData.getAllTfLData());
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  /**
   * Handle refresh button click
   * Triggers backend scraping then fetches new data
   */
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      console.log('🔄 Triggering backend scraping...');
      
      // Trigger backend to scrape new data
      const response = await fetch(`${API_BASE_URL}/api/data/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Backend scraping complete:', result);
        
        // Wait a moment for data to be saved to database
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Fetch the updated data
        await fetchData(false);
        
        // Announce to screen readers
        const announcement = document.getElementById('global-announcement');
        if (announcement) {
          announcement.textContent = 'Data refreshed successfully';
        }
      } else {
        console.error('❌ Backend refresh failed:', response.status);
        alert('Failed to refresh data from backend. Check console for details.');
        setIsRefreshing(false);
      }
    } catch (error) {
      console.error('❌ Error triggering refresh:', error);
      alert('Could not connect to backend. Make sure backend is running on ' + API_BASE_URL);
      setIsRefreshing(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    console.log('🚀 App mounted, fetching initial data...');
    fetchData(true);
  }, []);

  // Auto-refresh every 2 minutes (120 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('⏰ Auto-refreshing data...');
      fetchData(false);
    }, 120000); // 2 minutes
    
    return () => clearInterval(interval);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'traffic':
        return (
          <TrafficPage
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            cities={CITIES}
            trafficData={trafficData}
            historicalData={historicalData}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        );
      case 'weather':
        return (
          <WeatherPage
            weatherData={weatherData}
            cities={CITIES}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        );
      case 'tfl':
        return (
          <TfLPage
            tflData={tflData}
            cities={CITIES}
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        );
      case 'comparison':
        return (
          <ComparisonPage
            trafficData={trafficData}
            tflData={tflData}
            weatherData={weatherData}
            cities={CITIES}
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            onRefresh={handleRefresh}
            isRefreshing={isRefreshing}
          />
        );
      default:
        return null;
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-purple-400 mx-auto"></div>
            <div className="animate-ping absolute top-0 left-1/2 transform -translate-x-1/2 rounded-full h-24 w-24 border-4 border-purple-300 opacity-20"></div>
          </div>
          <p className="mt-6 text-white text-xl font-semibold">Loading Traffic Intelligence...</p>
          <p className="mt-2 text-purple-300 text-sm">Fetching real-time data from API</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${colors.backgroundGradient} transition-colors duration-300`}>
      {/* Skip to main content - first focusable element */}
      <a 
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-6 focus:py-3 focus:bg-purple-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2"
      >
        Skip to main content
      </a>

      {/* Navigation */}
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />

      {/* Main Content */}
      <main 
        id="main-content" 
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        role="main"
        tabIndex={-1}
      >
        {renderPage()}
      </main>

      {/* Footer */}
      <footer 
        className={`${colors.cardBg} border-t ${colors.cardBorder} mt-12`}
        role="contentinfo"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <p className={`${colors.textSecondary} text-sm`}>
              Traffic Intelligence Hub © 2025 •
            </p>
            <p className={`${colors.textMuted} text-xs mt-2`}>
              Last updated: {lastUpdate.toLocaleString('en-GB')} • API: {API_BASE_URL}
            </p>
          </div>
        </div>
      </footer>

      {/* Global announcement for screen readers */}
      <div 
        id="global-announcement" 
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;