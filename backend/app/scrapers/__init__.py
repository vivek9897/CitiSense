"""
Scraping Orchestrator
Coordinates all scrapers and stores data in database
"""
import logging
import time
from typing import Dict, List
from datetime import datetime
from sqlalchemy.orm import Session

from app.scrapers.traffic_scraper import get_traffic_scraper
from app.scrapers.weather_scraper import get_weather_scraper
from app.scrapers.tfl_scraper import get_tfl_scraper
from app.models import TrafficMeasurement, WeatherMeasurement, TfLTrafficData

logger = logging.getLogger(__name__)


class ScrapingOrchestrator:
    """Coordinates all scrapers and handles database storage"""
    
    def __init__(self, db: Session):
        self.db = db
        self.traffic_scraper = get_traffic_scraper()
        self.weather_scraper = get_weather_scraper()
        self.tfl_scraper = get_tfl_scraper()
    
    def run_all_scrapers(self) -> Dict:
        """Run all scrapers and store results in database"""
        logger.info("=" * 60)
        logger.info("STARTING SCRAPING ORCHESTRATION")
        logger.info("=" * 60)
        
        start_time = time.time()
        results = []
        total_data_points = 0
        
        # 1. Traffic Scraper
        traffic_result = self._run_traffic_scraper()
        results.append(traffic_result)
        total_data_points += traffic_result['data_points']
        
        # 2. Weather Scraper
        weather_result = self._run_weather_scraper()
        results.append(weather_result)
        total_data_points += weather_result['data_points']
        
        # 3. TfL Scraper
        tfl_result = self._run_tfl_scraper()
        results.append(tfl_result)
        total_data_points += tfl_result['data_points']
        
        total_duration = time.time() - start_time
        success = all(r['success'] for r in results)
        
        logger.info("=" * 60)
        logger.info(f"SCRAPING COMPLETE: {total_data_points} data points in {total_duration:.2f}s")
        logger.info("=" * 60)
        
        return {
            'success': success,
            'timestamp': datetime.utcnow(),
            'results': results,
            'total_data_points': total_data_points,
            'total_duration_seconds': round(total_duration, 2),
            'message': f"Scraped {total_data_points} data points successfully" if success else "Some scrapers failed"
        }
    
    def _run_traffic_scraper(self) -> Dict:
        """Run traffic scraper and store in database"""
        logger.info("Running Traffic Scraper (Google Maps Visual Analysis)...")
        
        start_time = time.time()
        
        try:
            # Run traffic scraper - returns list of route results
            scrape_results = self.traffic_scraper.scrape_london_traffic()
            
            if not scrape_results or len(scrape_results) == 0:
                raise Exception("Traffic scraper returned no data")
            
            # Store each route measurement
            data_points = 0
            for route_data in scrape_results:
                try:
                    if not route_data.get('success'):
                        logger.warning(f"Skipping failed route: {route_data.get('route_name')}")
                        continue
                    
                    # Extract visual analysis metrics
                    visual_analysis = route_data.get('visual_analysis', {})
                    color_breakdown = route_data.get('color_breakdown', {})
                    dom_data = route_data.get('dom_data', {})
                    
                    # Build color_analysis for database (transform format)
                    color_analysis_data = {
                        'red_pixels': color_breakdown.get('red', {}).get('pixel_count', 0),
                        'orange_pixels': color_breakdown.get('orange', {}).get('pixel_count', 0),
                        'yellow_pixels': color_breakdown.get('yellow', {}).get('pixel_count', 0),
                        'green_pixels': color_breakdown.get('green', {}).get('pixel_count', 0),
                        'dark_red_pixels': color_breakdown.get('dark_red', {}).get('pixel_count', 0),
                        'total_analyzed': sum([
                            color_breakdown.get('red', {}).get('pixel_count', 0),
                            color_breakdown.get('orange', {}).get('pixel_count', 0),
                            color_breakdown.get('yellow', {}).get('pixel_count', 0),
                            color_breakdown.get('green', {}).get('pixel_count', 0),
                            color_breakdown.get('dark_red', {}).get('pixel_count', 0)
                        ])
                    }
                    
                    logger.info(f"Route: {route_data['route_name']}")
                    logger.info(f"  Color analysis: {color_analysis_data}")
                    logger.info(f"  Congestion: {visual_analysis.get('congestion_percentage', 0)}%")
                    logger.info(f"  Speed: {visual_analysis.get('estimated_speed_kmh', 0)} km/h")
                    
                    # Extract delay from DOM data
                    delay_minutes = 0.0
                    if dom_data:
                        traffic_status = dom_data.get('traffic_status', '')
                        if traffic_status:
                            import re
                            delay_match = re.search(r'(\d+)\s*min.*slower', str(traffic_status))
                            if delay_match:
                                delay_minutes = float(delay_match.group(1))
                    
                    # Create database record
                    measurement = TrafficMeasurement(
                        location=route_data.get('start_location', 'Unknown'),
                        route_name=route_data.get('route_name', 'Unknown'),
                        start_location=route_data.get('start_location', ''),
                        end_location=route_data.get('end_location', ''),
                        
                        congestion_percentage=visual_analysis.get('congestion_percentage', 0),
                        avg_speed_kmh=visual_analysis.get('estimated_speed_kmh', 0),
                        delay_minutes=route_data.get('delay_minutes', 0),
                        incidents_count=0,
                        
                        screenshot_path=route_data.get('screenshot', ''),
                        color_analysis=color_analysis_data,  # Store the transformed data
                        raw_data=route_data,  # Store full scraper output
                        extraction_method='google_maps_visual_analysis'
                    )
                    
                    self.db.add(measurement)
                    data_points += 1
                    
                except Exception as e:
                    logger.error(f"Error storing traffic measurement: {e}")
                    import traceback
                    traceback.print_exc()
                    continue
            
            # Commit all measurements
            self.db.commit()
            
            duration = time.time() - start_time
            
            logger.info(f"✅ Traffic scraper: {data_points} measurements stored in {duration:.2f}s")
            
            return {
                'scraper': 'traffic',
                'success': True,
                'data_points': data_points,
                'duration_seconds': round(duration, 2),
                'error': None
            }
            
        except Exception as e:
            logger.error(f"❌ Traffic scraper failed: {e}")
            import traceback
            traceback.print_exc()
            self.db.rollback()
            
            return {
                'scraper': 'traffic',
                'success': False,
                'data_points': 0,
                'duration_seconds': round(time.time() - start_time, 2),
                'error': str(e)
            }
    
    def _run_weather_scraper(self) -> Dict:
        """Run weather scraper for ALL cities and store in database"""
        logger.info("Running Weather Scraper (OpenWeatherMap) for all cities...")
        
        start_time = time.time()
        cities = {
            'london': 'London,GB',
            'colchester': 'Colchester,GB',
            'manchester': 'Manchester,GB'
        }
        
        data_points = 0
        
        try:
            for city_id, city_location in cities.items():
                try:
                    weather_data = self.weather_scraper.get_weather(location=city_location)
                    
                    if not weather_data.get('success'):
                        logger.warning(f"Weather scraper failed for {city_id}: {weather_data.get('error')}")
                        continue
                    
                    measurement = WeatherMeasurement(
                        location=weather_data.get('location', city_location),
                        temperature=weather_data.get('temperature', 0),
                        feels_like=weather_data.get('feels_like', 0),
                        condition=weather_data.get('condition', 'Unknown'),
                        description=weather_data.get('description', ''),
                        humidity=weather_data.get('humidity', 0),
                        wind_speed=weather_data.get('wind_speed', 0),
                        wind_direction=weather_data.get('wind_direction'),
                        pressure=weather_data.get('pressure'),
                        visibility=weather_data.get('visibility'),
                        raw_data=weather_data.get('raw_data', {})
                    )
                    
                    self.db.add(measurement)
                    data_points += 1
                    
                except Exception as e:
                    logger.error(f"Error storing weather for {city_id}: {e}")
                    continue
            
            self.db.commit()
            duration = time.time() - start_time
            logger.info(f"✅ Weather scraper: {data_points} measurements stored in {duration:.2f}s")
            
            return {
                'scraper': 'weather',
                'success': data_points > 0,
                'data_points': data_points,
                'duration_seconds': round(duration, 2),
                'error': None
            }
            
        except Exception as e:
            logger.error(f"❌ Weather scraper failed: {e}")
            self.db.rollback()
            return {
                'scraper': 'weather',
                'success': False,
                'data_points': 0,
                'duration_seconds': round(time.time() - start_time, 2),
                'error': str(e)
            }
    
    def _run_tfl_scraper(self) -> Dict:
        """Run TfL scraper and store in database"""
        logger.info("Running TfL Scraper (Transport for London API)...")
        
        start_time = time.time()
        
        try:
            tfl_data = self.tfl_scraper.get_traffic_summary()
            
            if not tfl_data.get('success'):
                raise Exception(tfl_data.get('error', 'TfL scraper failed'))
            
            measurement = TfLTrafficData(
                route_id=tfl_data.get('route_id', 'unknown'),
                route_name=tfl_data.get('route_name', 'Unknown'),
                
                severity_percentage=tfl_data.get('severity_percentage', 0),
                disruptions_count=tfl_data.get('disruptions_count', 0),
                status=tfl_data.get('status', 'Unknown'),
                affected_routes=tfl_data.get('affected_routes', []),
                
                raw_data=tfl_data.get('raw_data', {})
            )
            
            self.db.add(measurement)
            self.db.commit()
            
            duration = time.time() - start_time
            logger.info(f"✅ TfL scraper: 1 measurement stored in {duration:.2f}s")
            
            return {
                'scraper': 'tfl',
                'success': True,
                'data_points': 1,
                'duration_seconds': round(duration, 2),
                'error': None
            }
            
        except Exception as e:
            logger.error(f"❌ TfL scraper failed: {e}")
            self.db.rollback()
            
            return {
                'scraper': 'tfl',
                'success': False,
                'data_points': 0,
                'duration_seconds': round(time.time() - start_time, 2),
                'error': str(e)
            }


def run_scraping_orchestration(db: Session) -> Dict:
    """Main entry point for scraping orchestration"""
    orchestrator = ScrapingOrchestrator(db)
    return orchestrator.run_all_scrapers()
