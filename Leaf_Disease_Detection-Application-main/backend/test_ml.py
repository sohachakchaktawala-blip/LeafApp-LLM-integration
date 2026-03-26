import os
from app.services.ml_service import ml_service

def test_prediction():
    print("Testing ML Service Load...")
    print("API Key configured:", ml_service.api_key[:5] + "...")
    
    # Create a dummy image block to test predict
    import numpy as np
    import cv2
    # create random 224x224 RGB image
    dummy_img = np.random.randint(0, 256, (224, 224, 3), dtype=np.uint8)
    # encode it to bytes
    _, dummy_bytes = cv2.imencode('.jpg', dummy_img)
    
    try:
        print("Sending dummy image to PlantNet API...")
        res = ml_service.predict(dummy_bytes.tobytes())
        print("Prediction result:", res)
    except Exception as e:
        print("Prediction failed:", e)

if __name__ == "__main__":
    test_prediction()

