"""Reproduce the trained steel-industry Usage_kWh regression pipeline."""
import argparse
import json
import platform
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.feature_selection import RFE
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import cross_validate, train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder

ANALYTICS_DIR = Path(__file__).resolve().parents[2]
DEFAULT_DATA = ANALYTICS_DIR / "training" / "data" / "raw" / "Steel_industry_data.csv"
DEFAULT_MODEL = ANALYTICS_DIR / "models" / "steel_usage_model.pkl"
DEFAULT_REPORT = ANALYTICS_DIR / "training" / "reports" / "steel_usage_metrics.json"

TARGET = "Usage_kWh"
NUMERIC_FEATURES = [
    "Lagging_Current_Reactive.Power_kVarh",
    "Leading_Current_Reactive_Power_kVarh",
    "CO2(tCO2)",
    "Lagging_Current_Power_Factor",
    "Leading_Current_Power_Factor",
    "NSM",
]
CATEGORICAL_FEATURES = ["WeekStatus", "Day_of_week", "Load_Type"]
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def build_pipeline():
    preprocessor = ColumnTransformer(
        transformers=[
            ("numeric", MinMaxScaler(), NUMERIC_FEATURES),
            ("category", OneHotEncoder(drop="first"), CATEGORICAL_FEATURES),
        ]
    )
    return Pipeline(
        steps=[
            ("preprocess", preprocessor),
            ("feature_selection", RFE(
                estimator=LinearRegression(),
                n_features_to_select=5,
                step=1,
            )),
            ("KNR", KNeighborsRegressor(n_neighbors=11)),
        ]
    )


def train(data_path, model_path, report_path):
    data = pd.read_csv(data_path)
    required = [TARGET, *FEATURES]
    missing = [column for column in required if column not in data.columns]
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing)}")
    if data[required].isna().any().any():
        raise ValueError("Training columns cannot contain missing values")

    X = data[FEATURES]
    y = pd.to_numeric(data[TARGET], errors="coerce")
    if y.isna().any():
        raise ValueError(f"{TARGET} must contain only numeric values")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    pipeline = build_pipeline()
    cv_scores = cross_validate(
        build_pipeline(),
        X_train,
        y_train,
        scoring={"r2": "r2", "mse": "neg_mean_squared_error"},
        cv=5,
    )
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)

    model_path = Path(model_path)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    report_path = Path(report_path)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, model_path)
    try:
        model_reference = model_path.resolve().relative_to(ANALYTICS_DIR).as_posix()
    except ValueError:
        model_reference = model_path.name

    report = {
        "created_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset": str(Path(data_path).name),
        "rows": int(len(data)),
        "target": TARGET,
        "features": FEATURES,
        "split": {"test_size": 0.2, "random_state": 42, "strategy": "random"},
        "test_metrics": {
            "r2": float(r2_score(y_test, predictions)),
            "mae_kwh_per_15min": float(mean_absolute_error(y_test, predictions)),
            "rmse_kwh_per_15min": float(mean_squared_error(y_test, predictions) ** 0.5),
        },
        "cross_validation_train": {
            "folds": 5,
            "r2_mean": float(cv_scores["test_r2"].mean()),
            "mse_mean": float(-cv_scores["test_mse"].mean()),
        },
        "runtime": {
            "python": platform.python_version(),
            "scikit_learn": sklearn.__version__,
        },
        "model_file": model_reference,
        "validation_note": (
            "Check whether CO2(tCO2) is derived from Usage_kWh and evaluate a "
            "chronological holdout before relying on future-period performance."
        ),
    }
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=DEFAULT_DATA)
    parser.add_argument("--model-output", type=Path, default=DEFAULT_MODEL)
    parser.add_argument("--report-output", type=Path, default=DEFAULT_REPORT)
    args = parser.parse_args()
    report = train(args.data, args.model_output, args.report_output)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
