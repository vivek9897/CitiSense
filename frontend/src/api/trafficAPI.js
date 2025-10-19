// Traffic Intelligence Hub - API Integration
// Configure your backend API endpoint here

// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';
// Helper function for API calls with error handling
const fetchWithErrorHandling = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Get current traffic data for a specific city
export const getCurrentTraffic = async (cityId = 'london') => {
  try {
    const data = await fetchWithErrorHandling(`${API_BASE_URL}/api/traffic/current?city=${cityId}`);
    return data;
  } catch (error) {
    console.error('Error fetching current traffic:', error);
    throw error;
  }
};

// Get historical traffic data
export const getTrafficHistory = async (hours = 24, cityId = 'london') => {
  try {
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/api/traffic/history?hours=${hours}&city=${cityId}`
    );
    return data;
  } catch (error) {
    console.error('Error fetching traffic history:', error);
    throw error;
  }
};

// Get current weather for a specific city
export const getCurrentWeather = async (cityId = 'london') => {
  try {
    const data = await fetchWithErrorHandling(`${API_BASE_URL}/api/weather/current?city=${cityId}`);
    return data;
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw error;
  }
};

// Get all weather data for all cities
export const getAllWeather = async () => {
  try {
    const data = await fetchWithErrorHandling(`${API_BASE_URL}/api/weather/all`);
    return data;
  } catch (error) {
    console.error('Error fetching all weather:', error);
    throw error;
  }
};

// Get current TfL data for a specific city
export const getCurrentTfL = async (cityId = 'london') => {
  try {
    const data = await fetchWithErrorHandling(`${API_BASE_URL}/api/tfl/current?city=${cityId}`);
    return data;
  } catch (error) {
    console.error('Error fetching TfL data:', error);
    throw error;
  }
};

// Get all TfL data for all cities
export const getAllTfLData = async () => {
  try {
    const data = await fetchWithErrorHandling(`${API_BASE_URL}/api/tfl/all`);
    return data;
  } catch (error) {
    console.error('Error fetching all TfL data:', error);
    throw error;
  }
};

// Trigger backend to refresh/scrape new data
export const refreshData = async (cityId = 'london') => {
  try {
    const data = await fetchWithErrorHandling(
      `${API_BASE_URL}/api/refresh?city=${cityId}`,
      { method: 'POST' }
    );
    return data;
  } catch (error) {
    console.error('Error refreshing data:', error);
    throw error;
  }
};

// Get system status
export const getSystemStatus = async () => {
  try {
    const data = await fetchWithErrorHandling(`${API_BASE_URL}/api/status`);
    return data;
  } catch (error) {
    console.error('Error fetching system status:', error);
    throw error;
  }
};

// Export all functions
export default {
  getCurrentTraffic,
  getTrafficHistory,
  getCurrentWeather,
  getAllWeather,
  getCurrentTfL,
  getAllTfLData,
  refreshData,
  getSystemStatus,
};