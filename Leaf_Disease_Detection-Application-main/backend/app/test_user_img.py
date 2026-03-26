import os
import sys

# setup path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.dirname(backend_dir))

from services.ml_service import ml_service

img_path = r"c:\Users\soha\OneDrive\Desktop\LeafDieasesDetection-final\Leaf_Disease_Detection-Application-main\backend\app\dataset_extracted\plantvillage dataset\color\Apple___Apple_scab\0a5e9323-dbad-432d-ac58-d291718345d9___FREC_Scab 3417.JPG"

print(f"Testing image: {img_path}")
print(f"Exists? {os.path.exists(img_path)}")

with open(img_path, "rb") as f:
    img_bytes = f.read()

try:
    res = ml_service.predict(img_bytes)
    print("Prediction Result:", res)
except Exception as e:
    import traceback
    traceback.print_exc()
