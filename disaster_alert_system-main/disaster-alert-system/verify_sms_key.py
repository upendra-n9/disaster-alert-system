import asyncio
import os
from dotenv import load_dotenv
from services.sms_service import SmsService

# Load env vars
load_dotenv()

async def verify_key():
    print("🔑 Verifying Fast2SMS API Key...")
    
    api_key = os.getenv("FAST2SMS_API_KEY")
    if not api_key:
        print("❌ Error: FAST2SMS_API_KEY not found in .env")
        return

    print(f"   Key found: {api_key[:5]}...{api_key[-5:]}")
    
    sms_service = SmsService()
    
    # Try sending to a dummy number. 
    # If key is valid, we expect an error about the number or balance, NOT auth.
    # Fast2SMS usually returns { return: false, message: "..." }
    
    print("\n📨 Attempting to send test SMS...")
    # Using a clearly invalid number to avoid actually sending/costing money if possible, 
    # but valid enough to pass basic regex if needed. 
    # Actually, let's use a 10-digit dummy.
    test_numbers = ["9999999999", "+919999999999", "9199999999"]
    
    for num in test_numbers:
        print(f"\n📨 Testing number: {num}")
        try:
            success = await sms_service.send_alert(
                phone_numbers=[num],
                message="Test from Disaster Alert System"
            )
            
            if success:
                print("✅ SMS Sent Successfully!")
            else:
                print("⚠️ SMS Send Failed")
                
        except Exception as e:
            print(f"❌ Exception occurred: {e}")
        
    print("\nNOTE: If you see 'Invalid Numbers' or 'Insufficient Balance', the KEY IS VALID.")
    print("If you see 'Invalid Authorization' or '401', the KEY IS INVALID.")

if __name__ == "__main__":
    asyncio.run(verify_key())
