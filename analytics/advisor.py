import json, os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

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
