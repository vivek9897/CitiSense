"""
FastAPI Main Application
Traffic Intelligence System Backend
"""
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import Optional, Dict
from datetime import datetime, timedelta
import logging
import json

from app.database import get_db, init_db, check_db_connection
from app.config import settings
from app.models import TrafficMeasurement, WeatherMeasurement, TfLTrafficData, TrafficStatistics
from app.schemas import (
    TrafficCurrentResponse,
    TrafficHistoryResponse,
    TrafficHistoryItem,
    TrafficSummaryResponse,
    WeatherCurrentResponse,
    TfLCurrentResponse,
    DataRefreshResponse,
    HealthResponse,
    ErrorResponse
)
from app.scrapers import run_scraping_orchestration

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Traffic Intelligence System API",
    description="Real-time traffic data collection and analysis for London",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    logger.info("🚀 Starting Traffic Intelligence System API")
    logger.info(f"Debug mode: {settings.DEBUG}")
    
    try:
        init_db()
        if check_db_connection():
            logger.info("✅ Database initialized successfully")
        else:
            logger.error("❌ Database connection failed!")
    except Exception as e:
        logger.error(f"❌ Startup error: {e}")


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("👋 Shutting down Traffic Intelligence System API")


# ============================================================================
# HEALTH CHECK
# ============================================================================

