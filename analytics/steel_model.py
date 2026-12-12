"""Inference helpers for the trained steel-industry Usage_kWh model."""
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

MODEL_PATH = Path(__file__).parent / "models" / "steel_usage_model.pkl"
FEATURE_COLUMNS = [
    "Lagging_Current_Reactive.Power_kVarh",
    "Leading_Current_Reactive_Power_kVarh",
    "CO2(tCO2)",
    "Lagging_Current_Power_Factor",
    "Leading_Current_Power_Factor",
    "NSM",
    "WeekStatus",
    "Day_of_week",
    "Load_Type",
]
NUMERIC_COLUMNS = FEATURE_COLUMNS[:6]

_model = None


def load_model():
    global _model
    if _model is None:
        if not MODEL_PATH.is_file():
            raise FileNotFoundError(f"Steel model not found: {MODEL_PATH}")
        _model = joblib.load(MODEL_PATH)
    return _model


def predict_usage(data):
    missing = [column for column in FEATURE_COLUMNS if column not in data.columns]
    if missing:
        raise ValueError(f"Missing model feature columns: {', '.join(missing)}")
    if data.empty:
        raise ValueError("CSV must contain at least one data row")

    features = data[FEATURE_COLUMNS].copy()
    for column in NUMERIC_COLUMNS:
        features[column] = pd.to_numeric(features[column], errors="coerce")
    if features.isna().any().any():
        raise ValueError("Model feature columns cannot contain empty or non-numeric values")
    if not np.isfinite(features[NUMERIC_COLUMNS].to_numpy(dtype=float)).all():
        raise ValueError("Numeric model features must be finite values")

    predictions = load_model().predict(features)
    results = []
    for index, value in enumerate(predictions):
        row = {"predicted_usage_kwh": round(float(value), 3)}
        if "date" in data.columns:
            row["date"] = str(data["date"].iloc[index])
        if "Usage_kWh" in data.columns:
            actual = pd.to_numeric(data["Usage_kWh"].iloc[index], errors="coerce")
            if pd.isna(actual) or not np.isfinite(float(actual)):
                raise ValueError(f"Usage_kWh must be numeric when provided (row {index + 1})")
            row["actual_usage_kwh"] = round(float(actual), 3)
        results.append(row)
    return results
