import asyncio
import os
from dotenv import load_dotenv
from services.sms_service import SmsService
from services.notification_service import NotificationService

# Load env vars
load_dotenv()

async def verify_live():
    print("🚀 Starting Live Notification Verification...")
    
    # User Details
    phone = "7019464596"
    email = "forwebsitelogin555@gmail.com"
    
    print(f"📱 Target Phone: {phone}")
    print(f"📧 Target Email: {email}")
    
    # 1. Test SMS
    print("\n[1/2] Testing SMS...")
    sms_service = SmsService()
    try:
        success = await sms_service.send_alert(
            phone_numbers=[phone],
            message="Disaster Alert System: This is a test alert. Stay safe!"
        )
        if success:
            print("✅ SMS Sent Successfully!")
        else:
            print("❌ SMS Failed.")
    except Exception as e:
        print(f"❌ SMS Error: {e}")
        
    # 2. Test Email
    print("\n[2/2] Testing Email...")
    # Note: NotificationService handles email internally using smtplib
    # We'll instantiate it and use its _send_email method directly if possible, 
    # or use the public send_alert method which tries both.
    
    # Let's use a simple direct email test to be sure, reusing logic from NotificationService
    # or just importing it.
    
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart
    import smtplib
    
    gmail_user = os.getenv("GMAIL_USER")
    gmail_password = os.getenv("GMAIL_APP_PASSWORD")
    
    if not gmail_user or not gmail_password:
        print("❌ Missing Gmail credentials in .env")
        return

    try:
        msg = MIMEMultipart()
        msg['From'] = gmail_user
        msg['To'] = email
        msg['Subject'] = "Disaster Alert System: Test Email"
        
        body = "This is a test email from your Disaster Alert System. If you see this, email notifications are working!"
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(gmail_user, gmail_password)
        text = msg.as_string()
        server.sendmail(gmail_user, email, text)
        server.quit()
        print("✅ Email Sent Successfully!")
        
    except Exception as e:
        print(f"❌ Email Failed: {e}")

if __name__ == "__main__":
    asyncio.run(verify_live())
