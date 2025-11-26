import requests
import time
from datetime import datetime, timedelta
import json

# Configuration
URL = "https://file-service.aifinyo.dev/files/d055fc11-3167-45d1-914e-e1e2ee82c213/extraction"

class DoSTestRunner:
    def __init__(self, url):
        self.url = url
        self.results = {
            'test_start': None,
            'test_end': None,
            'total_requests': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'rate_limited': 0,
            'error_details': [],
            'observations': []
        }
    
    def run_test(self, duration_minutes, expected_requests):
        """Run a test for specified duration and track results."""
        print(f"\n{'='*70}")
        print(f"TEST: {duration_minutes} minute test - Target: {expected_requests} requests")
        print(f"{'='*70}")
        
        start_time = datetime.now()
        end_time = start_time + timedelta(minutes=duration_minutes)
        
        request_count = 0
        success_count = 0
        fail_count = 0
        rate_limited_count = 0
        
        # Calculate delay to achieve target requests
        delay = (duration_minutes * 60) / expected_requests
        
        print(f"Start Time: {start_time.strftime('%H:%M:%S')}")
        print(f"End Time: {end_time.strftime('%H:%M:%S')}")
        print(f"Delay between requests: {delay:.2f} seconds")
        print(f"Expected requests per minute: {expected_requests/duration_minutes:.1f}")
        print("-" * 70)
        
        try:
            while datetime.now() < end_time:
                request_count += 1
                
                try:
                    response = requests.get(self.url, timeout=30)
                    
                    if response.status_code == 200:
                        success_count += 1
                        status = "✓ SUCCESS"
                    elif response.status_code == 429:
                        rate_limited_count += 1
                        status = "⚠ RATE LIMITED"
                    else:
                        fail_count += 1
                        status = f"✗ FAILED ({response.status_code})"
                    
                    # Print progress every 10 requests
                    if request_count % 10 == 0:
                        elapsed = (datetime.now() - start_time).total_seconds() / 60
                        print(f"[{request_count:4d}] {status} | "
                              f"Elapsed: {elapsed:.1f}m | "
                              f"Success: {success_count} | "
                              f"Failed: {fail_count} | "
                              f"Rate Limited: {rate_limited_count}")
                
                except requests.exceptions.RequestException as e:
                    fail_count += 1
                    if request_count % 10 == 0:
                        print(f"[{request_count:4d}] ✗ ERROR: {str(e)[:50]}")
                
                # Wait before next request
                time.sleep(delay)
        
        except KeyboardInterrupt:
            print("\n\n⚠ Test interrupted by user")
        
        # Calculate results
        actual_duration = (datetime.now() - start_time).total_seconds() / 60
        success_rate = (success_count / request_count * 100) if request_count > 0 else 0
        
        print(f"\n{'='*70}")
        print(f"TEST RESULTS - {duration_minutes} minute test")
        print(f"{'='*70}")
        print(f"Duration: {actual_duration:.2f} minutes")
        print(f"Total Requests: {request_count}")
        print(f"Successful: {success_count} ({success_rate:.1f}%)")
        print(f"Failed: {fail_count}")
        print(f"Rate Limited (429): {rate_limited_count}")
        print(f"Average Rate: {request_count/actual_duration:.1f} requests/minute")
        
        # Determine observation
        if rate_limited_count > 0:
            observation = "Rate limiting detected"
        elif fail_count > request_count * 0.1:  # More than 10% failures
            observation = "Server showing signs of stress"
        else:
            observation = "No rate limiting detected" if duration_minutes <= 10 else "No throttling observed"
        
        print(f"Observation: {observation}")
        print(f"{'='*70}\n")
        
        return {
            'duration_minutes': duration_minutes,
            'requests_sent': request_count,
            'success_rate': f"{success_rate:.0f}%",
            'observation': observation,
            'successful': success_count,
            'failed': fail_count,
            'rate_limited': rate_limited_count
        }

def main():
    """Run the three test scenarios."""
    print("\n" + "="*70)
    print("DENIAL OF SERVICE VULNERABILITY TEST")
    print("Testing endpoint for rate limiting and throttling")
    print("="*70)
    print(f"\nTarget URL: {URL}")
    print(f"Test Start Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    tester = DoSTestRunner(URL)
    all_results = []
    
    # Test scenarios
    tests = [
        (5, 300),    # 5 minutes, 300 requests
        (10, 600),   # 10 minutes, 600 requests
        (30, 1800)   # 30 minutes, 1800 requests
    ]
    
    print("\n⚠ WARNING: This test will make many requests to the server.")
    print("Only run this against systems you own or have permission to test!")
    
    response = input("\nDo you want to proceed? (yes/no): ")
    if response.lower() != 'yes':
        print("Test cancelled.")
        return
    
    # Run each test
    for duration, expected_requests in tests:
        result = tester.run_test(duration, expected_requests)
        all_results.append(result)
        
        # Short break between tests
        if duration < 30:
            print(f"\nWaiting 30 seconds before next test...\n")
            time.sleep(30)
    
    # Print summary table
    print("\n" + "="*70)
    print("FINAL SUMMARY - TEST RESULTS TABLE")
    print("="*70)
    print(f"{'Test Duration':<15} {'Requests Sent':<15} {'Success Rate':<15} {'Server Response':<25}")
    print("-" * 70)
    
    for result in all_results:
        print(f"{result['duration_minutes']} minutes{'':<6} "
              f"{result['requests_sent']:<15} "
              f"{result['success_rate']:<15} "
              f"{result['observation']:<25}")
    
    print("="*70)
    
    # Save results to JSON file
    output_file = f"dos_test_results_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(output_file, 'w') as f:
        json.dump({
            'test_date': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'target_url': URL,
            'results': all_results
        }, f, indent=2)
    
    print(f"\n✓ Results saved to: {output_file}")
    print("\n⚠ SECURITY NOTE: If all tests show 100% success rate with no")
    print("   rate limiting, this confirms a serious DoS vulnerability!")

if __name__ == "__main__":
    main()