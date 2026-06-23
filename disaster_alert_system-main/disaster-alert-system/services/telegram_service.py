import os
import aiohttp
from typing import List, Dict, Any
from services.messaging_provider import MessagingProvider

class TelegramService(MessagingProvider):
    def __init__(self):
        self.bot_token = os.getenv("TELEGRAM_BOT_TOKEN")
        self.base_url = f"https://api.telegram.org/bot{self.bot_token}"
        
        if not self.bot_token:
            print("⚠️ TELEGRAM_BOT_TOKEN not found. Telegram alerts will not be sent.")

    async def send_alert(self, recipient: str, message: str, **kwargs) -> bool:
        """
        Send a message to a Telegram Chat ID.
        :param recipient: Telegram Chat ID.
        :param message: Message text.
        """
        if not self.bot_token:
            return False
            
        if not recipient:
            return False

        recipient = str(recipient).strip()

        url = f"{self.base_url}/sendMessage"
        payload = {
            "chat_id": recipient,
            "text": message,
            "parse_mode": "HTML"
        }

        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(url, json=payload) as response:
                    data = await response.json()
                    if data.get("ok"):
                        print(f"✅ Telegram message sent to {recipient}")
                        return True
                    else:
                        print(f"❌ Telegram Error: {data.get('description')}")
                        return False
        except Exception as e:
            print(f"❌ Telegram Network Error: {e}")
            return False

    async def poll_updates(self):
        """
        Poll for updates and reply with Chat ID.
        """
        if not self.bot_token:
            return

        offset = 0
        url = f"{self.base_url}/getUpdates"
        
        try:
            async with aiohttp.ClientSession() as session:
                # Use long polling with timeout=10s
                async with session.get(url, params={"offset": offset, "timeout": 10}) as response:
                    if response.status == 200:
                        data = await response.json()
                        if data.get("ok"):
                            for result in data.get("result", []):
                                update_id = result.get("update_id")
                                # Confirm processing by setting offset to update_id + 1
                                # In a real looped poller, this offset would be maintained across calls.
                                # Here we are just handling one-off checks or relying on the loop in main.py to manage state if we were passing offset.
                                # However, since main.py will call this periodically, we need to handle offset management better or just process recent ones.
                                # For simplicity in this "helper" feature: we will just reply to any /start we see.
                                # Telegram will keep sending the same message until we acknowledge it with a higher offset.
                                # So we MUST return the new offset or handle it.
                                
                                # Let's just process and acknowledge.
                                offset = update_id + 1
                                
                                message = result.get("message", {})
                                chat_id = message.get("chat", {}).get("id")
                                text = message.get("text", "")
                                
                                # Handle /start (with or without parameters)
                                if text and text.startswith("/start") and chat_id:
                                    reply_text = f"✅ Welcome to Disaster Alert!\n\nYour Chat ID is: `{chat_id}`\n\nPlease copy this ID and paste it in the registration form."
                                    # Send reply
                                    await self.send_alert(chat_id, reply_text)
                                    
                                    # Acknowledge to Telegram so we don't reply forever
                                    # We do this by making a dummy call with new offset
                                    async with session.get(url, params={"offset": offset, "timeout": 1}) as _:
                                        pass
        except Exception as e:
            # Silent fail for polling errors to not clutter logs
            pass
