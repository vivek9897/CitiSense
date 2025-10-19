"""
Pydantic Schemas for API Request/Response validation
These are DIFFERENT from database models - they define the API contract
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, List, Any
from datetime import datetime


# ============================================================================
# TRAFFIC SCHEMAS
# ============================================================================

class ColorAnalysis(BaseModel):
    """Color breakdown from visual analysis"""
    red_pixels: int = 0
    orange_pixels: int = 0
    yellow_pixels: int = 0
    green_pixels: int = 0
    total_analyzed: int = 0


class TrafficData(BaseModel):
    """Single traffic measurement - used in responses"""
    id: int
    timestamp: datetime
    location: str
    route_name: str
    route_origin: str
    route_destination: str
    
    # Metrics
    congestion_percentage: float
    avg_speed_kmh: float
    delay_minutes: float
    incidents_detected: int
    
    # Visual analysis
    color_analysis: Optional[Dict[str, Any]] = None
    screenshot_path: Optional[str] = None
    
    class Config:
        from_attributes = True  # Allows conversion from SQLAlchemy models


class TrafficCurrentResponse(BaseModel):
    """Response for GET /api/traffic/current"""
    timestamp: datetime
    route_origin: str
    route_destination: str
    congestion_percentage: float
    avg_delay_minutes: float
    incidents_detected: int
    avg_speed_kmh: float
    journey_time_minutes: float
    color_analysis: Dict[str, Any]


class TrafficHistoryItem(BaseModel):
    """Single item in traffic history"""
    timestamp: datetime
    congestion_percentage: float
    avg_delay_minutes: float


class TrafficHistoryResponse(BaseModel):
    """Response for GET /api/traffic/history"""
    data: List[TrafficHistoryItem]
    total_count: int
    page: int
    page_size: int


class TrafficSummaryResponse(BaseModel):
    """Response for GET /api/traffic/summary"""
    period: str  # "24h", "7d", "30d"
    location: str
    
    # Aggregated metrics
    avg_congestion: float
    max_congestion: float
    min_congestion: float
    
    avg_speed: float
    min_speed: float
    
    total_incidents: int
    avg_delay: float
    
    data_points_count: int
    start_date: datetime
    end_date: datetime


# ============================================================================
# WEATHER SCHEMAS
# ============================================================================

class WeatherData(BaseModel):
    """Weather measurement"""
    id: int
    timestamp: datetime
    location: str
    
    temperature: float
    feels_like: float
    condition: str
    description: Optional[str] = None
    
    humidity: float
    wind_speed: float
    wind_direction: Optional[float] = None
    pressure: Optional[float] = None
    
    class Config:
        from_attributes = True


class WeatherCurrentResponse(BaseModel):
    """Response for GET /api/weather/current"""
    timestamp: datetime
    location: str
    temperature: float
    feels_like: float
    condition: str
    humidity: float
    wind_speed: float


# ============================================================================
# TfL SCHEMAS
# ============================================================================

class TfLData(BaseModel):
    """TfL traffic data"""
    id: int
    timestamp: datetime
    route_id: str
    route_name: str
    
    severity_percentage: float
    disruptions_count: int
    status: str
    affected_routes: List[str]
    
    class Config:
        from_attributes = True


class TfLCurrentResponse(BaseModel):
    """Response for GET /api/tfl/current"""
    timestamp: datetime
    severity_percentage: float
    disruptions_count: int
    status: str
    affected_routes: List[str]


# ============================================================================
# SCRAPING SCHEMAS
# ============================================================================

class ScrapingRequest(BaseModel):
    """Request to trigger scraping"""
    scrape_traffic: bool = True
    scrape_weather: bool = True
    scrape_tfl: bool = True


class ScrapingResult(BaseModel):
    """Individual scraper result"""
    scraper: str
    success: bool
    data_points: int
    duration_seconds: float
    error: Optional[str] = None


class DataRefreshResponse(BaseModel):
    """Response for POST /api/data/refresh"""
    success: bool
    timestamp: datetime
    results: List[ScrapingResult]
    total_data_points: int
    total_duration_seconds: float
    message: str


# ============================================================================
# GENERIC SCHEMAS
# ============================================================================

class HealthResponse(BaseModel):
    """Response for GET /api/health"""
    status: str
    timestamp: datetime
    database_connected: bool
    services: Dict[str, str]


class ErrorResponse(BaseModel):
    """Standard error response"""
    error: str
    detail: Optional[str] = None
    timestamp: datetime


# ============================================================================
# UTILITY SCHEMAS
# ============================================================================

class PaginationParams(BaseModel):
    """Pagination parameters"""
    page: int = Field(default=1, ge=1, description="Page number")
    page_size: int = Field(default=50, ge=1, le=1000, description="Items per page")


class DateRangeParams(BaseModel):
    """Date range filtering"""
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    location: Optional[str] = None