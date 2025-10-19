"""
Configuration management using Pydantic Settings
Loads from .env file and validates all settings
"""
from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Application settings with validation"""
    
    # Database
    DATABASE_URL: str
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str
    
    # API Keys
    OPENWEATHER_API_KEY: str
    OPENWEATHER_LOCATION: str = "London,GB"
    
    # Application
    DEBUG: bool = False
    LOG_LEVEL: str = "INFO"
    APP_PORT: int = 8000
    APP_HOST: str = "0.0.0.0"
    
    # Chrome/Selenium
    CHROME_HEADLESS: bool = True
    SCREENSHOT_DIR: str = "./screenshots"
    
    # TfL API
    TFL_API_BASE_URL: str = "https://api.tfl.gov.uk"
    
    # Scraping
    SCRAPING_TIMEOUT: int = 60
    MAX_RETRIES: int = 3
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:3000"
    ]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Create global settings instance
settings = Settings()

# Create screenshot directory if it doesn't exist
os.makedirs(settings.SCREENSHOT_DIR, exist_ok=True)