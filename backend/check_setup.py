#!/usr/bin/env python3
"""
Check if all dependencies are properly installed
Run this before running the scraper
"""
import sys

def check_imports():
    """Check if all required packages are installed"""
    print("Checking Python packages...")
    print("-" * 60)
    
    packages = {
        'undetected_chromedriver': 'undetected-chromedriver',
        'selenium': 'selenium',
        'cv2': 'opencv-python',
        'numpy': 'numpy',
        'PIL': 'Pillow'
    }
    
    missing = []
    
    for module_name, package_name in packages.items():
        try:
            __import__(module_name)
            print(f"✅ {package_name}")
        except ImportError:
            print(f"❌ {package_name} - NOT INSTALLED")
            missing.append(package_name)
    
    print()
    
    if missing:
        print("Missing packages. Install with:")
        print(f"pip install {' '.join(missing)}")
        return False
    
    return True

def check_chrome():
    """Check if Chrome is installed"""
    print("Checking Chrome browser...")
    print("-" * 60)
    
    import subprocess
    import platform
    
    if platform.system() == 'Darwin':  # macOS
        try:
            result = subprocess.run(
                ['mdfind', 'kMDItemKind == "Application" && kMDItemDisplayName == "Google Chrome"'],
                capture_output=True,
                text=True
            )
            
            if result.stdout.strip():
                print(f"✅ Chrome found at: {result.stdout.strip()}")
                return True
            else:
                print("❌ Chrome not found")
                print("Install from: https://www.google.com/chrome/")
                return False
                
        except Exception as e:
            print(f"⚠️  Could not verify Chrome: {e}")
            return True  # Assume it's there
    
    elif platform.system() == 'Linux':
        try:
            result = subprocess.run(['which', 'google-chrome'], capture_output=True)
            if result.returncode == 0:
                print("✅ Chrome installed")
                return True
            else:
                print("❌ Chrome not found")
                print("Install with: sudo apt-get install google-chrome-stable")
                return False
        except:
            return True
    
    else:  # Windows
        import os
        chrome_paths = [
            r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
        ]
        
        for path in chrome_paths:
            if os.path.exists(path):
                print(f"✅ Chrome found at: {path}")
                return True
        
        print("❌ Chrome not found")
        print("Install from: https://www.google.com/chrome/")
        return False

def test_undetected_chrome():
    """Try to initialize undetected-chromedriver"""
    print("\nTesting undetected-chromedriver...")
    print("-" * 60)
    
    try:
        import undetected_chromedriver as uc
        import subprocess
        
        # Get Chrome version
        try:
            if sys.platform == 'darwin':  # macOS
                result = subprocess.run(
                    ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--version'],
                    capture_output=True,
                    text=True
                )
                chrome_version = result.stdout.strip().split()[-1]
                print(f"Chrome version: {chrome_version}")
        except:
            pass
        
        print("Attempting to initialize driver (auto-detecting version)...")
        
        options = uc.ChromeOptions()
        options.add_argument('--headless=new')
        
        # Let it auto-detect Chrome version (don't hardcode version_main)
        driver = uc.Chrome(options=options, use_subprocess=True)
        
        print("✅ Driver initialized successfully!")
        
        # Test basic functionality
        driver.get('https://www.google.com')
        title = driver.title
        print(f"✅ Can load pages (loaded: {title})")
        
        driver.quit()
        print("✅ Driver cleanup successful")
        
        return True
        
    except Exception as e:
        print(f"❌ Failed to initialize driver: {e}")
        print()
        print("Possible solutions:")
        print("  1. Update undetected-chromedriver: pip install --upgrade undetected-chromedriver")
        print("  2. Make sure Chrome is installed and up to date")
        print("  3. Try: pip install --force-reinstall undetected-chromedriver")
        return False

def main():
    print()
    print("╔════════════════════════════════════════════════════════════╗")
    print("║           CITISENSE SETUP VERIFICATION                     ║")
    print("╚════════════════════════════════════════════════════════════╝")
    print()
    
    all_good = True
    
    # Check 1: Python version
    print(f"Python version: {sys.version}")
    if sys.version_info < (3, 8):
        print("⚠️  Python 3.8+ recommended")
    else:
        print("✅ Python version OK")
    print()
    
    # Check 2: Packages
    if not check_imports():
        all_good = False
    print()
    
    # Check 3: Chrome
    if not check_chrome():
        all_good = False
    print()
    
    # Check 4: Driver initialization
    if all_good:
        if not test_undetected_chrome():
            all_good = False
    
    print()
    print("=" * 60)
    
    if all_good:
        print("✅ ALL CHECKS PASSED!")
        print()
        print("You're ready to run the scraper:")
        print("  python test_scraper.py")
    else:
        print("❌ SOME CHECKS FAILED")
        print()
        print("Fix the issues above, then run this check again.")
    
    print("=" * 60)
    print()

if __name__ == "__main__":
    main()