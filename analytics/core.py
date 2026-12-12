import itertools
import numpy as np
import pickle
from pathlib import Path
from sklearn.linear_model import LinearRegression
import heat

MODEL_PATH = Path(__file__).with_name("anomaly_models.pkl")

# Indicative values: verify them and cite a source before the jury.
FACTORS = {"gas_m3": 1.95, "electricity_kwh": 0.55, "diesel_l": 2.68}  # kg CO2/unit
CLINKER_FACTOR = 0.52                                                  # t CO2/t clinker
# Assumed prices (DA/unit): replace with the plant's real tariffs.
PRICES = {"gas_m3": 12, "electricity_kwh": 5, "diesel_l": 30}

# Assumed savings (%) and investments (DA): replace with supplier figures.
ACTIONS = [
    {"id": "burner", "name": "Burner tuning and combustion control", "source": "gas_m3", "saving": 0.04, "invest": 4_000_000},
    {"id": "insulation", "name": "Kiln insulation repair", "source": "gas_m3", "saving": 0.03, "invest": 6_000_000},
    {"id": "whr", "name": "Waste heat recovery for power", "source": "electricity_kwh", "saving": None, "invest": None},
    {"id": "vsd", "name": "Variable speed drives on fans", "source": "electricity_kwh", "saving": 0.05, "invest": 25_000_000},
    {"id": "air", "name": "Compressed air leak repair", "source": "electricity_kwh", "saving": 0.01, "invest": 1_000_000},
]

def emissions(row):
    parts = {k: row[k] * f / 1000 for k, f in FACTORS.items()}
    parts["process"] = row["clinker_t"] * CLINKER_FACTOR
    parts["total"] = sum(parts.values())
    return {k: round(float(v), 1) for k, v in parts.items()}

def detect(df, baseline=24, k=3.0):
    """Learn 'normal energy for this production', then flag excess consumption."""
    if len(df) <= baseline:
        raise ValueError(f"Need more than {baseline} months of data")
    X = df[["production_t"]].to_numpy()
    alerts = []
    models = {}
    for src in ("gas_m3", "electricity_kwh"):
        y = df[src].to_numpy(dtype=float)
        model = LinearRegression().fit(X[:baseline], y[:baseline])
        models[src] = model
        sigma = np.std(y[:baseline] - model.predict(X[:baseline]), ddof=2)
        expected = model.predict(X)
        for i in range(baseline, len(df)):
            excess = y[i] - expected[i]
            if excess > k * sigma:
                alerts.append({"month": df["month"].iloc[i], "source": src,
                    "expected": round(float(expected[i])), "actual": round(float(y[i])),
                    "excess_pct": round(float(100 * excess / expected[i]), 1),
                    "excess_cost_da": round(float(excess * PRICES[src])),
                    "excess_co2_t": round(float(excess * FACTORS[src] / 1000), 1)})
    with MODEL_PATH.open("wb") as model_file:
        pickle.dump({
            "baseline_months": baseline,
            "trained_through_month": str(df["month"].iloc[baseline - 1]),
            "models": models,
        }, model_file)
    return alerts

def actions_for(df):
    """Fill the waste heat recovery values from the plant's own clinker production."""
    year = df.tail(12)
    h = heat.estimate(year["clinker_t"].sum(), PRICES["electricity_kwh"], FACTORS["electricity_kwh"])
    share = min(h["electricity_gwh_year"] * 1e6 / year["electricity_kwh"].sum(), 1.0)
    invest = round(sum(h["investment_da_range"]) / 2)
    return [{**a, "saving": float(share), "invest": invest} if a["id"] == "whr" else a for a in ACTIONS]

def evaluate(df, ids):
    """What-if: yearly effect of a set of actions, based on the last 12 months."""
    year = df.tail(12)[list(FACTORS) + ["clinker_t"]].sum()
    before = emissions(year)["total"]
    after, money, invest = dict(year), 0.0, 0
    for a in actions_for(df):
        if a["id"] in ids:
            saved = after[a["source"]] * a["saving"]     # savings compound
            after[a["source"]] -= saved
            money += saved * PRICES[a["source"]]
            invest += a["invest"]
    new = emissions(after)["total"]
    return {"actions": sorted(ids), "co2_before_t": before, "co2_after_t": new,
            "co2_avoided_t": round(before - new, 1), "savings_da_year": round(float(money)),
            "investment_da": invest,
            "payback_years": round(float(invest / money), 1) if money else None}

def recommend(df, source=None):
    out = [{**a, **evaluate(df, [a["id"]])} for a in actions_for(df) if source in (None, a["source"])]
    return sorted(out, key=lambda r: r["payback_years"])

def optimize(df, budget):
    """Best set of actions under a budget (tries every combination)."""
    actions = actions_for(df)
    ids = [a["id"] for a in actions]
    cost = {a["id"]: a["invest"] for a in actions}
    options = (c for n in range(len(ids) + 1) for c in itertools.combinations(ids, n)
               if sum(cost[i] for i in c) <= budget)
    return max((evaluate(df, list(c)) for c in options), key=lambda r: r["co2_avoided_t"])
