
import tensorflow as tf
import os

MODEL_DIR = os.path.join(
    "models",
    "models-20261120T153238Z-1-001",
    "models"
)

model_files = [
    "ResNet20_best.keras",
    "DenseNet121_best.keras",
    "InceptionV3_best.keras"
]

for filename in model_files:
    model_path = os.path.join(MODEL_DIR, filename)

    print("\nTesting:", filename)

    try:
        model = tf.keras.models.load_model(
            model_path,
            compile=False
        )

        print("Status: Loaded successfully")
        print("Input shape:", model.input_shape)
        print("Output shape:", model.output_shape)

    except Exception as e:
        print("Status: Loading failed")
        print("Error:", str(e)[:1000])
