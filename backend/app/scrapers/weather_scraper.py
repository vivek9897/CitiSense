"""
Weather Scraper - OpenWeatherMap API Client
Simple HTTP requests - no anti-bot needed!
"""
import requests
import logging
from typing import Dict, Optional
from datetime import datetime

from app.config import settings

logger = logging.getLogger(__name__)


class WeatherScraper:
    """
    Fetches weather data from OpenWeatherMap API
    Free tier: 1000 calls/day, 60 calls/minute
    """
    
    BASE_URL = "https://api.openweathermap.org/data/2.5/weather"
    
    def __init__(self):
        self.api_key = settings.OPENWEATHER_API_KEY
        self.location = settings.OPENWEATHER_LOCATION
        
    def get_weather(self, location: Optional[str] = None) -> Dict:
        """
        Fetch current weather data
        
        Args:
            location: City name (e.g., "London,GB"). Uses config default if None.
            
        Returns:
            Dict with weather data or error info
        """
        location = location or self.location
        
        logger.info(f"Fetching weather for: {location}")
        
        try:
            # Build request parameters
            params = {
                "q": location,
                "appid": self.api_key,
                "units": "metric",  # Celsius, km/h
                "lang": "en"
            }
            
            # Make API request
            response = requests.get(
                self.BASE_URL,
                params=params,
                timeout=settings.SCRAPING_TIMEOUT
            )
            
            # Check for errors
            if response.status_code != 200:
                logger.error(f"OpenWeatherMap API error: {response.status_code} - {response.text}")
                return {
                    'success': False,
                    'error': f"API returned status {response.status_code}",
                    'raw_response': response.text
                }
            
            # Parse JSON response
            data = response.json()
            
            # Extract relevant fields
            result = {
                'success': True,
                'timestamp': datetime.utcnow().isoformat(),
                'location': location,
                
                # Temperature
                'temperature': data['main']['temp'],
                'feels_like': data['main']['feels_like'],
                'temp_min': data['main']['temp_min'],
                'temp_max': data['main']['temp_max'],
                
                # Weather condition
                'condition': data['weather'][0]['main'],  # Clear, Clouds, Rain, etc.
                'description': data['weather'][0]['description'],  # More detailed
                'icon': data['weather'][0]['icon'],
                
                # Other metrics
                'humidity': data['main']['humidity'],  # Percentage
                'pressure': data['main']['pressure'],  # hPa
                
                # Wind
                'wind_speed': data['wind']['speed'] * 3.6,  # Convert m/s to km/h
                'wind_direction': data['wind'].get('deg', None),  # Degrees
                
                # Visibility
                'visibility': data.get('visibility', None),  # Meters
                
                # Clouds
                'cloudiness': data['clouds']['all'],  # Percentage
                
                # Raw data for storage
                'raw_data': data
            }
            
            logger.info(f"✅ Weather data retrieved: {result['temperature']}°C, {result['condition']}")
            
            return result
            
        except requests.RequestException as e:
            logger.error(f"Network error fetching weather: {e}")
            return {
                'success': False,
                'error': f"Network error: {str(e)}"
            }
            
        except KeyError as e:
            logger.error(f"Unexpected API response format: {e}")
            return {
                'success': False,
                'error': f"Invalid API response: missing field {e}"
            }
            
        except Exception as e:
            logger.error(f"Unexpected error in weather scraper: {e}")
            return {
                'success': False,
                'error': str(e)
            }
        
    def get_weather_all_cities(self) -> Dict:
        """
        Fetch weather for all cities
        Returns dict with city_id as keys
        """
        cities = {
            'london': 'London,GB',
            'colchester': 'Colchester,GB',
            'manchester': 'Manchester,GB'
        }
        
        results = {}
        for city_id, city_name in cities.items():
            try:
                weather_data = self.get_weather(location=city_name)
                if weather_data.get('success'):
                    results[city_id] = weather_data
                else:
                    logger.warning(f"Failed to get weather for {city_name}")
            except Exception as e:
                logger.error(f"Error fetching weather for {city_name}: {e}")
        
        return {
            'success': len(results) > 0,
            'cities': results,
            'timestamp': datetime.utcnow().isoformat()
        }
    def get_forecast(self, location: Optional[str] = None, days: int = 5) -> Dict:
        """
        Get weather forecast (optional - not required for assignment)
        
        Args:
            location: City name
            days: Number of days (max 5 on free tier)
            
        Returns:
            Dict with forecast data
        """
        location = location or self.location
        
        logger.info(f"Fetching {days}-day forecast for: {location}")
        
        try:
            params = {
                "q": location,
                "appid": self.api_key,
                "units": "metric",
                "cnt": days * 8  # API returns 3-hour intervals
            }
            
            response = requests.get(
                "https://api.openweathermap.org/data/2.5/forecast",
                params=params,
                timeout=settings.SCRAPING_TIMEOUT
            )
            
            if response.status_code != 200:
                return {
                    'success': False,
                    'error': f"API returned status {response.status_code}"
                }
            
            data = response.json()
            
            # Parse forecast data
            forecasts = []
            for item in data['list']:
                forecasts.append({
                    'timestamp': item['dt_txt'],
                    'temperature': item['main']['temp'],
                    'condition': item['weather'][0]['main'],
                    'description': item['weather'][0]['description']
                })
            
            return {
                'success': True,
                'location': location,
                'forecasts': forecasts,
                'raw_data': data
            }
            
        except Exception as e:
            logger.error(f"Error fetching forecast: {e}")
            return {
                'success': False,
                'error': str(e)
            }


# Singleton instance
_weather_scraper = None

def get_weather_scraper() -> WeatherScraper:
    """Get or create weather scraper instance"""
    global _weather_scraper
    if _weather_scraper is None:
        _weather_scraper = WeatherScraper()
    return _weather_scraper