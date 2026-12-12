# CarbonLoop AI service

    pip install -r requirements.txt
    python data.py                      # creates cement_demo.csv (simulated)
    uvicorn main:app --port 8000        # test page: http://localhost:8000/docs

Optional: set `GROQ_API_KEY` in `analytics/.env` or the process environment for the AI advisor.
Without it, a template text is returned.
The default model is `llama-3.3-70b-versatile`; override it with `LLM_MODEL` if needed.
Groq's free tier is subject to its current usage limits.

| Route | Parameters | Result |
|---|---|---|
| POST /analyze | file (CSV), language | CO2, alerts, recommendations, advice |
| POST /predict | file (CSV) | anomaly predictions and saved `anomaly_models.pkl` filename |
| POST /steel/predict | file (steel CSV) | predicted `Usage_kWh` for each row |
| POST /simulate | file, actions=burner,vsd | before / after, savings, payback |
| POST /heat | file, preheater_temp, cooler_temp, moisture_pct | recoverable heat as electricity, CO2, payback |
| POST /optimize | file, budget_da | best actions under the budget |

Action ids: burner, insulation, whr, vsd, air.

Before the demo: factors, prices, savings and investments in core.py are
assumptions. Check them and say that the data is simulated.

Each call to `core.detect()` saves its fitted gas and electricity regression
models to `analytics/anomaly_models.pkl`. The next analysis replaces this file,
so it always contains the models from the most recent dataset.

The steel energy model is a separate, pre-trained pipeline stored at
`analytics/models/steel_usage_model.pkl`. It predicts `Usage_kWh` from the nine
feature columns used during training; the steel CSV's `Usage_kWh` and `date`
columns are optional and are not input features. Keep the pinned scikit-learn
version in `requirements.txt` aligned with the version used to save this model.
Test it through `POST /steel/predict` in `/docs` using
`Steel_industry_data.csv`. Do not send this steel CSV to the cement `/analyze`
endpoint.

Steel training assets live under `analytics/training/`: the notebook is kept
for reference, the reproducible trainer is in `scripts/`, and the local raw CSV
is ignored by Git. See `training/README.md` before retraining or sharing the
dataset. Running the trainer replaces the active steel model and refreshes its
metrics report.

The browser can call `POST http://localhost:8000/steel/predict` directly with a
multipart form containing a `file` field. Local CORS origins default to ports
3000 and 5173. Set `FRONTEND_ORIGINS` to a comma-separated list of exact
frontend origins when deploying; do not use `*` in production.

To run the AI advisor in Windows PowerShell, set the key before starting Uvicorn:

    $env:GROQ_API_KEY = "your-Groq-key"
    python -m uvicorn main:app --reload --port 8000

Then call `POST /analyze`; check `alerts[*].advice.source` for `llm`. Keep the key
private and do not commit it.

From Node (18+):

    const form = new FormData();
    form.append("file", new Blob([csvBuffer]), "data.csv");
    const res = await fetch("http://localhost:8000/analyze", { method: "POST", body: form });
