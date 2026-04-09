from reportlab.pdfgen import canvas
import os

os.makedirs('uploads', exist_ok=True)
c = canvas.Canvas('uploads/arjun_resume.pdf')
c.drawString(100, 750, "Arjun Das")
c.drawString(100, 730, "Software Engineer")
c.drawString(100, 710, "Skills: python, django, flask, rest api, docker, postgresql, aws")
c.drawString(100, 690, "Experience: 3 years building scalable backend systems.")
c.save()
print("Generated uploads/arjun_resume.pdf successfully.")
