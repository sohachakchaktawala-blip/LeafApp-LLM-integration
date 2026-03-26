import os
import sys

sys.path.append(os.getcwd())

from app.services.llm_service import llm_service

print(llm_service.chat("Kya haal hai?"))
