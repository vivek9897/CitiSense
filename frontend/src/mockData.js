// Mock data for multiple cities

export const CITIES = [
  { id: 'london', name: 'London', route: 'Central London to Heathrow' },
  { id: 'colchester', name: 'Colchester', route: 'Colchester Town to A12' },
  { id: 'manchester', name: 'Manchester', route: 'City Centre to Airport' }
];

// Traffic data by city
export const getCurrentTraffic = (cityId = 'london') => {
  const trafficData = {
    london: {
      route_origin: 'Central London',
      route_destination: 'Heathrow Airport',
      congestion_percentage: 67,
      avg_delay_minutes: 15,
      incidents_detected: 3,
      avg_speed_kmh: 34,
      color_analysis: {
        red_pixels: 20430,
        orange_pixels: 5200,
        yellow_pixels: 3100,
        green_pixels: 7723,
        dark_red_pixels: 4660,
        total_analyzed: 41113
      }
    },
    colchester: {
      route_origin: 'Colchester Town',
      route_destination: 'A12 Junction',
      congestion_percentage: 42,
      avg_delay_minutes: 8,
      incidents_detected: 1,
      avg_speed_kmh: 52,
      color_analysis: {
        red_pixels: 8500,
        orange_pixels: 3200,
        yellow_pixels: 2100,
        green_pixels: 15200,
        dark_red_pixels: 1800,
        total_analyzed: 30800
      }
    },
    manchester: {
      route_origin: 'Manchester City Centre',
      route_destination: 'Manchester Airport',
      congestion_percentage: 55,
      avg_delay_minutes: 12,
      incidents_detected: 2,
      avg_speed_kmh: 41,
      color_analysis: {
        red_pixels: 16200,
        orange_pixels: 4500,
        yellow_pixels: 2800,
        green_pixels: 10300,
        dark_red_pixels: 3500,
        total_analyzed: 37300
      }
    }
  };
  
  return trafficData[cityId] || trafficData.london;
};

// Historical traffic data
export const getHistoricalTraffic = (cityId = 'london', hours = 24) => {
  const baseData = {
    london: [45, 52, 58, 62, 67, 65, 58, 52],
    colchester: [25, 32, 38, 42, 38, 35, 30, 28],
    manchester: [38, 45, 52, 55, 52, 48, 42, 40]
  };
  
  const cityData = baseData[cityId] || baseData.london;
  const now = new Date();
  
  return cityData.map((congestion, i) => ({
    timestamp: new Date(now - (7 - i) * 3600000).toISOString(),
    congestion_percentage: congestion,
    avg_delay_minutes: Math.round(congestion * 0.25)
  }));
};

// Weather data by city
export const getWeather = (cityId = 'london') => {
  const weatherData = {
    london: {
      temperature: 12,
      feels_like: 10,
      condition: 'Cloudy',
      wind_speed: 18,
      humidity: 65,
      location: 'London, UK'
    },
    colchester: {
      temperature: 11,
      feels_like: 9,
      condition: 'Rainy',
      wind_speed: 22,
      humidity: 75,
      location: 'Colchester, UK'
    },
    manchester: {
      temperature: 10,
      feels_like: 8,
      condition: 'Cloudy',
      wind_speed: 25,
      humidity: 70,
      location: 'Manchester, UK'
    }
  };
  
  return weatherData[cityId] || weatherData.london;
};

// TfL data by city (extended to support all cities)
export const getTfLData = (cityId = 'london') => {
  const tflData = {
    london: {
      severity_percentage: 55,
      disruptions_count: 8,
      avg_impact: 'Moderate',
      peak_severity: 72,
      lowest_severity: 35
    },
    colchester: {
      severity_percentage: 42,
      disruptions_count: 3,
      avg_impact: 'Low',
      peak_severity: 58,
      lowest_severity: 25
    },
    manchester: {
      severity_percentage: 48,
      disruptions_count: 5,
      avg_impact: 'Moderate',
      peak_severity: 65,
      lowest_severity: 30
    }
  };
  
  return tflData[cityId] || tflData.london;
};

// Get all weather data for all cities
export const getAllWeather = () => {
  return {
    london: getWeather('london'),
    colchester: getWeather('colchester'),
    manchester: getWeather('manchester')
  };
};

// Get all TfL data for all cities
export const getAllTfLData = () => {
  return {
    london: getTfLData('london'),
    colchester: getTfLData('colchester'),
    manchester: getTfLData('manchester')
  };
};

export default {
  CITIES,
  getCurrentTraffic,
  getHistoricalTraffic,
  getWeather,
  getTfLData,
  getAllWeather,
  getAllTfLData
};