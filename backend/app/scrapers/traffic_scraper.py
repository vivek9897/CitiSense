"""
REAL Traffic Scraper - Google Maps with Anti-Bot Bypass
"""
import undetected_chromedriver as uc
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import cv2
import numpy as np
import time
import json
import re
import logging
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import os

logger = logging.getLogger(__name__)


class GoogleMapsTrafficScraper:
    """
    Scrapes actual traffic data from Google Maps using browser automation
    and visual analysis techniques to bypass anti-bot protections
    """
    
    # London locations to scrape
    LONDON_ROUTES = [
        {
        "name": "London to Heathrow Airport",
        "from": "Piccadilly Circus, London",  # Central London starting point
        "to": "Heathrow Airport, London",
        "tfl_corridor": "A4",  # A4/M4 route to Heathrow
        "description": "Main route from Central London to Heathrow via A4"
    },
    {
        "id": "colchester",
        "name": "Colchester Town to A12",
        "from": "Colchester Town Centre, Colchester",
        "to": "A12 Junction 28, Colchester",
        "tfl_corridor": None,
        "description": "Main route from Colchester Town to A12 motorway"
    },
    {
        "id": "manchester",
        "name": "Manchester City Centre to Airport",
        "from": "Manchester Piccadilly, Manchester",
        "to": "Manchester Airport, Manchester",
        "tfl_corridor": None,
        "description": "Route from Manchester city centre to airport"
    }
    ]
    
    # Traffic color definitions (RGB)
    TRAFFIC_COLORS = {
        'green': {
            'rgb': (99, 214, 104),  # Free flowing
            'threshold': 50,
            'speed_range': (50, 100),  # kmh
            'congestion': (0, 20)
        },
        'yellow': {
            'rgb': (255, 171, 0),  # Moderate
            'threshold': 50,
            'speed_range': (25, 50),
            'congestion': (20, 50)
        },
        'orange': {
            'rgb': (242, 153, 0),  # Slow
            'threshold': 50,
            'speed_range': (15, 25),
            'congestion': (50, 75)
        },
        'red': {
            'rgb': (242, 60, 50),  # Heavy traffic
            'threshold': 50,
            'speed_range': (5, 15),
            'congestion': (75, 90)
        },
        'dark_red': {
            'rgb': (129, 23, 23),  # Severe congestion
            'threshold': 40,
            'speed_range': (0, 5),
            'congestion': (90, 100)
        }
    }
    
    def __init__(self, headless: bool = False):
        """Initialize scraper with anti-detection settings"""
        self.headless = headless
        self.driver = None
        self.screenshots_dir = "screenshots"
        os.makedirs(self.screenshots_dir, exist_ok=True)
        
    def _init_driver(self):
        """Initialize undetected Chrome driver with anti-bot settings"""
        logger.info("Initializing undetected Chrome driver...")
        
        options = uc.ChromeOptions()

        options.binary_location = '/usr/bin/chromium'
        
        # Anti-detection settings
        options.add_argument('--disable-blink-features=AutomationControlled')
        options.add_argument('--disable-dev-shm-usage')
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-gpu')
        options.add_argument('--window-size=1920,1080')
        options.add_argument('--start-maximized')
        
        options.add_argument('--disable-setuid-sandbox')
        options.add_argument('--disable-dev-tools')

        # Realistic user agent
        options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
        
        if self.headless:
            options.add_argument('--headless=new')
        
        # Add London geolocation
        prefs = {
            "profile.default_content_setting_values.geolocation": 1,
            "profile.managed_default_content_settings.images": 1
        }
        options.add_experimental_option("prefs", prefs)
        
        try:
            # Let undetected-chromedriver auto-detect Chrome version
            self.driver = uc.Chrome(
            options=options,
            driver_executable_path='/usr/bin/chromedriver',  # Point to Chromium driver
            use_subprocess=True,
            version_main=None  # Auto-detect version
          )
            
            # Set geolocation to London
            self.driver.execute_cdp_cmd("Emulation.setGeolocationOverride", {
                "latitude": 51.5074,
                "longitude": -0.1278,
                "accuracy": 100
            })
            
            logger.info("Chrome driver initialized successfully")
            return True
            
        except Exception as e:
            logger.error(f"Failed to initialize driver: {e}")
            return False
    
    def _build_google_maps_url(self, start: str, end: str) -> str:
        """Build Google Maps URL with traffic layer enabled"""
        from urllib.parse import quote
        
        start_encoded = quote(start)
        end_encoded = quote(end)
        
        # URL with traffic layer enabled (data=!5m1!1e1)
        url = f"https://www.google.com/maps/dir/{start_encoded}/{end_encoded}/data=!4m2!4m1!3e0!5m1!1e1"
        
        return url
    
    def _handle_google_consent(self):
        """
        Handle Google cookie consent dialog if it appears
        Automatically clicks "Accept all" or "Reject all" button
        """
        try:
            # Wait a moment for consent dialog to appear
            time.sleep(2)
            
            logger.info("Checking for Google consent dialog...")
            
            # Try multiple XPath strategies to find consent buttons
            accept_buttons = [
                # Primary "Accept all" button
                "//button[contains(text(), 'Accept all')]",
                "//button[contains(text(), 'accept all')]",
                "//button[contains(., 'Accept all')]",
                
                # Aria-label variations
                "//button[@aria-label='Accept all']",
                "//button[contains(@aria-label, 'Accept')]",
                
                # Class-based (Google's Material Design buttons)
                "//button[contains(@class, 'VfPpkd-LgbsSe')]",
                
                # Fallback: "Reject all" if Accept isn't found
                "//button[contains(text(), 'Reject all')]",
                "//button[contains(., 'Reject all')]",
            ]
            
            for xpath in accept_buttons:
                try:
                    button = self.driver.find_element(By.XPATH, xpath)
                    if button.is_displayed():
                        button.click()
                        logger.info(f"✅ Clicked Google consent button: {xpath}")
                        time.sleep(2)  # Wait for dialog to close
                        return True
                except:
                    continue
            
            # No consent dialog found (probably already accepted)
            logger.info("No consent dialog found (already accepted or not shown)")
            return False
            
        except Exception as e:
            logger.warning(f"Could not handle consent dialog: {e}")
            return False
    
    def _wait_for_page_load(self, timeout: int = 15):
        """Wait for Google Maps to load completely"""
        try:
            # Wait for route details to appear
            WebDriverWait(self.driver, timeout).until(
                EC.presence_of_element_located((By.CLASS_NAME, "section-directions-trip"))
            )
            
            # Additional wait for dynamic content
            time.sleep(3)
            
            logger.info("Page loaded successfully")
            return True
            
        except Exception as e:
            logger.warning(f"Page load timeout: {e}")
            return False
    
    def _extract_route_metrics_dom(self) -> Dict:
        """Extract traffic metrics from DOM elements"""
        metrics = {
            'duration_with_traffic': None,
            'duration_without_traffic': None,
            'delay_minutes': None,
            'distance_km': None,
            'route_description': None,
            'traffic_status': None
        }
        
        try:
            # Method 1: Search for aria-labels with timing info
            elements_with_aria = self.driver.find_elements(By.XPATH, "//*[@aria-label]")
            
            for elem in elements_with_aria:
                aria_label = elem.get_attribute('aria-label')
                
                if not aria_label:
                    continue
                
                # Look for duration patterns
                time_pattern = r'(\d+)\s*(hour|hr|min|minute)'
                matches = re.findall(time_pattern, aria_label.lower())
                
                if matches and 'traffic' in aria_label.lower():
                    metrics['duration_with_traffic'] = aria_label
                    
                if 'delay' in aria_label.lower() or 'slower' in aria_label.lower():
                    metrics['traffic_status'] = aria_label
            
            # Method 2: Extract from visible text
            page_text = self.driver.find_element(By.TAG_NAME, "body").text
            
            # Search for duration patterns in text
            duration_matches = re.findall(r'(\d+)\s*min', page_text)
            if duration_matches:
                metrics['duration_with_traffic'] = f"{duration_matches[0]} min"
            
            # Search for distance
            distance_matches = re.findall(r'(\d+\.?\d*)\s*(km|mi)', page_text)
            if distance_matches:
                metrics['distance_km'] = float(distance_matches[0][0])
            
            # Method 3: Check for traffic warnings
            traffic_keywords = ['heavy traffic', 'delays', 'slow', 'congestion', 'jam']
            for keyword in traffic_keywords:
                if keyword in page_text.lower():
                    metrics['traffic_status'] = f"Traffic detected: {keyword}"
                    break
            
            logger.info(f"Extracted DOM metrics: {metrics}")
            
        except Exception as e:
            logger.error(f"Error extracting DOM metrics: {e}")
        
        return metrics
    
    def _capture_and_analyze_traffic_colors(self, route_name: str) -> Dict:
        """
        Capture screenshot and analyze traffic colors **only on the route corridor**.
        Auto-tunes corridor width by measuring the detected blue route thickness,
        then expands it (factor 1.5) so overlays that touch the path are included.
        """
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        screenshot_path = f"{self.screenshots_dir}/traffic_{timestamp}.png"

        try:
            # Capture full page screenshot
            self.driver.save_screenshot(screenshot_path)
            logger.info(f"Screenshot saved: {screenshot_path}")

            # Load image with OpenCV
            img_bgr = cv2.imread(screenshot_path)
            if img_bgr is None:
                logger.error("Failed to load screenshot")
                return {}

            # Convert BGR to RGB for easier reasoning (your TRAFFIC_COLORS are RGB)
            img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
            h, w = img_rgb.shape[:2]

            # --------------------------
            # 1) Detect blue route mask
            # --------------------------
            logger.info("Detecting blue route (navigation path)...")
            blue_rgb = np.array([66, 133, 244], dtype=np.int16)  # base nav-blue
            diff = np.abs(img_rgb.astype(np.int16) - blue_rgb[None, None, :])
            dist = np.sqrt(np.sum(diff ** 2, axis=2))
            blue_mask = dist < 60  # initial threshold (tweakable)

            # Small cleanup
            blue_mask_uint8 = (blue_mask.astype(np.uint8) * 255)
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
            blue_mask_uint8 = cv2.morphologyEx(blue_mask_uint8, cv2.MORPH_CLOSE, kernel)
            blue_mask = blue_mask_uint8.astype(bool)

            blue_pixels = np.sum(blue_mask)
            logger.info(f"Blue route candidate pixels: {blue_pixels}")

            # create an empty route_mask; we'll populate it below
            route_mask = np.zeros((h, w), dtype=np.uint8)

            if blue_pixels >= 50:
                # --------------------------------------------------------------
                # If blue route found: isolate largest connected blue component
                # --------------------------------------------------------------
                num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(blue_mask_uint8, connectivity=8)
                if num_labels <= 1:
                    # edge case - only background
                    largest_component_mask = blue_mask_uint8 > 0
                else:
                    # find largest non-zero component (skip label 0)
                    largest_label = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
                    largest_component_mask = labels == largest_label

                largest_component_uint8 = (largest_component_mask.astype(np.uint8) * 255)

                # Distance transform on the component to estimate radius at interior
                # (distanceTransform expects foreground=255)
                try:
                    dist_tf = cv2.distanceTransform(largest_component_uint8, distanceType=cv2.DIST_L2, maskSize=5)
                    # Sample the larger distances (top 10% of positive distances) to approximate centerline radius
                    positive_distances = dist_tf[dist_tf > 0]
                    if positive_distances.size == 0:
                        avg_radius = 1.0
                    else:
                        top_pct = max(1, int(0.1 * positive_distances.size))
                        top_values = np.sort(positive_distances)[-top_pct:]
                        avg_radius = float(np.mean(top_values))
                except Exception:
                    # fallback if distanceTransform fails
                    avg_radius = np.mean(np.sum(largest_component_mask, axis=0)) * 0.01
                    if avg_radius <= 0:
                        avg_radius = 2.0

                # Convert estimated radius into thickness (diameter)
                estimated_thickness_px = max(1.0, 2.0 * avg_radius)
                logger.info(f"Estimated route thickness (px): {estimated_thickness_px:.2f}")

                # Expand corridor by multiplier (1.5x for including touching overlays) + clamp min/max
                expand_px = int(max(3, round(1.5 * estimated_thickness_px)))
                expand_px = min(expand_px, int(max(h, w) * 0.1))  # don't allow absurdly large dilation
                logger.info(f"Adaptive corridor dilation: {expand_px}px")

                # Dilate the largest blue component to create route corridor mask
                kernel_size = max(3, expand_px | 1)  # ensure odd kernel
                dilate_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kernel_size, kernel_size))
                route_corridor_uint8 = cv2.dilate(largest_component_uint8, dilate_kernel)
                route_mask = route_corridor_uint8.astype(bool)

                logger.info(f"Route corridor pixels: {np.sum(route_mask)}")

            else:
                # --------------------------------------------------------------
                # FALLBACK: If blue not reliably detected, try heuristic:
                #   - Build combined mask from traffic colors (as before)
                #   - Pick the longest thin connected component (likely the route)
                #   - Dilate it modestly
                # --------------------------------------------------------------
                logger.warning("Blue route not reliably detected. Using fallback heuristic to find route corridor.")
                combined_mask = np.zeros((h, w), dtype=np.uint8)

                for color_name, color_info in self.TRAFFIC_COLORS.items():
                    target_rgb = np.array(color_info['rgb'], dtype=np.int16)
                    threshold = color_info['threshold']
                    diff = np.abs(img_rgb.astype(np.int16) - target_rgb[None, None, :])
                    dist = np.sqrt(np.sum(diff ** 2, axis=2))
                    mask = (dist < threshold).astype(np.uint8) * 255
                    combined_mask = cv2.bitwise_or(combined_mask, mask)

                # Clean up and keep larger components
                combined_mask = cv2.morphologyEx(combined_mask, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5,5)))
                num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(combined_mask, connectivity=8)

                if num_labels <= 1:
                    route_mask = combined_mask.astype(bool)
                else:
                    # choose component with largest extent (area) but prefer elongated shapes:
                    best_label = 1
                    best_score = 0
                    for lab in range(1, num_labels):
                        area = stats[lab, cv2.CC_STAT_AREA]
                        width = stats[lab, cv2.CC_STAT_WIDTH]
                        height = stats[lab, cv2.CC_STAT_HEIGHT]
                        # aspect ratio heuristic: prefer elongated components (route-like)
                        aspect = max(width/ (height+1e-6), height / (width+1e-6))
                        score = area * (aspect ** 0.5)
                        if score > best_score:
                            best_score = score
                            best_label = lab
                    largest_component_uint8 = (labels == best_label).astype(np.uint8) * 255
                    # Dilate modestly
                    route_mask = cv2.dilate(largest_component_uint8, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15,15))).astype(bool)

                logger.info(f"Fallback route corridor pixels: {np.sum(route_mask)}")

            # If route_mask is empty for any reason, mark failure
            if np.sum(route_mask) == 0:
                logger.error("No route corridor could be established. Aborting visual analysis.")
                return {}

            # --------------------------
            # 2) Analyze traffic colors INSIDE corridor only
            # --------------------------
            color_analysis = {}

            # Count route pixels once
            route_pixels = int(np.sum(route_mask))
            logger.info(f"Analyzing {route_pixels} pixels inside route corridor...")

            # Calculate blue on route percentage (to account for free-flow sections)
            blue_on_route = np.logical_and(route_mask, blue_mask)
            blue_pixels_on_route = int(np.sum(blue_on_route))
            blue_pct = (blue_pixels_on_route / route_pixels) * 100 if route_pixels > 0 else 0.0

            logger.info(f"  blue (no traffic overlay): {blue_pct:.3f}% ({blue_pixels_on_route} pixels)")

            # Check each traffic color by direct color distance and restrict to corridor
            for color_name, color_info in self.TRAFFIC_COLORS.items():
                target_rgb = np.array(color_info['rgb'], dtype=np.int16)
                threshold = color_info['threshold']
                diff = np.abs(img_rgb.astype(np.int16) - target_rgb[None, None, :])
                dist = np.sqrt(np.sum(diff ** 2, axis=2))
                color_mask = dist < threshold

                # restrict to route corridor
                traffic_on_route = np.logical_and(route_mask, color_mask)
                matching_pixels = np.sum(traffic_on_route)
                coverage_pct = (matching_pixels / route_pixels) * 100 if route_pixels > 0 else 0.0

                color_analysis[color_name] = {
                    'coverage_percentage': round(coverage_pct, 3),
                    'pixel_count': int(matching_pixels),
                    'speed_range_kmh': color_info['speed_range'],
                    'congestion_range': color_info['congestion']
                }

                if matching_pixels > 0:
                    logger.info(f"  {color_name}: {coverage_pct:.3f}% ({matching_pixels} pixels)")

            # --------------------------
            # 3) Save debug visualization
            # --------------------------
            debug_img = img_rgb.copy()

            # Visualize corridor as semi-opaque cyan
            overlay = debug_img.copy()
            overlay[route_mask] = (170, 220, 255)  # light cyan overlay for corridor
            alpha = 0.6
            debug_img = (cv2.addWeighted(overlay.astype(np.uint8), alpha, debug_img.astype(np.uint8), 1 - alpha, 0)).astype(np.uint8)

            # Highlight detected traffic pixels on route with brighter colors
            for color_name, color_info in self.TRAFFIC_COLORS.items():
                target_rgb = np.array(color_info['rgb'], dtype=np.int16)
                threshold = color_info['threshold']
                diff = np.abs(img_rgb.astype(np.int16) - target_rgb[None, None, :])
                dist = np.sqrt(np.sum(diff ** 2, axis=2))
                mask = np.logical_and(route_mask, dist < threshold)
                if np.sum(mask) > 0:
                    # bright highlight; clamp to 0..255
                    highlight = np.clip((np.array(color_info['rgb']) * 1.7).astype(np.int32), 0, 255).astype(np.uint8)
                    debug_img[mask] = highlight

            # Mark pure blue route centerline in a distinct color as well
            if blue_pixels_on_route > 0:
                debug_img[blue_on_route] = np.array([80, 160, 255], dtype=np.uint8)

            debug_path = screenshot_path.replace('.png', '_route_debug.png')
            cv2.imwrite(debug_path, cv2.cvtColor(debug_img, cv2.COLOR_RGB2BGR))
            logger.info(f"  Debug image saved: {debug_path}")

            # --------------------------
            # 4) Calculate metrics
            # --------------------------
            congestion_score = (
                color_analysis.get('red', {'coverage_percentage': 0})['coverage_percentage'] * 0.9 +
                color_analysis.get('dark_red', {'coverage_percentage': 0})['coverage_percentage'] * 1.0 +
                color_analysis.get('orange', {'coverage_percentage': 0})['coverage_percentage'] * 0.7 +
                color_analysis.get('yellow', {'coverage_percentage': 0})['coverage_percentage'] * 0.4
            )

            # Speed calculation including blue as "free-flowing"
            estimated_speed = 0.0
            total_coverage = 0.0

            # Blue contribution (treat as very fast)
            if blue_pct > 0.01:
                estimated_speed += 75.0 * blue_pct
                total_coverage += blue_pct

            for color_name, analysis in color_analysis.items():
                coverage = analysis['coverage_percentage']
                if coverage > 0.0:
                    speed_mid = sum(self.TRAFFIC_COLORS[color_name]['speed_range']) / 2.0
                    estimated_speed += speed_mid * coverage
                    total_coverage += coverage

            if total_coverage > 0:
                estimated_speed = estimated_speed / total_coverage
            else:
                estimated_speed = 60.0

            result = {
                'screenshot_path': screenshot_path,
                'route_name': route_name,
                'timestamp': timestamp,
                'color_analysis': color_analysis,
                'route_pixels': int(route_pixels),
                'blue_percentage': round(blue_pct, 3),
                'debug_image': debug_path,
                'metrics': {
                    'congestion_percentage': round(min(congestion_score * 2.5, 100), 2),
                    'estimated_speed_kmh': round(estimated_speed, 2),
                    'traffic_condition': self._determine_traffic_condition(congestion_score)
                }
            }

            logger.info(f"\n  Final metrics:")
            logger.info(f"    Congestion: {result['metrics']['congestion_percentage']}%")
            logger.info(f"    Speed: {result['metrics']['estimated_speed_kmh']} km/h")
            logger.info(f"    Condition: {result['metrics']['traffic_condition']}")

            return result

        except Exception as e:
            logger.error(f"Error in visual analysis: {e}")
            import traceback
            traceback.print_exc()
            return {}

    
    def _determine_traffic_condition(self, congestion_score: float) -> str:
        """Determine traffic condition from congestion score"""
        if congestion_score > 8:
            return "severe_congestion"
        elif congestion_score > 5:
            return "heavy_traffic"
        elif congestion_score > 2:
            return "moderate_traffic"
        elif congestion_score > 0.5:
            return "light_traffic"
        else:
            return "free_flowing"
    

    def _calculate_delay_from_congestion(self, visual_metrics: Dict) -> float:
        """
        Calculate estimated delay based on congestion and speed
        
        Logic:
        - High congestion (70%+) = 15-25 min delay
        - Medium congestion (40-70%) = 5-15 min delay
        - Low congestion (<40%) = 0-5 min delay
        
        Also considers average speed
        """
        congestion = visual_metrics.get('congestion_percentage', 0)
        speed_kmh = visual_metrics.get('estimated_speed_kmh', 50)
        
        # Method 1: Delay from congestion percentage
        if congestion >= 80:
            delay_from_congestion = 20 + (congestion - 80) * 0.5
        elif congestion >= 60:
            delay_from_congestion = 10 + (congestion - 60) * 0.5
        elif congestion >= 40:
            delay_from_congestion = 5 + (congestion - 40) * 0.25
        elif congestion >= 20:
            delay_from_congestion = (congestion - 20) * 0.25
        else:
            delay_from_congestion = 0
        
        # Method 2: Delay from speed (assuming normal speed is 60 km/h for 10km journey)
        # Normal journey time at 60 km/h for 10km = 10 minutes
        # Actual journey time at current speed = 10 / (speed/60)
        if speed_kmh > 0:
            normal_time = 10  # minutes for 10km at 60 km/h
            actual_time = (10 / speed_kmh) * 60  # Convert to minutes
            delay_from_speed = max(0, actual_time - normal_time)
        else:
            delay_from_speed = 0
        
        # Use average of both methods (weighted toward congestion)
        estimated_delay = (delay_from_congestion * 0.6) + (delay_from_speed * 0.4)
        
        logger.info(f"Delay calculation:")
        logger.info(f"  From congestion ({congestion}%): {delay_from_congestion:.1f} min")
        logger.info(f"  From speed ({speed_kmh} km/h): {delay_from_speed:.1f} min")
        logger.info(f"  Final estimate: {estimated_delay:.1f} min")
        
        return round(estimated_delay, 1)


    def scrape_route(self, start: str, end: str, route_name: str) -> Dict:
        """
        Scrape traffic data for a specific route
        Combines DOM extraction + Visual analysis
        """
        logger.info(f"Scraping route: {route_name}")
        logger.info(f"From: {start} To: {end}")
        
        try:
            # Initialize driver if not already initialized
            if self.driver is None:
                if not self._init_driver():
                    raise Exception("Failed to initialize Chrome driver")
            
            # Build URL
            url = self._build_google_maps_url(start, end)
            logger.info(f"Loading URL: {url}")
            
            # Navigate to URL
            self.driver.get(url)
            
            # 🔥 HANDLE GOOGLE CONSENT DIALOG 🔥
            self._handle_google_consent()
            
            # Wait for page to load
            if not self._wait_for_page_load():
                logger.warning("Page did not load completely, proceeding anyway...")
            
            # Extract from DOM
            dom_metrics = self._extract_route_metrics_dom()
            
            # Visual analysis (KEY METHOD!)
            visual_metrics = self._capture_and_analyze_traffic_colors(route_name)
            
            # CALCULATE DELAY from visual metrics if DOM doesn't provide it
            calculated_delay = self._calculate_delay_from_congestion(
                visual_metrics.get('metrics', {})
            )

            # Use DOM delay if available, otherwise use calculated
            delay_minutes = self._extract_delay_minutes(dom_metrics)
            if delay_minutes == 0:
                delay_minutes = calculated_delay
            # Combine results
            result = {
                'route_name': route_name,
                'start_location': start,
                'end_location': end,
                'timestamp': datetime.utcnow().isoformat(),
                'extraction_method': 'browser_automation_visual_analysis',
                'dom_data': dom_metrics,
                'visual_analysis': visual_metrics.get('metrics', {}),
                'color_breakdown': visual_metrics.get('color_analysis', {}),
                'screenshot': visual_metrics.get('screenshot_path', ''),
                'delay_minutes': delay_minutes,
                'success': True
            }
            
            logger.info(f"Successfully scraped route: {route_name}")
            return result
            
        except Exception as e:
            logger.error(f"Error scraping route: {e}")
            return {
                'route_name': route_name,
                'error': str(e),
                'success': False,
                'timestamp': datetime.utcnow().isoformat()
            }
    
    def scrape_london_traffic(self) -> List[Dict]:
        """
        Scrape traffic data for multiple London routes
        This is what gets called from the API
        """
        logger.info("Starting London traffic scrape...")
        
        results = []
        
        try:
            # Initialize driver
            if not self._init_driver():
                raise Exception("Failed to initialize Chrome driver")
            
            # Scrape each route
            for route_info in self.LONDON_ROUTES:
                try:
                    result = self.scrape_route(
                        start=route_info['from'],
                        end=route_info['to'],
                        route_name=route_info['name']
                    )
                    results.append(result)
                    
                    # Random delay to avoid detection (2-5 seconds)
                    time.sleep(np.random.uniform(2, 5))
                    
                except Exception as e:
                    logger.error(f"Error scraping {route_info['name']}: {e}")
                    results.append({
                        'route_name': route_info['name'],
                        'error': str(e),
                        'success': False
                    })
            
            logger.info(f"Scraping complete. Successful: {sum(1 for r in results if r.get('success'))}/{len(results)}")
            
        finally:
            # Cleanup
            if self.driver:
                self.driver.quit()
                logger.info("Chrome driver closed")
        
        return results
    
    def get_traffic_data(self) -> Dict:
        """
        Main entry point for traffic scraping
        Returns formatted data ready for database storage
        """
        logger.info("=== STARTING TRAFFIC DATA SCRAPING ===")
        
        raw_results = self.scrape_london_traffic()
        
        # Transform to database-friendly format
        traffic_data = []
        
        for result in raw_results:
            if not result.get('success'):
                continue
            
            visual = result.get('visual_analysis', {})
            
            traffic_data.append({
                'location': result['start_location'],
                'road_name': result['route_name'],
                'congestion_level': visual.get('congestion_percentage', 0),
                'traffic_speed_kmh': visual.get('estimated_speed_kmh', 0),
                'delay_minutes': self._extract_delay_minutes(result['dom_data']),
                'incidents_count': 0,  # Would need additional scraping
                'timestamp': result['timestamp'],
                'raw_data': json.dumps(result),
                'screenshot_path': result.get('screenshot', '')
            })
        
        return {
            'success': len(traffic_data) > 0,
            'data_points': len(traffic_data),
            'traffic_data': traffic_data,
            'timestamp': datetime.utcnow().isoformat(),
            'scraping_method': 'google_maps_browser_automation_visual_analysis'
        }
    
    def _extract_delay_minutes(self, dom_data: Dict) -> float:
        """Extract delay in minutes from DOM data"""
        try:
            traffic_status = dom_data.get('traffic_status', '')
            
            # Look for delay patterns
            delay_match = re.search(r'(\d+)\s*min.*slower', traffic_status)
            if delay_match:
                return float(delay_match.group(1))
            
            return 0.0
            
        except:
            return 0.0


# Singleton instance
_scraper_instance = None

def get_traffic_scraper():
    """Get or create traffic scraper instance"""
    global _scraper_instance
    if _scraper_instance is None:
        _scraper_instance = GoogleMapsTrafficScraper(headless=True)
    return _scraper_instance