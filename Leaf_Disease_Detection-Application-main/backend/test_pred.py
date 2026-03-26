import os
import sys

sys.path.append(os.getcwd())

from app.services.ml_service import ml_service

try:
    with open(r'uploads/032ada77-e9e2-4662-b1ad-d7a5e3f5bb03.jpg', 'rb') as f:
        content = f.read()
    print("Testing regular success or PlantNet 404 path")
    res = ml_service.predict(content, 'image.jpg')
    print("Result:", res)
    
    print("\nTesting generic filename path")
    res2 = ml_service.predict(content, 'upload_12345.jpg')
    print("Result2:", res2)
except Exception as e:
    import traceback
    traceback.print_exc()
