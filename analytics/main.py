import os
import pandas as pd
from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import core, advisor, heat, steel_model

app = FastAPI(title="CarbonLoop AI")
frontend_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:3000,http://localhost:5173"
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=False,
    allow_methods=["POST"],
    allow_headers=["*"],
)

COLS = ["month", "production_t", "clinker_t", "gas_m3", "electricity_kwh", "diesel_l"]

def read(file: UploadFile):
    try:
        df = pd.read_csv(file.file)[COLS].sort_values("month")
        df[COLS[1:]] = df[COLS[1:]].apply(pd.to_numeric)
    except Exception:
        raise HTTPException(400, f"CSV must contain numeric data with columns: {COLS}")
    if len(df) <= 24 or df.isna().any().any() or (df[COLS[1:]] < 0).any().any() or df.month.duplicated().any():
        raise HTTPException(400, "Need 25+ months, no empty, negative or duplicate values")
    return df.reset_index(drop=True)

@app.post("/analyze")
def analyze(file: UploadFile, language: str = "French"):
    df = read(file)
    alerts = core.detect(df)
    for a in alerts:
        recs = core.recommend(df, a["source"])
        a["recommendations"] = recs[:3]
        a["advice"] = advisor.advise(a, recs, language)
    return {"latest_month_co2": core.emissions(df.iloc[-1]), "alerts": alerts}

@app.post("/predict")
def predict(file: UploadFile):
    alerts = core.detect(read(file))
    return {"alerts": alerts, "model_file": core.MODEL_PATH.name}

@app.post("/steel/predict")
def predict_steel(file: UploadFile):
    try:
        data = pd.read_csv(file.file)
        predictions = steel_model.predict_usage(data)
    except (pd.errors.ParserError, UnicodeDecodeError) as exc:
        raise HTTPException(400, "Could not read the uploaded CSV") from exc
    except ValueError as exc:
        raise HTTPException(400, str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(500, str(exc)) from exc
    return {
        "target": "Usage_kWh",
        "unit": "kWh per 15-minute interval",
        "row_count": len(predictions),
        "predictions": predictions,
    }

@app.post("/simulate")
def simulate(file: UploadFile, actions: str):
    return core.evaluate(read(file), actions.split(","))

@app.post("/optimize")
def optimize(file: UploadFile, budget_da: float):
    return core.optimize(read(file), budget_da)

@app.post("/heat")
def heat_recovery(file: UploadFile, preheater_temp: float = 350, cooler_temp: float = 300,
                  moisture_pct: float = 5):
    clinker = read(file).tail(12)["clinker_t"].sum()
    return heat.estimate(clinker, core.PRICES["electricity_kwh"], core.FACTORS["electricity_kwh"],
                         preheater_in=preheater_temp, cooler_in=cooler_temp, moisture_pct=moisture_pct)

