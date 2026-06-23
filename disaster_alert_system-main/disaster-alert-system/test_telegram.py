import asyncio
import os
from dotenv import load_dotenv
from services.telegram_service import TelegramService

load_dotenv()

async def test_telegram():
    print("🚀 Testing Telegram Integration...")
    
    service = TelegramService()
    if not service.bot_token:
        print("❌ No Bot Token found!")
        return

    # Try to fetch updates to see if we can find a chat ID
    print(f"Bot Token: {service.bot_token[:5]}...{service.bot_token[-5:]}")
    
    # We can't easily "get updates" with the service as currently written (it only sends),
    # but we can try to send to a dummy ID and check the response.
    
    dummy_id = "123456789"
    print(f"Attempting to send to dummy ID: {dummy_id}")
    
    success = await service.send_alert(dummy_id, "🔔 This is a test message from Disaster Alert System.")
    
    if success:
        print("✅ Message sent (Unexpected for dummy ID, but API call worked)")
    else:
        print("⚠️ Message failed as expected (Dummy ID), but service logic executed.")

if __name__ == "__main__":
    asyncio.run(test_telegram())
