import librosa
import numpy as np

def extract_features(file_path):

    y, sr = librosa.load(
        file_path,
        sr=None
    )

    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40)
    mfcc_mean = np.mean(mfcc, axis=1)
    mfcc_std = np.std(mfcc, axis=1)
    return np.hstack([
    mfcc_mean,
    mfcc_std 
    ])
    return mfcc_mean

features = []
labels = []

from pathlib import Path
for file in Path(
    "data/Healthy"
).rglob("*.wav"):

    feat = extract_features(file)

    features.append(feat)

    labels.append(0)

for file in Path(
    "data/Unhealthy"
).rglob("*.wav"):

    feat = extract_features(file)

    features.append(feat)

    labels.append(1)

X = np.array(features)

y = np.array(labels)

print(X.shape)

print(y.shape)

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

print(X.shape)
print(y.shape)

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

model = RandomForestClassifier(
    n_estimators=200,
    random_state=42
)

model.fit(
    X_train,
    y_train
)

predictions = model.predict(
    X_test
)

accuracy = accuracy_score(
    y_test,
    predictions
)

print(
    "Accuracy:",
    accuracy
)

import joblib

joblib.dump(
    model,
    "models/vaani2_model.pkl"
)

print("Model Saved!")