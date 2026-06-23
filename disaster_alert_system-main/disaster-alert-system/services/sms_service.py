import os
import aiohttp
from typing import List, Optional

class SmsService:
    def __init__(self):
        self.api_key = os.getenv("FAST2SMS_API_KEY")
        self.base_url = "https://www.fast2sms.com/dev/bulkV2"
        
        if not self.api_key:
            print("⚠️ FAST2SMS_API_KEY not found in environment variables. SMS will not be sent.")

    async def send_alert(self, phone_numbers: List[str], message: str) -> bool:
        """
        Send SMS alert to a list of phone numbers using Fast2SMS Quick Route.
        """
        if not self.api_key:
            print(f"❌ SMS Skipped (No API Key): {message}")
            return False

        if not phone_numbers:
            return False

        # Sanitize numbers: remove spaces, dashes, parens, +
        clean_numbers = []
        for num in phone_numbers:
            if num:
                # Keep only digits
                clean_num = "".join(filter(str.isdigit, str(num)))
                # If it starts with 91 and is 12 digits, keep it. If 10 digits, keep it.
                # Fast2SMS is flexible but clean digits are best.
                if len(clean_num) >= 10:
                    clean_numbers.append(clean_num)
        
        if not clean_numbers:
            print("❌ No valid phone numbers found.")
            return False

        # Fast2SMS expects numbers as a comma-separated string
        numbers_str = ",".join(clean_numbers)
        
        params = {
            "authorization": self.api_key,
            "route": "q",
            "message": message,
            "language": "english",
            "numbers": numbers_str,
            "flash": 0
        }

        try:
            print(f"📨 Sending SMS to: {numbers_str}")
            async with aiohttp.ClientSession(connector=aiohttp.TCPConnector(ssl=False)) as session:
                async with session.get(self.base_url, params=params) as response:
                    data = await response.json()
                    print(f"📡 Fast2SMS Response: {data}")
                    
                    if data.get("return") == True:
                        print(f"✅ SMS sent successfully.")
                        return True
                    else:
                        print(f"❌ Fast2SMS Error: {data.get('message')}")
                        return False
        except Exception as e:
            print(f"❌ SMS Network Error: {e}")
            return False
