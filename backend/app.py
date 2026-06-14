from flask import Flask, request, jsonify
from flask_cors import CORS
import librosa
import numpy as np
import joblib
import tempfile
import os
app = Flask(__name__)
CORS(app)
model = joblib.load(
    "vaani2_model.pkl"
)
def extract_features(file_path):
    y, sr = librosa.load(
        file_path,
        sr=None
    )
    mfcc = librosa.feature.mfcc(
        y=y,
        sr=sr,
        n_mfcc=40
    )
    mfcc_mean = np.mean(
        mfcc,
        axis=1
    )
    mfcc_std = np.std(
        mfcc,
        axis=1
    )
    return np.hstack([
        mfcc_mean,
        mfcc_std
    ])
def extract_biomarkers(file_path):
    y, sr = librosa.load(
        file_path,
        sr=None
    )
    duration = librosa.get_duration(
        y=y,
        sr=sr
    )
    f0, voiced_flag, voiced_probs = librosa.pyin(
        y,
        fmin=50,
        fmax=500
    )
    f0 = f0[~np.isnan(f0)]
    if len(f0) > 1:
        jitter = np.mean(
            np.abs(np.diff(f0))
        ) / np.mean(f0)
    else:
        jitter = 0
    rms_frames = librosa.feature.rms(
        y=y
    )[0]
    if len(rms_frames) > 1:
        shimmer = np.mean(
            np.abs(np.diff(rms_frames))
        ) / np.mean(rms_frames)
    else:
        shimmer = 0
    harmonic = librosa.effects.harmonic(
        y
    )
    noise = y - harmonic
    harmonic_energy = np.mean(
        harmonic ** 2
    )
    noise_energy = np.mean(
        noise ** 2
    )
    hnr = 10 * np.log10(
        harmonic_energy /
        (noise_energy + 1e-10)
    )
    spectral_centroid = np.mean(
        librosa.feature.spectral_centroid(
            y=y,
            sr=sr
        )
    )
    spectral_bandwidth = np.mean(
        librosa.feature.spectral_bandwidth(
            y=y,
            sr=sr
        )
    )
    return {
        "jitter": round(
            float(jitter),
            4
        ),
        "shimmer": round(
            float(shimmer),
            4
        ),
        "hnr": round(
            float(hnr),
            2
        ),
        "centroid": round(
            float(spectral_centroid),
            1
        ),
        "bandwidth": round(
            float(spectral_bandwidth),
            1
        ),
        "duration": round(
            float(duration),
            2
        ),
        "sample_rate": int(sr)
    }
@app.route("/")
def home():
    return {
        "status": "running"
    }
@app.route("/predict", methods=["POST"])
def predict():
    if "audio" not in request.files:
        return jsonify({
            "error": "No audio uploaded"
        }), 400
    file = request.files["audio"]
    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=".wav"
    ) as temp:
        file.save(
            temp.name
        )
        temp_path = temp.name
    try:
        features = extract_features(
            temp_path
        )
        biomarkers = extract_biomarkers(
            temp_path
        )
        prediction = model.predict(
            [features]
        )[0]
        confidence = float(
            np.max(
                model.predict_proba(
                    [features]
                )[0]
            ) * 100
        )
        if prediction == 0:
            assessment = (
                "Low Risk Pattern"
            )
            risk = int(
                100 - confidence
            )
        else:
            assessment = (
                "Further Screening Recommended"
            )
            risk = int(
                confidence
            )
        response = {
            "risk": risk,
            "confidence": round(
                confidence,
                1
            ),
            "assessment": assessment,
            "biomarkers": biomarkers
        }
        print(response)
        return jsonify(
            response
        )
    finally:
        if os.path.exists(
            temp_path
        ):
            os.remove(
                temp_path
            )
if __name__ == "__main__":
    app.run(
        port=5000,
        debug=True
    )