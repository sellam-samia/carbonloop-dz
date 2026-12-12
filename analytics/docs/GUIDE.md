# CARBONLOOP DZ : guide de la partie IA

## 1. Explication

Données CSV -> Calcul CO2 -> Détection (Machine Learning) -> Recommandations -> Conseiller (LLM)

| Partie | Ce qu'elle fait | Type | Code |
|---|---|---|---|
| Détection | apprend la consommation normale selon la production (24 premiers mois), signale un écart supérieur à 3 fois la variation habituelle | Machine Learning supervisé (régression linéaire) | core.py : detect |
| Conseiller | explique l'alerte en phrases | IA générative (LLM) ; texte préparé sans clé API | advisor.py |
| CO2 | quantité consommée x facteur d'émission, plus le procédé du clinker | formules | core.py : emissions |
| Recommandations | actions liées à la source du problème, triées par retour sur investissement | règles | core.py : recommend |
| Simulateur | CO2 et argent avant / après (12 derniers mois) | calculs | core.py : evaluate |
| Optimisation | meilleure combinaison d'actions sous un budget | recherche exhaustive | core.py : optimize |
| Chaleur | électricité possible avec les gaz chauds | calcul physique | heat.py |

## 2. Comment tester

Il faut Python installé (version récente). Décompresse le zip, puis ouvre un terminal dans le dossier ai-service.

**Étape 1 : installer**

```
pip install -r requirements.txt
```

**Étape 2 : test automatique**

```
python test_ai.py
```

La dernière ligne doit être : TOUS LES TESTS SONT PASSES

**Étape 3 : tester dans le navigateur**

```
python data.py
uvicorn main:app --port 8000
```

Ouvre http://localhost:8000/docs. Pour chaque route : "Try it out", choisis cement_demo.csv, puis "Execute".

| Route | Valeur à saisir | Résultat attendu |
|---|---|---|
| /analyze | language = French | 3 alertes : 2026-04, 2026-07, 2026-10 |
| /simulate | actions = burner,vsd | environ 8 100 t de CO2 évitées |
| /optimize | budget_da = 10000000 | burner et insulation |
| /heat | valeurs par défaut | environ 21,6 GWh par an |

Si "uvicorn" n'est pas reconnu : python -m uvicorn main:app --port 8000

**Étape 4 (facultative) : le conseiller Groq**

Il faut une clé API Groq. Le palier gratuit est soumis aux limites d'utilisation de Groq.
Tu peux la mettre dans `analytics/.env` (`GROQ_API_KEY=ta_cle`) ou la définir dans le terminal avant de démarrer Uvicorn :

- Windows PowerShell : `$env:GROQ_API_KEY="ta_cle"`
- Linux ou Mac : `export GROQ_API_KEY="ta_cle"`

Dans `/analyze`, `advice.source` doit indiquer `llm`. Sans clé, le conseiller utilise le texte modèle local. Ne partage jamais la clé et ne la mets pas dans GitHub.

## 3. Limites à dire au jury

Les données sont simulées. Les facteurs d'émission, les prix, les gains et les investissements sont des hypothèses à vérifier.

## 4. Le code complet

### `data.py`

```python
"""Simulated monthly data for ONE cement plant (not real data)."""
import numpy as np, pandas as pd

def make(seed=7):
    rng = np.random.default_rng(seed)
    months = pd.period_range("2024-01", periods=36, freq="M").astype(str)
    prod = rng.uniform(65_000, 95_000, 36)                       # t cement
    gas = 900_000 + 62 * prod + rng.normal(0, 70_000, 36)        # m3
    elec = 1_200_000 + 90 * prod + rng.normal(0, 100_000, 36)    # kWh
    gas[27] *= 1.12; gas[33] *= 1.10; elec[30] *= 1.11           # hidden problems
    return pd.DataFrame({"month": months, "production_t": prod.round(),
        "clinker_t": (prod * 0.78).round(), "gas_m3": gas.round(),
        "electricity_kwh": elec.round(),
        "diesel_l": rng.normal(60_000, 3_000, 36).round()})

if __name__ == "__main__":
    make().to_csv("cement_demo.csv", index=False)
```

### `core.py`

```python
import itertools
import numpy as np
from sklearn.linear_model import LinearRegression
import heat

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
    for src in ("gas_m3", "electricity_kwh"):
        y = df[src].to_numpy(dtype=float)
        model = LinearRegression().fit(X[:baseline], y[:baseline])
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
```

### `heat.py`

