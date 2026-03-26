import sys
import traceback
import tensorflow as tf # type: ignore

try:
    print("Loading model...")
    model = tf.keras.models.load_model('app/models/leaf_disease_model.h5')
    print("Model loaded successfully!")
except Exception as e:
    with open('clean_error.txt', 'w', encoding='utf-8') as f:
        f.write(traceback.format_exc())
    print("Wrote error to clean_error.txt")
