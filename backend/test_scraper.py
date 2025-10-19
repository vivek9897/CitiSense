#!/usr/bin/env python3
"""
Quick test script to verify Google Maps scraping works
Run this BEFORE building the full system to verify scraping setup
"""
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from app.scrapers.traffic_scraper import GoogleMapsTrafficScraper
import json
from datetime import datetime

def test_single_route():
    """Test scraping a single route"""
    print("=" * 60)
    print("TESTING GOOGLE MAPS TRAFFIC SCRAPER")
    print("=" * 60)
    print()
    
    print("Initializing scraper...")
    print("NOTE: This will open a Chrome browser window - this is normal!")
    print()
    
    # Create scraper (visible browser so you can see it working)
    try:
        scraper = GoogleMapsTrafficScraper(headless=False)
    except Exception as e:
        print(f"❌ Failed to create scraper: {e}")
        print()
        print("Common issues:")
        print("  - Chrome browser not installed")
        print("  - Missing dependencies: pip install undetected-chromedriver selenium")
        return False
    
    print("Scraping route: Oxford Circus to Liverpool Street...")
    print("This will take about 20-30 seconds...")
    print()
    
    # Scrape a single route
    try:
        result = scraper.scrape_route(
            start="Oxford Circus, London",
            end="Liverpool Street Station, London",
            route_name="Test Route - Central London"
        )
    except Exception as e:
        print(f"❌ Exception during scraping: {e}")
        import traceback
        traceback.print_exc()
        
        result = {
            'success': False,
            'error': str(e)
        }
    finally:
        # Close browser
        if scraper.driver:
            try:
                scraper.driver.quit()
            except:
                pass
    
    print("=" * 60)
    print("RESULTS")
    print("=" * 60)
    print()
    
    if result.get('success'):
        print("✅ SUCCESS! Scraping worked!")
        print()
        print("Extracted Metrics:")
        print("-" * 60)
        
        visual = result.get('visual_analysis', {})
        print(f"  Congestion Level: {visual.get('congestion_percentage', 'N/A')}%")
        print(f"  Estimated Speed: {visual.get('estimated_speed_kmh', 'N/A')} km/h")
        print(f"  Traffic Condition: {visual.get('traffic_condition', 'N/A')}")
        print()
        
        print("Color Breakdown:")
        print("-" * 60)
        colors = result.get('color_breakdown', {})
        for color_name, data in colors.items():
            coverage = data.get('coverage_percentage', 0)
            if coverage > 0.1:  # Only show colors with >0.1% coverage
                print(f"  {color_name.upper()}: {coverage}% of route")
        print()
        
        print(f"Screenshot saved: {result.get('screenshot', 'N/A')}")
        print()
        
        print("Full JSON Output:")
        print("-" * 60)
        print(json.dumps(result, indent=2))
        
    else:
        print("❌ FAILED! Scraping did not work.")
        print()
        print("Error:", result.get('error', 'Unknown error'))
        print()
        print("Troubleshooting:")
        print("  1. Make sure Chrome browser is installed")
        print("  2. Check internet connection")
        print("  3. Try running with headless=False to see what's happening")
        print("  4. Check logs above for specific errors")
    
    print()
    print("=" * 60)
    
    return result.get('success', False)

def test_multiple_routes():
    """Test scraping multiple London routes"""
    print()
    print("=" * 60)
    print("TESTING MULTIPLE ROUTES")
    print("=" * 60)
    print()
    print("This will scrape 5 different London routes")
    print("Expected time: 2-3 minutes")
    print()
    
    input("Press Enter to continue...")
    
    scraper = GoogleMapsTrafficScraper(headless=False)
    results = scraper.get_traffic_data()
    
    print()
    print("=" * 60)
    print("MULTI-ROUTE RESULTS")
    print("=" * 60)
    print()
    
    if results.get('success'):
        print(f"✅ Successfully scraped {results['data_points']} routes!")
        print()
        
        for data in results['traffic_data']:
            print(f"Route: {data['road_name']}")
            print(f"  Congestion: {data['congestion_level']}%")
            print(f"  Speed: {data['traffic_speed_kmh']} km/h")
            print()
    else:
        print("❌ Multi-route scraping failed")
    
    return results.get('success', False)

def main():
    """Main test function"""
    print()
    print("╔════════════════════════════════════════════════════════════╗")
    print("║     CITISENSE TRAFFIC SCRAPER - VERIFICATION TEST          ║")
    print("╚════════════════════════════════════════════════════════════╝")
    print()
    
    print("This script will test if traffic scraping works correctly")
    print("before you build the full system.")
    print()
    
    # Test 1: Single route
    single_success = test_single_route()
    
    if not single_success:
        print()
        print("Single route test failed. Fix issues before testing multiple routes.")
        sys.exit(1)
    
    # Test 2: Multiple routes (optional)
    print()
    test_multiple = input("Test multiple routes? (y/n): ").lower().strip()
    
    if test_multiple == 'y':
        multi_success = test_multiple_routes()
        
        if multi_success:
            print()
            print("🎉 ALL TESTS PASSED! Your scraper is ready!")
            print()
            print("Next steps:")
            print("  1. Set up .env file with API keys")
            print("  2. Run: docker-compose up --build")
            print("  3. Test API: POST /api/data/refresh")
    else:
        print()
        print("✅ Single route test passed!")
        print()
        print("You're ready to build the full system:")
        print("  docker-compose up --build")
    
    print()

if __name__ == "__main__":
    main()