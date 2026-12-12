import sys
import unittest
from pathlib import Path
from unittest.mock import patch

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import steel_model


class FakeModel:
    def predict(self, features):
        assert list(features.columns) == steel_model.FEATURE_COLUMNS
        return [3.5] * len(features)


class SteelModelTests(unittest.TestCase):
    def test_predict_usage_uses_model_features_and_preserves_optional_context(self):
        row = {column: 1 for column in steel_model.NUMERIC_COLUMNS}
        row.update({
            "WeekStatus": "Weekday",
            "Day_of_week": "Monday",
            "Load_Type": "Light_Load",
            "date": "01/01/2018 00:15",
            "Usage_kWh": 3.17,
        })
        with patch.object(steel_model, "load_model", return_value=FakeModel()):
            result = steel_model.predict_usage(pd.DataFrame([row]))

        self.assertEqual(result, [{
            "predicted_usage_kwh": 3.5,
            "date": "01/01/2018 00:15",
            "actual_usage_kwh": 3.17,
        }])

    def test_predict_usage_rejects_missing_model_features(self):
        with self.assertRaisesRegex(ValueError, "Missing model feature columns"):
            steel_model.predict_usage(pd.DataFrame([{"Usage_kWh": 1}]))


if __name__ == "__main__":
    unittest.main()
