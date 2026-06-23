from abc import ABC, abstractmethod
from typing import List, Dict, Any

class MessagingProvider(ABC):
    @abstractmethod
    async def send_alert(self, recipient: str, message: str, **kwargs) -> bool:
        """
        Send an alert to a recipient.
        :param recipient: The identifier for the recipient (phone number, email, chat_id, etc.)
        :param message: The message content to send.
        :param kwargs: Additional arguments specific to the provider.
        :return: True if sent successfully, False otherwise.
        """
        pass
