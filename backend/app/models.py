"""
SQLAlchemy Database Models
Defines the structure of PostgreSQL tables
"""
from sqlalchemy import Column, Integer, Float, String, DateTime, JSON, Text, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from datetime import datetime

Base = declarative_base()


class TrafficMeasurement(Base):
    """
    Stores traffic data from visual analysis (Google Maps scraper)
    """
    __tablename__ = "traffic_measurements"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    
    # Location info
    location = Column(String(255), index=True, nullable=False)
    route_name = Column(String(500), nullable=False)
    start_location = Column(String(255))
    end_location = Column(String(255))
    
    # Traffic metrics
    congestion_percentage = Column(Float, nullable=False)
    avg_speed_kmh = Column(Float)
    delay_minutes = Column(Float, default=0.0)
    incidents_count = Column(Integer, default=0)
    
    # Visual analysis data
    screenshot_path = Column(String(500))
    color_analysis = Column(JSON)  # Stores color breakdown from CV analysis
    
    # Raw data
    raw_data = Column(JSON)  # Full scraper output
    extraction_method = Column(String(100))
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Composite indexes for common queries
    __table_args__ = (
        Index('idx_location_timestamp', 'location', 'timestamp'),
        Index('idx_timestamp_desc', timestamp.desc()),
    )
    
    def __repr__(self):
        return f"<TrafficMeasurement(id={self.id}, location='{self.location}', congestion={self.congestion_percentage}%)>"


class WeatherMeasurement(Base):
    """
    Stores weather data from OpenWeatherMap API
    """
    __tablename__ = "weather_measurements"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    
    # Location
    location = Column(String(255), index=True, nullable=False)
    
    # Weather metrics
    temperature = Column(Float, nullable=False)
    feels_like = Column(Float)
    condition = Column(String(100))  # Clear, Cloudy, Rain, etc.
    description = Column(String(255))  # More detailed description
    
    # Additional metrics
    humidity = Column(Float)  # Percentage
    wind_speed = Column(Float)  # km/h
    wind_direction = Column(Float)  # Degrees
    pressure = Column(Float)  # hPa
    visibility = Column(Float)  # meters
    
    # Raw data
    raw_data = Column(JSON)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (
        Index('idx_weather_location_time', 'location', 'timestamp'),
    )
    
    def __repr__(self):
        return f"<WeatherMeasurement(id={self.id}, location='{self.location}', temp={self.temperature}°C)>"


class TfLTrafficData(Base):
    """
    Stores traffic data from Transport for London API
    """
    __tablename__ = "tfl_traffic_data"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    
    # Route info
    route_id = Column(String(100), index=True)
    route_name = Column(String(500))
    
    # Traffic metrics
    severity_percentage = Column(Float)  # Mapped from TfL severity levels
    disruptions_count = Column(Integer, default=0)
    status = Column(String(100))  # Good Service, Delays, Severe, etc.
    
    # Affected routes (stored as JSON array)
    affected_routes = Column(JSON)
    
    # Raw data
    raw_data = Column(JSON)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (
        Index('idx_tfl_route_time', 'route_id', 'timestamp'),
    )
    
    def __repr__(self):
        return f"<TfLTrafficData(id={self.id}, route='{self.route_name}', severity={self.severity_percentage}%)>"


class TrafficStatistics(Base):
    """
    Aggregated statistics - updated periodically
    Provides summary data for the /api/traffic/summary endpoint
    """
    __tablename__ = "traffic_statistics"
    
    id = Column(Integer, primary_key=True, index=True)
    date = Column(DateTime(timezone=True), index=True, nullable=False)
    location = Column(String(255), index=True, nullable=False)
    
    # Aggregated metrics
    avg_congestion = Column(Float)
    max_congestion = Column(Float)
    min_congestion = Column(Float)
    
    avg_speed = Column(Float)
    min_speed = Column(Float)
    
    total_incidents = Column(Integer, default=0)
    avg_delay = Column(Float)
    
    # Data quality
    data_points_count = Column(Integer)  # How many measurements this is based on
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    __table_args__ = (
        Index('idx_stats_date_location', 'date', 'location'),
    )
    
    def __repr__(self):
        return f"<TrafficStatistics(date='{self.date}', location='{self.location}', avg_congestion={self.avg_congestion}%)>"