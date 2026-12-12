import os
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import advisor


class AdvisorTests(unittest.TestCase):
    def setUp(self):
        self.alert = {
            "month": "2026-04",
            "source": "gas_m3",
            "excess_pct": 12.3,
            "excess_cost_da": 1000,
        }
        self.recommendations = [{"name": "Check the burner"}]

    def test_missing_key_uses_template(self):
        with patch.dict(os.environ, {"GROQ_API_KEY": ""}):
            result = advisor.advise(self.alert, self.recommendations)
        self.assertEqual(result["source"], "template")

    def test_groq_completion_returns_llm_advice(self):
        completion = SimpleNamespace(choices=[
            SimpleNamespace(message=SimpleNamespace(content="Check the burner first."))
        ])
        with patch.dict(os.environ, {"GROQ_API_KEY": "test-key", "LLM_MODEL": "test-model"}):
            with patch("groq.Groq") as groq_client:
                groq_client.return_value.chat.completions.create.return_value = completion
                result = advisor.advise(self.alert, self.recommendations, "French")

        self.assertEqual(result, {"source": "llm", "text": "Check the burner first."})
        groq_client.return_value.chat.completions.create.assert_called_once()


if __name__ == "__main__":
    unittest.main()
