import os
import requests

class LLMService:
    def __init__(self):
        # We enforce the provided Gemini API key as requested by the user
        self.api_key = os.getenv("GEMINI_API_KEY", "AIzaSyCRskgDvci1yEwO2CF709YJBHonZvxIWqw")

    def _call_gemini(self, prompt: str):
        if not self.api_key or "your_llm" in self.api_key:
            return None

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={self.api_key}"
        
        headers = {
            "Content-Type": "application/json"
        }
        
        data = {
            "contents": [{
                "parts": [{"text": prompt}]
            }]
        }
        
        try:
            response = requests.post(url, headers=headers, json=data, timeout=15)
            response.raise_for_status()
            
            res_json = response.json()
            candidates = res_json.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts:
                    return parts[0].get("text", "")
            return None
        except Exception as e:
            print(f"Error calling Gemini provider: {e}")
            return None

    def get_disease_info(self, disease_name: str):
        prompt = (
            "You are an expert plant pathologist AI. "
            "You must fluently support English, Hindi, and Gujarati. "
            f"Provide a brief 2-sentence explanation and 1 explicit treatment for this plant/disease: '{disease_name}'. "
            "If the disease name includes non-English words, respond strictly in that language. Otherwise respond in English."
        )
        
        real_response = self._call_gemini(prompt)
        if real_response:
            return real_response
            
        return f"The disease '{disease_name}' typically manifests as lesions on leaves. Treatment often implies using copper-based fungicides and ensuring proper spacing between plants to reduce humidity."

    def chat(self, message: str):
        prompt = (
            "You are a helpful virtual assistant for a Leaf Disease Detection Application. "
            "You must perfectly support 3 languages: English, Hindi, and Gujarati. "
            "Always respond in the exact same language (English, Hindi, or Gujarati) that the user used in their message. "
            "Answer the following query concisely and accurately:\n\n"
            f"User query: {message}"
        )
        
        real_response = self._call_gemini(prompt)
        if real_response:
            return real_response

        return f"I am a Leaf Disease AI Assistant. You asked: '{message}'. But I encountered a temporary network error connecting to my Gemini AI brain."

llm_service = LLMService()