```python
"""Waste heat recovery (WHR) estimate: a physics calculation, not machine learning.
Orders of magnitude from IFC, "Waste Heat Recovery for the Cement Sector" (2014):
25-45 kWh/t clinker, 7,500 h/year, 2,000-3,000 USD/kW in Europe/MENA."""

DA_PER_USD = 130      # assumption: check the current rate
HOURS = 7500

def estimate(clinker_t_year, price_da_kwh=5, co2_kg_kwh=0.55,
             preheater_in=350, preheater_out=200, cooler_in=300, cooler_out=100,
             moisture_pct=5):
    # heat (kJ/t clinker) = gas volume (Nm3/t) x heat capacity (kJ/Nm3.K) x temperature drop
    q_pre = 1360 * 1.4 * max(preheater_in - preheater_out, 0)
    q_cool = 1200 * 1.3 * max(cooler_in - cooler_out, 0)
    # wet raw material needs the hot gas for drying (linear reduction is an assumption)
    available = min(1.0, max(0.0, 1 - (moisture_pct - 5) / 10))
    efficiency = 0.18                                    # heat -> electricity (assumption)
    kwh_per_t = (q_pre * available + q_cool) / 3600 * efficiency
    kwh = kwh_per_t * clinker_t_year
    mw = kwh / HOURS / 1000
    savings = kwh * price_da_kwh
    low, high = (mw * 1000 * usd * DA_PER_USD for usd in (2000, 3000))
    return {"kwh_per_t_clinker": round(kwh_per_t, 1), "electricity_gwh_year": round(kwh / 1e6, 1),
            "power_mw": round(mw, 2), "co2_avoided_t_year": round(kwh * co2_kg_kwh / 1000),
            "savings_da_year": round(savings),
            "investment_da_range": [round(low), round(high)],
            "payback_years_range": [round(low / savings, 1), round(high / savings, 1)] if savings else None}
```

### `advisor.py`

```python
import json, os

SYSTEM = ("You are an energy advisor for a cement plant. Answer in the requested language, "
          "in under 150 words: the problem, likely causes to CHECK (not certain), and the first action. "
          "Use only the numbers in the data. Never invent numbers.")

def fallback(alert, recs):
    return (f"{alert['month']}: {alert['source']} was {alert['excess_pct']}% above the expected level "
            f"(about {alert['excess_cost_da']:,} DA extra). First action to study: {recs[0]['name']}.")

def advise(alert, recs, language="French"):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return {"source": "template", "text": fallback(alert, recs)}
    try:
        from groq import Groq
        response = Groq(api_key=api_key, timeout=20).chat.completions.create(
            model=os.getenv("LLM_MODEL", "llama-3.3-70b-versatile"),
            max_tokens=500,
            messages=[
                {"role": "system", "content": SYSTEM},
                {"role": "user", "content": json.dumps(
                    {"language": language, "alert": alert, "recommendations": recs[:3]})},
            ],
        )
        text = response.choices[0].message.content
        if not text:
            raise ValueError("Groq returned an empty response")
        return {"source": "llm", "text": text}
    except Exception as e:          # the demo must keep working without internet
        return {"source": "template", "text": fallback(alert, recs), "error": type(e).__name__}
```

### `main.py`

```python
import pandas as pd
from fastapi import FastAPI, HTTPException, UploadFile
import core, advisor, heat

app = FastAPI(title="CarbonLoop AI")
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
```

### `test_ai.py`

```python
"""Quick test of every AI part, without starting the server:  python test_ai.py"""
import os
import core, heat, advisor
from data import make

df = make()
alerts = core.detect(df)
found = {(a["month"], a["source"]) for a in alerts}
assert found == {("2026-04", "gas_m3"), ("2026-07", "electricity_kwh"), ("2026-10", "gas_m3")}, found
print("1. Detection OK :", sorted(found))

recs = core.recommend(df, "gas_m3")
assert recs and all(r["source"] == "gas_m3" for r in recs)
print("2. Conseiller OK :", advisor.advise(alerts[0], recs)["source"])

total = core.emissions(df.iloc[-1])["total"]
assert total > 0
print("3. CO2 OK :", total, "t")
print("4. Recommandations OK :", [r["id"] for r in recs])

sim = core.evaluate(df, ["burner"])
assert sim["co2_after_t"] < sim["co2_before_t"]
print("5. Simulateur OK :", sim["co2_avoided_t"], "t evitees")

best = core.optimize(df, 10_000_000)
assert best["investment_da"] <= 10_000_000
print("6. Optimisation OK :", best["actions"])

h = heat.estimate(df.tail(12)["clinker_t"].sum())
assert h["electricity_gwh_year"] > 0
print("7. Chaleur OK :", h["electricity_gwh_year"], "GWh/an")
print("TOUS LES TESTS SONT PASSES")
```

### `requirements.txt`

```text
fastapi
uvicorn
pandas
scikit-learn
python-multipart
groq
```

