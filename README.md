# SKINDERMO: A Novel AI-Based Skin Disease Detection System

## 1. Project Overview

**SKINDERMO** is an AI-based skin disease detection system developed to analyse skin lesion images using deep learning techniques. The system integrates multiple deep learning models to provide independent predictions and confidence scores for uploaded skin images.

The project uses dermoscopic images from two datasets, HAM10000 and DERM12345 (Harvard dataset), to develop and evaluate different deep learning architectures.

The system also incorporates a dermoscope-based image acquisition workflow, a web-based user interface, a FastAPI backend, and a separate PyTorch inference service.

**Note:** SKINDERMO is an academic and research prototype intended for preliminary image analysis. It is not a substitute for professional medical diagnosis.

## 2. Objectives

- To develop an AI-based system for skin lesion image classification.
- To implement and compare multiple deep learning architectures.
- To integrate dermoscope-based image acquisition.
- To provide a user-friendly web interface for image uploading and prediction.
- To display model predictions and confidence scores.
- To maintain user authentication and prediction history.

## 3. Deep Learning Models

The project incorporates four deep learning models:

| Model | Dataset |
|---|---|
| ResNet-50 | HAM10000 |
| DenseNet-121 | HAM10000 |
| Inception-V3 | HAM10000 |
| EfficientNet-B0 | DERM12345 (Harvard dataset) |

The three HAM10000 models classify images into seven diagnostic categories. EfficientNet-B0 is trained separately using DERM12345 and currently supports 37 output classes.

Each model generates its own prediction independently.

## 4. Datasets Used

### HAM10000

- Contains 10,015 dermoscopic images.
- Includes seven diagnostic categories.
- Used for training and evaluating ResNet-50, DenseNet-121 and Inception-V3.

### DERM12345 (Harvard dataset)

- Contains training and official test metadata.
- Includes 40 diagnostic labels in the supplied metadata.
- Used separately for EfficientNet-B0.
- The current EfficientNet-B0 checkpoint supports 37 output classes.

## 5. Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python
- FastAPI
- SQLite
- JWT Authentication

### AI and Deep Learning
- PyTorch
- timm
- Torchvision
- NumPy
- Pillow

### Development Tools
- Visual Studio Code
- Google Colab
- Kaggle Notebooks
- GitHub

## 6. System Architecture

SKINDERMO follows a modular architecture consisting of:

1. **Frontend:** Provides the interface for user authentication, image uploading and displaying predictions.
2. **Backend Service:** Handles authentication, API requests and prediction history.
3. **Inference Service:** Loads the trained deep learning models, preprocesses uploaded images and generates predictions.
4. **Database:** Stores user-related information and prediction history.
5. **Dermoscope:** Supports the acquisition of skin lesion images for analysis.

The backend and inference service operate as separate processes.

## 7. Project Structure

```text
SKINDERMO/
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── script.js
│   └── style.css
│
├── backend/
│   ├── main.py
│   ├── database.py
│   └── requirements.txt
│
├── inference_service/
│   ├── main.py
│   ├── model_loader.py
│   └── requirements.txt
│
├── models/
│   └── README.md
│
├── report/
│   └── SKINDERMO_Report.docx
│
├── README.md
└── .gitignore
```

*The directory structure above is a suggested organization. Adjust filenames and folders to match your actual repository.*

## 8. Installation and Execution

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SKINDERMO
```

### Step 2: Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 3: Start the Backend Service

```bash
uvicorn main:app --reload --port 8000
```

### Step 4: Start the Inference Service

Open another terminal:

```bash
cd inference_service
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### Step 5: Open the Frontend

Open the frontend `login.html` or `index.html` file using a local development server.

**Important:** Configure the API URLs, model checkpoint paths and database settings according to your local environment before running the application.

## 9. Features

- User registration and login.
- JWT-based authentication.
- Skin lesion image uploading.
- Image validation and lesion filtering.
- Multiple deep learning model predictions.
- Independent prediction results and confidence scores.
- Prediction history management.
- Web-based user interface.
- Dermoscope-based image acquisition workflow.

## 10. Model Evaluation

The HAM10000 models are evaluated using:

- Accuracy
- Precision
- Recall
- F1-score
- Confusion Matrix

EfficientNet-B0 is evaluated separately on DERM12345 because it uses a different dataset and classification-label set.

## 11. Future Enhancements

- Improve model performance through further training and optimization.
- Extend support to all 40 DERM12345 diagnostic labels.
- Explore ensemble-based prediction techniques.
- Integrate explainable AI techniques such as Grad-CAM.
- Improve image acquisition and preprocessing.
- Conduct further testing and validation using independent datasets.

## 12. Disclaimer

SKINDERMO is developed exclusively for academic and research purposes. Its predictions are experimental outputs and should not be interpreted as medical diagnoses. Users should consult qualified healthcare professionals for medical evaluation.

## 13. Contributors

**Project:** SKINDERMO – A Novel AI-Based Skin Disease Detection System

**Department:** Information Science and Engineering

**Institution:** Siddaganga Institute of Technology, Tumakuru

**Academic Year:** 2026–2027
