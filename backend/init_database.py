#!/usr/bin/env python3
"""
Initialize the database - create all tables
Run this before starting the API
"""
import sys
from app.database import init_db, check_db_connection
from app.config import settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def main():
    """Initialize database"""
    print("=" * 60)
    print("INITIALIZING DATABASE")
    print("=" * 60)
    print()
    
    print(f"Database URL: {settings.DATABASE_URL}")
    print()
    
    # Check connection
    print("1. Checking database connection...")
    if not check_db_connection():
        print("❌ Cannot connect to database!")
        print()
        print("Troubleshooting:")
        print("  - Is PostgreSQL running? (brew services list)")
        print("  - Is the database created? (psql -l)")
        print("  - Are credentials correct in .env file?")
        sys.exit(1)
    
    print("✅ Database connection successful!")
    print()
    
    # Create tables
    print("2. Creating tables...")
    try:
        init_db()
        print("✅ All tables created successfully!")
        print()
        
        print("Tables created:")
        print("  - traffic_measurements")
        print("  - weather_measurements")
        print("  - tfl_traffic_data")
        print("  - traffic_statistics")
        print()
        
        print("=" * 60)
        print("✅ DATABASE INITIALIZATION COMPLETE!")
        print("=" * 60)
        print()
        print("Next steps:")
        print("  1. Get OpenWeatherMap API key: https://openweathermap.org/api")
        print("  2. Add it to .env file")
        print("  3. Run: uvicorn app.main:app --reload")
        print()
        
    except Exception as e:
        print(f"❌ Error creating tables: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()