@app.get("/api/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """
    Health check endpoint
    Returns system status and service availability
    """
    db_connected = check_db_connection()
    
    return HealthResponse(
        status="healthy" if db_connected else "unhealthy",
        timestamp=datetime.utcnow(),
        database_connected=db_connected,
        services={
            "api": "online",
            "database": "online" if db_connected else "offline",
            "scrapers": "ready"
        }
    )


# ============================================================================
# TRAFFIC ENDPOINTS
# ============================================================================

@app.get("/api/traffic/current", response_model=TrafficCurrentResponse, tags=["Traffic"])
async def get_current_traffic(
    city: Optional[str] = Query(None, description="City ID (london, colchester, manchester)"),
    db: Session = Depends(get_db)
):
    """
    Get latest traffic conditions
    Returns the most recent traffic measurement
    Optionally filter by city
    """
    try:
        # Build base query
        query = db.query(TrafficMeasurement)\
            .order_by(desc(TrafficMeasurement.timestamp))
        
        # Filter by city if provided
        if city:
            city_locations = {
                'london': ['London', 'Heathrow', 'Piccadilly'],
                'colchester': ['Colchester'],
                'manchester': ['Manchester']
            }
            
            if city in city_locations:
                location_filters = city_locations[city]
                # Build OR conditions for location matching
                from sqlalchemy import or_
                conditions = [
                    TrafficMeasurement.location.ilike(f"%{loc}%") 
                    for loc in location_filters
                ]
                query = query.filter(or_(*conditions))
        
        # Get the latest measurement
        latest = query.first()
        
        if not latest:
            raise HTTPException(
                status_code=404, 
                detail="No traffic data available. Please run data refresh first."
            )
        
        # Calculate journey time (simplified)
        if latest.avg_speed_kmh and latest.avg_speed_kmh > 0:
            # Assume 10km average journey
            journey_time = (10 / latest.avg_speed_kmh) * 60 + (latest.delay_minutes or 0)
        else:
            journey_time = 0
        
        # Parse color analysis
        color_analysis = latest.color_analysis or {
            'red_pixels': 0,
            'orange_pixels': 0,
            'yellow_pixels': 0,
            'green_pixels': 0,
            'dark_red_pixels': 0,
            'total_analyzed': 0
        }
        
        return TrafficCurrentResponse(
            timestamp=latest.timestamp,
            route_origin=latest.start_location or latest.location,
            route_destination=latest.end_location or "Destination",
            congestion_percentage=latest.congestion_percentage,
            avg_delay_minutes=latest.delay_minutes or 0,
            incidents_detected=latest.incidents_count,
            avg_speed_kmh=latest.avg_speed_kmh,
            journey_time_minutes=round(journey_time, 1),
            color_analysis=color_analysis
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching current traffic: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/traffic/history", response_model=TrafficHistoryResponse, tags=["Traffic"])
async def get_traffic_history(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(50, ge=1, le=1000, description="Items per page"),
    hours: int = Query(24, ge=1, le=168, description="Hours of history"),
    db: Session = Depends(get_db)
):
    """
    Get historical traffic data with pagination
    Default: Last 24 hours, 50 items per page
    """
    try:
        # Calculate time range
        end_time = datetime.utcnow()
        start_time = end_time - timedelta(hours=hours)
        
        # Query with filters
        query = db.query(TrafficMeasurement)\
            .filter(TrafficMeasurement.timestamp >= start_time)\
            .filter(TrafficMeasurement.timestamp <= end_time)\
            .order_by(desc(TrafficMeasurement.timestamp))
        
        # Get total count
        total_count = query.count()
        
        # Apply pagination
        offset = (page - 1) * page_size
        measurements = query.offset(offset).limit(page_size).all()
        
        # Format response
        data = [
            TrafficHistoryItem(
                timestamp=m.timestamp,
                congestion_percentage=m.congestion_percentage,
                avg_delay_minutes=m.delay_minutes
            )
            for m in measurements
        ]
        
        return TrafficHistoryResponse(
            data=data,
            total_count=total_count,
            page=page,
            page_size=page_size
        )
        
    except Exception as e:
        logger.error(f"Error fetching traffic history: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/traffic/summary", response_model=TrafficSummaryResponse, tags=["Traffic"])
async def get_traffic_summary(
    period: str = Query("24h", regex="^(24h|7d|30d)$", description="Time period"),
    location: Optional[str] = Query(None, description="Filter by location"),
    db: Session = Depends(get_db)
):
    """
    Get aggregated traffic statistics
    Periods: 24h (24 hours), 7d (7 days), 30d (30 days)
    """
    try:
        # Parse period
        period_hours = {
            "24h": 24,
            "7d": 168,
            "30d": 720
        }
        hours = period_hours.get(period, 24)
        
        # Calculate time range
        end_time = datetime.utcnow()
        start_time = end_time - timedelta(hours=hours)
        
        # Build query
        query = db.query(TrafficMeasurement)\
            .filter(TrafficMeasurement.timestamp >= start_time)\
            .filter(TrafficMeasurement.timestamp <= end_time)
        
        if location:
            query = query.filter(TrafficMeasurement.location.ilike(f"%{location}%"))
        
        # Calculate aggregates
        stats = query.with_entities(
            func.avg(TrafficMeasurement.congestion_percentage).label('avg_congestion'),
            func.max(TrafficMeasurement.congestion_percentage).label('max_congestion'),
            func.min(TrafficMeasurement.congestion_percentage).label('min_congestion'),
            func.avg(TrafficMeasurement.avg_speed_kmh).label('avg_speed'),
            func.min(TrafficMeasurement.avg_speed_kmh).label('min_speed'),
            func.sum(TrafficMeasurement.incidents_count).label('total_incidents'),
            func.avg(TrafficMeasurement.delay_minutes).label('avg_delay'),
            func.count(TrafficMeasurement.id).label('data_points')
        ).first()
        
        if not stats or stats.data_points == 0:
            raise HTTPException(status_code=404, detail="No data available for specified period")
        
        return TrafficSummaryResponse(
            period=period,
            location=location or "All locations",
            avg_congestion=round(stats.avg_congestion or 0, 2),
            max_congestion=round(stats.max_congestion or 0, 2),
            min_congestion=round(stats.min_congestion or 0, 2),
            avg_speed=round(stats.avg_speed or 0, 2),
            min_speed=round(stats.min_speed or 0, 2),
            total_incidents=int(stats.total_incidents or 0),
            avg_delay=round(stats.avg_delay or 0, 2),
            data_points_count=stats.data_points,
            start_date=start_time,
            end_date=end_time
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating traffic summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# WEATHER ENDPOINT
# ============================================================================

@app.get("/api/weather/current", response_model=WeatherCurrentResponse, tags=["Weather"])
async def get_current_weather(db: Session = Depends(get_db)):
    """
    Get latest weather conditions
    Returns the most recent weather measurement
    """
    try:
        latest = db.query(WeatherMeasurement)\
            .order_by(desc(WeatherMeasurement.timestamp))\
            .first()
        
        if not latest:
            raise HTTPException(status_code=404, detail="No weather data available")
        
        return WeatherCurrentResponse(
            timestamp=latest.timestamp,
            location=latest.location,
            temperature=latest.temperature,
            feels_like=latest.feels_like,
            condition=latest.condition,
            humidity=latest.humidity,
            wind_speed=latest.wind_speed
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching current weather: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# TfL ENDPOINT
# ============================================================================

@app.get("/api/tfl/current", response_model=TfLCurrentResponse, tags=["TfL"])
async def get_current_tfl(db: Session = Depends(get_db)):
    """
    Get latest TfL traffic data
    Returns the most recent TfL measurement
    """
    try:
        latest = db.query(TfLTrafficData)\
            .order_by(desc(TfLTrafficData.timestamp))\
            .first()
        
        if not latest:
            raise HTTPException(status_code=404, detail="No TfL data available")
        
        return TfLCurrentResponse(
            timestamp=latest.timestamp,
            severity_percentage=latest.severity_percentage,
            disruptions_count=latest.disruptions_count,
            status=latest.status,
            affected_routes=latest.affected_routes or []
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching current TfL data: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# COMPARISON ENDPOINT - Visual Analysis vs TfL Official Data
# ============================================================================

@app.get("/api/comparison/current", tags=["Comparison"])
async def get_comparison_current(db: Session = Depends(get_db)):
    """
    Compare Visual Analysis vs TfL Official Data
    For London to Heathrow route (A4 corridor)
    
    Returns side-by-side comparison of:
    - Google Maps visual traffic analysis
    - TfL official A4 corridor data
    - Current weather conditions
    - Comparison metrics and confidence scores
    """
    try:
        # Get latest visual analysis data
        visual_data = db.query(TrafficMeasurement)\
            .order_by(desc(TrafficMeasurement.timestamp))\
            .first()
        
        # Get latest TfL data (should be A4 corridor now)
        tfl_data = db.query(TfLTrafficData)\
            .order_by(desc(TfLTrafficData.timestamp))\
            .first()
        
        # Get latest weather data
        weather_data = db.query(WeatherMeasurement)\
            .order_by(desc(WeatherMeasurement.timestamp))\
            .first()
        
        if not visual_data:
            raise HTTPException(
                status_code=404,
                detail="No visual traffic data available. Please trigger data refresh first."
            )
        
        # Parse raw data if needed
        visual_metrics = {}
        color_analysis = {}
        if visual_data.raw_data:
            try:
                raw_data = json.loads(visual_data.raw_data) if isinstance(visual_data.raw_data, str) else visual_data.raw_data
                visual_metrics = raw_data.get('visual_analysis', {})
                color_analysis = raw_data.get('color_breakdown', {})
            except Exception as parse_error:
                logger.warning(f"Could not parse raw_data: {parse_error}")
        
        # Calculate comparison metrics
        comparison = _calculate_comparison(visual_data, tfl_data)
        
        return {
            "route": {
                "name": visual_data.route_name or "London to Heathrow",
                "corridor": "A4/M4",
                "start": visual_data.start_location or "Central London",
                "end": visual_data.end_location or "Heathrow Airport, London"
            },
            "visual_analysis": {
                "timestamp": visual_data.timestamp.isoformat(),
                "congestion_percentage": visual_data.congestion_percentage,
                "avg_speed_kmh": visual_data.avg_speed_kmh,
                "delay_minutes": visual_data.delay_minutes or 0,
                "screenshot": visual_data.screenshot_path,
                "extraction_method": visual_data.extraction_method or "google_maps_visual_analysis",
                "color_breakdown": color_analysis,
                "data_source": "Google Maps Visual Analysis"
            },
            "tfl_official": {
                "timestamp": tfl_data.timestamp.isoformat() if tfl_data else None,
                "severity_percentage": tfl_data.severity_percentage if tfl_data else 0,
                "disruptions_count": tfl_data.disruptions_count if tfl_data else 0,
                "status": tfl_data.status if tfl_data else "No Data",
                "corridor": "A4",
                "route_name": tfl_data.route_name if tfl_data else "A4 Corridor",
                "data_source": "Transport for London Official API"
            } if tfl_data else None,
            "weather": {
                "timestamp": weather_data.timestamp.isoformat(),
                "temperature": weather_data.temperature,
                "feels_like": weather_data.feels_like,
                "condition": weather_data.condition,
                "description": weather_data.description,
                "humidity": weather_data.humidity,
                "wind_speed": weather_data.wind_speed,
                "location": weather_data.location
            } if weather_data else None,
            "comparison": comparison,
            "last_updated": visual_data.timestamp.isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in comparison endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))


def _calculate_comparison(
    visual_data: Optional[TrafficMeasurement],
    tfl_data: Optional[TfLTrafficData]
) -> Dict:
    """
    Calculate comparison metrics between visual and TfL data
    Helper function for comparison endpoint
    """
    if not visual_data:
        return {
            "data_agreement": "no_visual_data",
            "confidence": "none",
            "notes": "No visual analysis data available"
        }
    
    if not tfl_data:
        return {
            "data_agreement": "no_tfl_data",
            "confidence": "low",
            "visual_congestion": visual_data.congestion_percentage,
            "visual_speed": visual_data.avg_speed_kmh,
            "notes": "Visual analysis shows traffic data, but no TfL comparison available"
        }
    
    # Get congestion levels
    visual_congestion = visual_data.congestion_percentage or 0
    tfl_severity = tfl_data.severity_percentage or 0
    
    # Calculate difference
    difference = abs(visual_congestion - tfl_severity)
    
    # Determine agreement level
    if difference <= 10:
        agreement = "excellent"
        confidence = "high"
    elif difference <= 20:
        agreement = "good"
        confidence = "medium-high"
    elif difference <= 35:
        agreement = "moderate"
        confidence = "medium"
    elif difference <= 50:
        agreement = "fair"
        confidence = "low-medium"
    else:
        agreement = "poor"
        confidence = "low"
    
    # Get readable conditions
    visual_condition = _get_condition_from_congestion(visual_congestion)
    tfl_condition = tfl_data.status or "Unknown"
    
    return {
        "data_agreement": agreement,
        "confidence": confidence,
        "congestion_difference": round(difference, 2),
        "visual_congestion": round(visual_congestion, 2),
        "tfl_severity": round(tfl_severity, 2),
        "visual_speed_kmh": round(visual_data.avg_speed_kmh, 2) if visual_data.avg_speed_kmh else None,
        "visual_condition": visual_condition,
        "tfl_condition": tfl_condition,
        "tfl_disruptions": tfl_data.disruptions_count,
        "notes": _generate_comparison_notes(
            visual_congestion,
            tfl_severity,
            difference,
            agreement,
            tfl_data.disruptions_count
        )
    }


def _get_condition_from_congestion(congestion: float) -> str:
    """Convert congestion percentage to readable condition"""
    if congestion >= 80:
        return "Severe Congestion"
    elif congestion >= 60:
        return "Heavy Traffic"
    elif congestion >= 40:
        return "Moderate Traffic"
    elif congestion >= 20:
        return "Light Traffic"
    else:
        return "Free Flow"


def _generate_comparison_notes(
    visual: float,
    tfl: float,
    diff: float,
    agreement: str,
    disruptions: int
) -> str:
    """Generate human-readable comparison notes"""
    if agreement == "excellent":
        return (
            f"Visual analysis ({visual:.1f}% congestion) closely matches "
            f"TfL official data ({tfl:.1f}% severity). "
            f"High confidence in accuracy. {disruptions} disruptions reported on A4."
        )
    elif agreement == "good":
        return (
            f"Visual analysis ({visual:.1f}%) aligns well with TfL data ({tfl:.1f}%). "
            f"Difference of {diff:.1f}% is within acceptable range. "
            f"{disruptions} disruptions on A4 corridor."
        )
    elif agreement == "moderate":
        return (
            f"Visual analysis ({visual:.1f}%) shows {diff:.1f}% difference from "
            f"TfL official data ({tfl:.1f}%). This may be due to timing differences "
            f"or different measurement methods. {disruptions} disruptions reported."
        )
    elif agreement == "fair":
        return (
            f"Notable difference: Visual analysis shows {visual:.1f}% congestion "
            f"vs TfL {tfl:.1f}% severity. Consider checking both sources. "
            f"{disruptions} A4 disruptions reported."
        )
    else:
        return (
            f"Significant difference: Visual ({visual:.1f}%) vs TfL ({tfl:.1f}%). "
            f"Data sources may capture different aspects of traffic. "
            f"Visual focuses on real-time road colors, TfL tracks reported incidents. "
            f"{disruptions} official disruptions."
        )



@app.get("/api/weather/all", tags=["Weather"])
async def get_all_weather(db: Session = Depends(get_db)):
    """
    Get weather for all cities (London, Colchester, Manchester)
    Returns weather data for each city
    """
    try:
        cities = {
            'london': 'London',
            'colchester': 'Colchester', 
            'manchester': 'Manchester'
        }
        
        results = {}
        
        for city_id, city_name in cities.items():
            # Get latest weather for this city
            weather = db.query(WeatherMeasurement)\
                .filter(WeatherMeasurement.location.ilike(f"%{city_name}%"))\
                .order_by(desc(WeatherMeasurement.timestamp))\
                .first()
            
            if weather:
                results[city_id] = {
                    'temperature': weather.temperature,
                    'feels_like': weather.feels_like,
                    'condition': weather.condition,
                    'wind_speed': weather.wind_speed,
                    'humidity': weather.humidity,
                    'location': weather.location
                }
            else:
                # If no data in DB, fetch fresh from API
                from app.scrapers.weather_scraper import get_weather_scraper
                scraper = get_weather_scraper()
                weather_data = scraper.get_weather(location=f"{city_name},GB")
                
                if weather_data.get('success'):
                    results[city_id] = {
                        'temperature': weather_data['temperature'],
                        'feels_like': weather_data['feels_like'],
                        'condition': weather_data['condition'],
                        'wind_speed': weather_data['wind_speed'],
                        'humidity': weather_data['humidity'],
                        'location': f"{city_name}, UK"
                    }
        
        return results
        
    except Exception as e:
        logger.error(f"Error fetching all weather: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ============================================================================
# DATA REFRESH ENDPOINT
# ============================================================================

@app.post("/api/data/refresh", response_model=DataRefreshResponse, tags=["Data"])
async def refresh_data(db: Session = Depends(get_db)):
    """
    Trigger data scraping from all sources
    Runs traffic, weather, and TfL scrapers
    This may take 30-60 seconds to complete
    """
    try:
        logger.info("📡 Data refresh triggered via API")
        
        # Run scraping orchestration
        result = run_scraping_orchestration(db)
        
        return DataRefreshResponse(**result)
        
    except Exception as e:
        logger.error(f"Error during data refresh: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================================================
# ROOT ENDPOINT
# ============================================================================

@app.get("/", tags=["Root"])
async def root():
    """API root - returns basic info"""
    return {
        "name": "Traffic Intelligence System API",
        "version": "1.0.0",
        "status": "online",
        "docs": "/docs",
        "health": "/api/health",
        "endpoints": {
            "comparison": "/api/comparison/current",
            "traffic": "/api/traffic/current",
            "weather": "/api/weather/current",
            "tfl": "/api/tfl/current"
        }
    }