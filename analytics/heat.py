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
