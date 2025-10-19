"""
TfL (Transport for London) Traffic Data Scraper
Focused on A4 corridor (London to Heathrow route)
Uses official TfL Unified API - no authentication required for basic endpoints
"""
import requests
import logging
from typing import Dict, List, Optional
from datetime import datetime

from app.config import settings

logger = logging.getLogger(__name__)


class TfLScraper:
    """
    Fetches traffic data from Transport for London API
    FOCUSED ON A4 CORRIDOR (London to Heathrow route)
    
    Endpoints used:
    - Road corridors (traffic flow)
    - Road disruptions (incidents)
    
    No API key needed for basic access!
    """
    
    BASE_URL = settings.TFL_API_BASE_URL
    
    # Target corridor for London to Heathrow
    TARGET_CORRIDOR = "A4"
    CORRIDOR_NAME = "London to Heathrow (A4/M4)"
    
    # Map TfL severity to percentage (for comparison with visual data)
    SEVERITY_MAPPING = {
        'Minimal': 10,
        'Minor': 25,
        'Moderate': 50,
        'Serious': 75,
        'Severe': 90,
        'Closure': 100
    }
    
    def __init__(self):
        pass
    
    def get_road_disruptions(self, severity: Optional[str] = None) -> Dict:
        """
        Get current road disruptions across London
        FILTERED for A4/Heathrow area
        
        Args:
            severity: Filter by severity (Minimal, Minor, Moderate, Serious, Severe)
            
        Returns:
            Dict with disruption data
        """
        logger.info("Fetching TfL road disruptions...")
        
        try:
            # Build URL
            url = f"{self.BASE_URL}/Road/all/Disruption"
            
            params = {}
            if severity:
                params['severity'] = severity
            
            # Make request
            response = requests.get(
                url,
                params=params,
                timeout=settings.SCRAPING_TIMEOUT
            )
            
            if response.status_code != 200:
                logger.error(f"TfL API error: {response.status_code}")
                return {
                    'success': False,
                    'error': f"API returned status {response.status_code}"
                }
            
            all_disruptions = response.json()
            
            # Filter for A4 and Heathrow-related disruptions
            a4_disruptions = []
            total_severity_score = 0
            
            for disruption in all_disruptions:
                location = disruption.get('location', '').lower()
                corridor_ids = [c.lower() for c in disruption.get('corridorIds', [])]
                
                # Check if disruption affects A4/M4/Heathrow
                if (
                    'a4' in location or 
                    'a4' in corridor_ids or
                    'm4' in location or
                    'm4' in corridor_ids or
                    'heathrow' in location or
                    'great west road' in location
                ):
                    severity_level = disruption.get('severity', 'Unknown')
                    severity_score = self.SEVERITY_MAPPING.get(severity_level, 0)
                    total_severity_score += severity_score
                    
                    a4_disruptions.append({
                        'id': disruption.get('id'),
                        'location': disruption.get('location', 'Unknown'),
                        'severity': severity_level,
                        'severity_score': severity_score,
                        'category': disruption.get('category', 'Unknown'),
                        'subCategory': disruption.get('subCategory', ''),
                        'comments': disruption.get('comments', ''),
                        'currentUpdate': disruption.get('currentUpdate', ''),
                        'corridorIds': disruption.get('corridorIds', [])
                    })
            
            # Calculate average severity for A4 only
            avg_severity = 0
            if len(a4_disruptions) > 0:
                avg_severity = total_severity_score / len(a4_disruptions)
            
            result = {
                'success': True,
                'timestamp': datetime.utcnow().isoformat(),
                'disruptions_count': len(a4_disruptions),
                'disruptions': a4_disruptions,
                'severity_percentage': round(avg_severity, 2),
                'status': self._determine_status(avg_severity),
                'total_london_disruptions': len(all_disruptions),
                'raw_data': a4_disruptions
            }
            
            logger.info(
                f"✅ TfL disruptions retrieved: {len(a4_disruptions)} disruptions "
                f"on A4/Heathrow (out of {len(all_disruptions)} total London disruptions), "
                f"{avg_severity:.2f}% severity"
            )
            
            return result
            
        except Exception as e:
            logger.error(f"Error fetching TfL disruptions: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def get_corridor_status(self, corridor_id: str = None) -> Dict:
        """
        Get traffic status for A4 corridor specifically
        
        Args:
            corridor_id: Corridor ID (defaults to A4)
            
        Returns:
            Dict with corridor status data
        """
        corridor_id = corridor_id or self.TARGET_CORRIDOR
        
        logger.info(f"Fetching corridor status for: {corridor_id}")
        
        try:
            url = f"{self.BASE_URL}/Road/{corridor_id}/Status"
            
            response = requests.get(url, timeout=settings.SCRAPING_TIMEOUT)
            
            if response.status_code != 200:
                logger.warning(f"Failed to get status for {corridor_id}")
                return {
                    'success': False,
                    'error': f"API returned status {response.status_code}"
                }
            
            data = response.json()
            
            results = []
            if data:
                for item in data:
                    results.append({
                        'corridor_id': corridor_id,
                        'display_name': item.get('displayName', corridor_id),
                        'status_severity': item.get('statusSeverity', 'Unknown'),
                        'status_description': item.get('statusSeverityDescription', 'No Data'),
                        'bounds': item.get('bounds', '')
                    })
            
            return {
                'success': True,
                'timestamp': datetime.utcnow().isoformat(),
                'corridor': corridor_id,
                'corridor_data': results[0] if results else {},
                'raw_data': data
            }
            
        except Exception as e:
            logger.error(f"Error fetching corridor status: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def get_traffic_summary(self) -> Dict:
        """
        Get traffic summary for A4 corridor (London to Heathrow)
        Combines disruptions and corridor data for A4 only
        
        Returns:
            Dict with summary data for database storage
        """
        logger.info("Fetching TfL traffic summary...")
        
        try:
            # Get A4-filtered disruptions
            disruptions_data = self.get_road_disruptions()
            
            if not disruptions_data.get('success'):
                return disruptions_data
            
            # Get A4 corridor status
            corridor_data = self.get_corridor_status(self.TARGET_CORRIDOR)
            
            # Get status from corridor data
            corridor_status = "Good Service"
            if corridor_data.get('success') and corridor_data.get('corridor_data'):
                corridor_status = corridor_data['corridor_data'].get(
                    'status_description', 
                    'Good Service'
                )
            
            result = {
                'success': True,
                'timestamp': datetime.utcnow().isoformat(),
                'route_id': 'a4_heathrow',
                'route_name': self.CORRIDOR_NAME,
                'corridor': self.TARGET_CORRIDOR,
                
                # Metrics (A4 specific)
                'severity_percentage': disruptions_data.get('severity_percentage', 0),
                'disruptions_count': disruptions_data.get('disruptions_count', 0),
                'status': corridor_status,
                'affected_routes': [self.TARGET_CORRIDOR, 'M4'],
                
                # Raw data
                'raw_data': {
                    'disruptions': disruptions_data.get('disruptions', []),
                    'corridor': corridor_data.get('corridor_data', {}),
                    'total_london_disruptions': disruptions_data.get('total_london_disruptions', 0)
                }
            }
            
            logger.info(
                f"✅ TfL A4 summary: {result['disruptions_count']} disruptions, "
                f"{result['severity_percentage']:.2f}% severity, Status: {result['status']}"
            )
            
            return result
            
        except Exception as e:
            logger.error(f"Error fetching TfL summary: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    def get_all_city_summaries(self) -> Dict:
        """
        Get TfL data for all applicable cities
        (Only London has TfL data, others return None)
        """
        return {
            'success': True,
            'cities': {
                'london': self.get_traffic_summary(),
                'colchester': {
                    'success': True,
                    'severity_percentage': 0,
                    'disruptions_count': 0,
                    'status': 'No TfL Data',
                    'note': 'TfL only covers London'
                },
                'manchester': {
                    'success': True,
                    'severity_percentage': 0,
                    'disruptions_count': 0,
                    'status': 'No TfL Data',
                    'note': 'TfL only covers London'
                }
            },
            'timestamp': datetime.utcnow().isoformat()
        }    
    
    def _determine_status(self, severity_percentage: float) -> str:
        """Determine status text from severity percentage"""
        if severity_percentage >= 75:
            return "Severe Delays"
        elif severity_percentage >= 50:
            return "Moderate Delays"
        elif severity_percentage >= 25:
            return "Minor Delays"
        else:
            return "Good Service"


# Singleton instance
_tfl_scraper = None

def get_tfl_scraper() -> TfLScraper:
    """Get or create TfL scraper instance"""
    global _tfl_scraper
    if _tfl_scraper is None:
        _tfl_scraper = TfLScraper()
    return _tfl_scraper