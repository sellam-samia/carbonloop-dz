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
