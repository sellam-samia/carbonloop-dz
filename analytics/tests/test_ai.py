"""Quick test of every AI part, without starting the server:  python test_ai.py"""
import os
from unittest.mock import patch
import core, heat, advisor
from data import make

df = make()
alerts = core.detect(df)
found = {(a["month"], a["source"]) for a in alerts}
assert found == {("2026-04", "gas_m3"), ("2026-07", "electricity_kwh"), ("2026-10", "gas_m3")}, found
print("1. Detection OK :", sorted(found))

recs = core.recommend(df, "gas_m3")
assert recs and all(r["source"] == "gas_m3" for r in recs)
with patch.dict(os.environ, {"GROQ_API_KEY": ""}):
    advice = advisor.advise(alerts[0], recs)
assert advice["source"] == "template"
print("2. Conseiller OK :", advice["source"])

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
