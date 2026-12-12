# Steel model training

The inference API uses the pre-trained artifact at
`analytics/models/steel_usage_model.pkl`. The notebook and CSV in this folder
are for training and evaluation; they are not required to run the API.

The raw dataset is deliberately excluded from Git by the root `.gitignore`.
Before sharing or committing it, verify the dataset's source and redistribution
license. Record the source and license here when confirmed.

To reproduce training from the `analytics` directory:

```powershell
.\venv\Scripts\python.exe training\scripts\train_steel_model.py
```

The script uses the same feature columns, random 80/20 split, `RFE` feature
selection and 11-neighbor regressor as the notebook. It saves the fitted
pipeline to `models/steel_usage_model.pkl` and test/cross-validation metrics to
`training/reports/steel_usage_metrics.json`.

The notebook's saved test score differs from the score measured for the current
model artifact. Treat the generated report for the artifact you deploy as the
source of truth. The dataset contains `CO2(tCO2)` as a model input; verify how
that field is calculated and use a chronological holdout before relying on
future-period performance.
