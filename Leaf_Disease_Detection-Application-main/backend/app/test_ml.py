import os
from services.ml_service import ml_service

def test_prediction():
    print("Testing ML Service Load...")
    if ml_service.model:  # type: ignore
        print("Model loaded successfully!")
        
        # Create a dummy image block to test predict
        import numpy as np
        import cv2
        # create random 224x224 RGB image
        dummy_img = np.random.randint(0, 256, (224, 224, 3), dtype=np.uint8)
        # encode it to bytes
        _, dummy_bytes = cv2.imencode('.jpg', dummy_img)
        
        try:
            res = ml_service.predict(dummy_bytes.tobytes())
            print("Prediction result:", res)
        except Exception as e:
            print("Prediction failed:", e)
    else:
        print("Model failed to load, ml_service.model is None")

if __name__ == "__main__":
    test_prediction()
