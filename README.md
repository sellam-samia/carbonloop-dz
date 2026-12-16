# CarbonLoop DZ

**Measure. Reduce. Transform.**

CarbonLoop DZ is a full-stack carbon management and industrial energy optimization platform for Algerian industrial companies. It was built by our team for the **HACKIN** organised by **CSE**, around one question: *how can technology help Algeria use its resources more sustainably and build a greener future?*

## The problem

In Algerian industry, gas is the first resource. Companies pay for it and burn it, which produces large quantities of CO₂ and releases very hot exhaust heat into the atmosphere, where it is used for nothing. These are two losses: one for the climate, one for the plant's budget.

## Our answer

- **Reduce CO₂** with a digital tool that measures emissions, detects waste and recommends actions.
- **Turn waste heat into a resource.** We estimate how much electricity waste heat recovery could produce inside the plant, which reduces gas and purchased power.

## Features

- Company registration and JWT authentication
- Industrial sector management
- Monthly energy and production data import (CSV)
- CO₂ emissions calculation
- Gas and electricity anomaly detection
- Cement industry emissions analysis
- Steel industry energy consumption prediction
- Waste heat recovery estimation
- Emission reduction simulations
- Budget-based optimization
- Analysis history and PDF reports
- French and Arabic interface support
- LLM-powered recommendations (Groq) with a template fallback

## How it works

1. The user uploads a monthly CSV file (`month, production_t, clinker_t, gas_m3, electricity_kwh, diesel_l`, at least 25 months, no empty, negative or duplicate values).
2. The Node.js backend validates it and calls the Python AI service.
3. The AI service computes CO₂ (quantity × emission factor), learns what normal consumption looks like with a regression model, and flags months that are more than 3 standard deviations above expected.
4. Rules produce recommended actions sorted by payback. A physics model estimates recoverable waste heat.
5. The simulator tests combinations of actions, and the optimizer finds the best combination for a given budget.
6. A language model writes the advice in plain language, using only the computed numbers. If it is unavailable, a template text is used instead.

## Technology stack

**Frontend:** React, Vite, React Router, Lucide React, context-based internationalization

**Backend:** Node.js, Express, MySQL, JWT authentication, Multer, PDFKit, bcrypt

**AI and analytics:** Python, FastAPI, Pandas, Scikit-learn, Joblib, Groq API, Uvicorn

## Project structure

```text
carbonloop-dz/
├── frontend/
│   ├── src/
│   └── package.json
├── backend/
│   ├── src/
│   └── package.json
├── analytics/
│   ├── main.py
│   ├── core.py
│   ├── advisor.py
│   ├── steel_model.py
│   ├── models/
│   ├── training/
│   └── requirements.txt
├── docs/
└── README.md
```

## Getting started

You need Node.js, Python 3 and MySQL.

```bash
# 1. AI service
cd analytics
pip install -r requirements.txt
uvicorn main:app --port 8000

# 2. Backend
cd backend
npm install
npm run dev

# 3. Frontend
cd frontend
npm install
npm run dev
```

### Environment variables

Create a `.env` file in `backend/` and in `analytics/`. **Never commit these files or any API key.**

| Variable | Where | Purpose |
| --- | --- | --- |
| `PYTHON_API_URL` | backend | URL of the AI service, for example `http://localhost:8000` |
| `PYTHON_TIMEOUT_MS` | backend | Timeout for AI calls, for example `120000` |
| `GROQ_API_KEY` | analytics | Enables LLM recommendations. Without it, the template fallback is used |

Add your database and JWT settings to the backend `.env` as well.



## Important notes

- The demo data is **simulated**.
- Emission factors, gas and electricity prices, and action costs are **assumptions** and must be confirmed with real plant data and official sources.
- The heat recovery estimate is based on the IFC study *Waste Heat Recovery for the Cement Sector* (2014).
- About two thirds of cement CO₂ comes from the limestone process itself. Efficiency measures cannot remove it, so it is part of our roadmap.

## Roadmap

- Real plant data and verified Algerian emission factors
- More industrial sectors
- Process CO₂ solutions such as capture and mineralisation

## Team

Aya Boudab, Hadil Chebbah, Iman Yaddaden team.

Built for the HACKIN organised by CSE.
