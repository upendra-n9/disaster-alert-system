import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from typing import Dict

class NotificationService:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.sender_email = os.getenv("GMAIL_USER")
        self.sender_password = os.getenv("GMAIL_APP_PASSWORD")
    
    def send_email_alert(self, recipient_email: str, alert: Dict, location_name: str = "Unknown Location") -> Dict:
        """Send disaster alert via Email"""
        if not self.sender_email or not self.sender_password:
            return {"success": False, "error": "Missing GMAIL_USER or GMAIL_APP_PASSWORD"}
            
        try:
            msg = MIMEMultipart()
            msg['From'] = self.sender_email
            msg['To'] = recipient_email
            msg['Subject'] = f"🚨 DISASTER ALERT: {alert['type']} ({alert['severity']}) at {location_name}"
            
            body = self._format_alert_html(alert, location_name)
            msg.attach(MIMEText(body, 'html'))
            
            print(f"Attempting to send email to {recipient_email} via {self.smtp_server}:{self.smtp_port}...")
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.ehlo() # Can be omitted
            server.starttls()
            server.ehlo() # Can be omitted
            server.login(self.sender_email, self.sender_password)
            text = msg.as_string()
            server.sendmail(self.sender_email, recipient_email, text)
            server.quit()
            
            print(f"✅ Email sent successfully to {recipient_email}")
            return {"success": True}
            
        except Exception as e:
            print(f"❌ FAILED to send email: {str(e)}")
            return {"success": False, "error": str(e)}
    
    def _format_alert_html(self, alert: Dict, location_name: str) -> str:
        """Format alert message as HTML"""
        color = "red" if alert['severity'] == "High" else "orange"
        
                
        return f"""
        <html>
          <body style="font-family: Arial, sans-serif;">
            <div style="border: 2px solid {color}; padding: 20px; border-radius: 10px;">
                <h1 style="color: {color};">🚨 {alert['type']} Alert</h1>
                <p style="font-size: 16px;"><strong>Location:</strong> {location_name}</p>
                <p><strong>Severity:</strong> {alert['severity']}</p>
                <p><strong>Description:</strong> {alert['description']}</p>
                <div style="background-color: #f8f9fa; padding: 15px; margin-top: 15px;">
                    <h3>⚠️ Safety Instructions:</h3>
                    <p>{alert['instructions']}</p>
                </div>
                <p style="color: #666; font-size: 12px; margin-top: 20px;">
                    Time: {alert.get('timestamp', 'Now')}
                </p>
            </div>
          </body>
        </html>
        """

    def send_safe_email_alert(self, recipient_email: str, location_name: str) -> Dict:
        """Send safe notification via Email"""
        if not self.sender_email or not self.sender_password:
            return {"success": False, "error": "Missing GMAIL_USER or GMAIL_APP_PASSWORD"}
            
        try:
            msg = MIMEMultipart()
            msg['From'] = self.sender_email
            msg['To'] = recipient_email
            msg['Subject'] = f"✅ You are in a Safe Zone - Disaster Alert"
            
            body = f"""
            <html>
              <body style="font-family: Arial, sans-serif;">
                <div style="border: 2px solid #22c55e; padding: 20px; border-radius: 10px;">
                    <h1 style="color: #22c55e;">✅ You are Safe</h1>
                    <p>Good news! No active disaster risks were detected at your registered location: <strong>{location_name}</strong>.</p>
                    <p>We will continue to monitor the situation and alert you immediately if anything changes.</p>
                    <div style="background-color: #f0fdf4; padding: 15px; margin-top: 15px; color: #15803d;">
                        <h3>🛡️ Status: Protected</h3>
                        <p>Monitoring active for Weather, Cyclones, and Earthquakes.</p>
                    </div>
                    <p style="color: #666; font-size: 12px; margin-top: 20px;">
                        Disaster Alert System
                    </p>
                </div>
              </body>
            </html>
            """
            msg.attach(MIMEText(body, 'html'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(self.sender_email, self.sender_password)
            text = msg.as_string()
            server.sendmail(self.sender_email, recipient_email, text)
            server.quit()
            
            print(f"✅ Safe Email sent successfully to {recipient_email}")
            return {"success": True}
            
        except Exception as e:
            print(f"❌ FAILED to send safe email: {str(e)}")
            return {"success": False, "error": str(e)}
