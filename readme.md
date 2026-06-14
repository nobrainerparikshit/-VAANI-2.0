# VAANI 2.0

## AI-Powered Parkinson's Vocal Biomarker Screening Platform

VAANI 2.0 is an AI-powered platform designed to identify early vocal biomarkers associated with Parkinson's Disease through voice analysis. By analyzing subtle changes in speech patterns, the system provides an accessible screening tool that can help identify potential warning signs before more severe symptoms develop.

## The Problem

Over 10 million people worldwide live with Parkinson's Disease. Research has shown that changes in speech can appear years before many visible motor symptoms. Unfortunately, many patients are diagnosed only after significant neurological damage has already occurred.

VAANI was created to explore whether artificial intelligence and voice analysis could help make early screening more accessible, affordable, and scalable.

## Features

* Parkinson's Risk Assessment
* Acoustic Biomarker Analysis
* Jitter Analysis
* Shimmer Analysis
* Harmonics-to-Noise Ratio (HNR)
* MFCC Feature Extraction
* AI-Generated Screening Reports
* PDF Report Export
* Modern Diagnostic Dashboard
* Real-Time Voice Processing

## Project Architecture

```text
Voice Recording
       ↓
Feature Extraction
(MFCC, Jitter, Shimmer, HNR)
       ↓
Random Forest Classifier
       ↓
Risk Assessment
       ↓
Interactive Dashboard
       ↓
PDF Report Generation
```

## Technology Stack

### Frontend

* React
* TypeScript
* Tailwind CSS
* Vite

### Backend

* Python
* Flask
* Flask-CORS

### Machine Learning

* Scikit-learn
* Random Forest Classifier
* Librosa
* NumPy
* Joblib

## Repository Structure

```text
VAANI-2.0

frontend/
backend/
training/

README.md
LICENSE
.gitignore
```

## Running the Project

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

## Training the Model

The training scripts are located inside the `training` folder.

The deployed application uses the pre-trained model included in the backend folder. Retraining is optional and provided for transparency and reproducibility.

## Disclaimer

VAANI 2.0 is a research and educational project and is not intended to provide medical diagnoses. Results should not be used for clinical decision-making without consultation with qualified healthcare professionals.

## Future Vision

VAANI began as VAANI 1.0, an ESP32-based Parkinson's screening device. The goal of VAANI 2.0 was to make the technology more accessible through a web platform. Future versions aim to improve accuracy, expand datasets, support multiple languages, and contribute toward earlier detection and better outcomes for people affected by Parkinson's Disease.
