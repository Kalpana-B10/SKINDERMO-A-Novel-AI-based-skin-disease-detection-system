
import tensorflow as tf
import numpy as np
from PIL import Image
import os

MODEL_DIR = os.path.join(
    "models",
    "models-20261120T153238Z-1-001",
    "models"
)

IMAGE_PATH = "sample.jpg"

CLASS_NAMES = [
    "akiec", "bcc", "bkl", "df",
    "mel", "nv", "vasc"
]

MODEL_FILES = [
    "ResNet20_best.keras",
    "DenseNet121_best.keras",
    "InceptionV3_best.keras"
]

image = Image.open(IMAGE_PATH).convert("RGB")
image = image.resize((224, 224))

image_array = np.array(image, dtype=np.float32)
image_array = image_array / 255.0
image_array = np.expand_dims(image_array, axis=0)

for filename in MODEL_FILES:

    print("\nTesting:", filename)

    model = tf.keras.models.load_model(
        os.path.join(MODEL_DIR, filename),
        compile=False
    )

    predictions = model.predict(image_array, verbose=0)

    predicted_index = np.argmax(predictions[0])
    confidence = float(predictions[0][predicted_index])

    print("Predicted class:", CLASS_NAMES[predicted_index])
    print("Confidence:", round(confidence * 100, 2), "%")
