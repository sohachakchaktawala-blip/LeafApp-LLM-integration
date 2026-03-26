import os
import zipfile
import tensorflow as tf
from tensorflow.keras import layers, models  # type: ignore
import shutil

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ARCHIVE_PATH = os.path.join(BASE_DIR, "archive.zip")
DATASET_DIR = os.path.join(BASE_DIR, "dataset_extracted")
MODEL_SAVE_PATH = os.path.join(BASE_DIR, "models", "leaf_disease_model.h5")

# Hyperparameters
BATCH_SIZE = 16
IMG_SIZE = (224, 224)
EPOCHS = 1 # Train for 1 epoch so backend integration can be verified without hours of CPU training

def main():
    print("🌿 Starting PlantVillage Training Pipeline...")
    
    # 1. Extract the dataset
    if not os.path.exists(DATASET_DIR):
        print(f"📦 Extracting {ARCHIVE_PATH} to {DATASET_DIR}...")
        os.makedirs(DATASET_DIR, exist_ok=True)
        try:
            with zipfile.ZipFile(ARCHIVE_PATH, 'r') as zip_ref:
                zip_ref.extractall(DATASET_DIR)
        except Exception as e:
            print(f"❌ Failed to extract zip: {e}")
            return
            
    # The Kaggle dataset structure usually has a nested folder like 'PlantVillage' or similar
    # We need to find the folder that contains all the actual class folders (Apple___Apple_scab, etc)
    target_data_dir = None
    for root, dirs, files in os.walk(DATASET_DIR):
        # Look for a directory that has a bunch of class subdirectories and no more nested folders
        if len(dirs) > 20: 
            target_data_dir = root
            print(f"📂 Found dataset root at: {target_data_dir} with {len(dirs)} classes")
            break
            
    if not target_data_dir:
        print("❌ Could not find the class directories in the extracted zip.")
        return

    # 2. No pre-filtering. Let TensorFlow handle corrupt images natively.
    # In newer TF versions, `image_dataset_from_directory` will warn and skip unreadable files.
    print("⏳ Loading images into TensorFlow datasets (corrupt files will be skipped automatically)...")

    train_ds = tf.keras.utils.image_dataset_from_directory(
        target_data_dir,
        validation_split=0.2,
        subset="training",
        seed=123,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE)

    val_ds = tf.keras.utils.image_dataset_from_directory(
        target_data_dir,
        validation_split=0.2,
        subset="validation",
        seed=123,
        image_size=IMG_SIZE,
        batch_size=BATCH_SIZE)

    class_names = train_ds.class_names
    print(f"📑 Found {len(class_names)} total classes.")
    
    # Optional: Save the dynamically found classes to a file so ml_service can read them
    class_list_path = os.path.join(BASE_DIR, "models", "classes.txt")
    os.makedirs(os.path.dirname(class_list_path), exist_ok=True)
    with open(class_list_path, "w") as f:
        for c in class_names:
            f.write(c + "\n")
    print(f"📝 Saved class list to {class_list_path}")

    # 3. Configure dataset for performance without caching all to RAM (to fix MemoryError)
    # Since training locally on CPU takes hours, we take only 10% of the dataset
    AUTOTUNE = tf.data.AUTOTUNE
    
    # Calculate exactly 10% of total batches
    train_batches = train_ds.cardinality().numpy()
    val_batches = val_ds.cardinality().numpy()
    
    train_ds = train_ds.take(max(1, int(train_batches * 0.1))).shuffle(1000).prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.take(max(1, int(val_batches * 0.1))).prefetch(buffer_size=AUTOTUNE)

    # 4. Build Model (MobileNetV2 based for speed and efficiency)
    print("🤖 Building neural network...")
    
    # Core preprocessing layered into the model directly
    data_augmentation = tf.keras.Sequential([
        layers.RandomFlip("horizontal"),
        layers.RandomRotation(0.2),
    ])
    
    # Base model MobileNetV2 pre-trained on ImageNet
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights='imagenet'
    )
    # Freeze the base model
    base_model.trainable = False 

    # Building the top layers
    inputs = tf.keras.Input(shape=(224, 224, 3))
    # Preprocess inputs directly in graph (Normalize 0-255 to -1 to 1 for MobileNetV2)
    x = tf.keras.applications.mobilenet_v2.preprocess_input(inputs) 
    x = data_augmentation(x)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.2)(x)
    outputs = layers.Dense(len(class_names), activation='softmax')(x)
    
    model = tf.keras.Model(inputs, outputs)

    model.compile(optimizer='adam',
                  loss=tf.keras.losses.SparseCategoricalCrossentropy(from_logits=False),
                  metrics=['accuracy'])

    print(model.summary())

    # 5. Train Model
    print("🚀 Starting training phase...")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=EPOCHS
    )

    # 6. Save final model
    print(f"💾 Saving trained model to {MODEL_SAVE_PATH}...")
    model.save(MODEL_SAVE_PATH)
    
    print("✅ Training complete! The backend can now load the actual model.")

if __name__ == '__main__':
    main()
