# FIFA World Cup 2026 Match Predictor

A compact machine-learning project that predicts FIFA World Cup match outcomes from historical international results and exports the forecasts to a CSV and browser dashboard.

## Overview

This repository trains a frozen pre-tournament model, scores the scheduled 2026 World Cup fixtures, and serves the results in a simple frontend. The model is built from team-level historical performance rather than player-level scouting or betting data, so the output is best read as informed probability estimates rather than certainties.

## What’s included

- Historical feature engineering and Elo ratings in [elo.py](elo.py)
- Model training and evaluation in [train.py](train.py)
- Tournament predictions export in [predict.py](predict.py)
- A saved model bundle in [model_bundle.joblib](model_bundle.joblib)
- The generated predictions file in [predictions_2026_all_matches.csv](predictions_2026_all_matches.csv)
- A lightweight browser dashboard in [index.html](index.html), [app.js](app.js), and [styles.css](styles.css)
- Source data under [data/](data)

## Data sources

The main training and prediction source is [data/results.csv](data/results.csv), which contains a long history of international matches and the 2026 World Cup fixtures. The repository also includes [data/WorldCupMatches.csv](data/WorldCupMatches.csv) and [data/WorldCups.csv](data/WorldCups.csv) for the World Cup-specific historical subset.

## How it works

1. [elo.py](elo.py) builds Elo ratings for every team from match history. Ratings start at 1500 and move after each match based on the score margin, match importance, and whether the game was played on neutral ground.
2. [train.py](train.py) creates match features such as Elo difference, neutral-ground flag, and recent form. It then trains:
   - a Gradient Boosting classifier for win/draw/loss probabilities
   - two Poisson regression models for expected goals
3. [predict.py](predict.py) loads the saved bundle and scores every 2026 World Cup fixture, then writes the results to [predictions_2026_all_matches.csv](predictions_2026_all_matches.csv).
4. The frontend reads that CSV directly in the browser and provides search, filtering, probability bars, and side-by-side predicted vs actual results where available.

## Setup

This project does not include a `requirements.txt`, so install the Python dependencies manually:

```bash
pip install pandas numpy scikit-learn joblib
```

If you want to run the dashboard, you only need a local HTTP server. No additional frontend build step is required.

## Rebuild the model

Run the training script to regenerate [model_bundle.joblib](model_bundle.joblib):

```bash
python train.py
```

The script prints the train/test split, holdout metrics, and the top pre-tournament Elo ratings before saving the model bundle.

## Generate predictions

After training, score the tournament fixtures and rewrite the predictions CSV:

```bash
python predict.py
```

This produces [predictions_2026_all_matches.csv](predictions_2026_all_matches.csv), including:

- predicted win/draw/loss probabilities
- expected goals for each side
- actual score and correctness flags for matches that have already been played

## View the dashboard

Start the local server and open the browser dashboard:

```bash
python serve_frontend.py
```

Then browse to `http://localhost:8000`. The page loads [predictions_2026_all_matches.csv](predictions_2026_all_matches.csv) directly, so the dashboard must be served over HTTP rather than opened as a plain file.

## Project structure

```text
.
├── elo.py
├── train.py
├── predict.py
├── serve_frontend.py
├── index.html
├── app.js
├── styles.css
├── model_bundle.joblib
├── predictions_2026_all_matches.csv
└── data/
    ├── results.csv
    ├── WorldCupMatches.csv
    └── WorldCups.csv
```

## Limitations

- The model only uses team-level historical data. It does not know about injuries, suspensions, lineups, or tactics.
- Neutral-site home advantage is approximate, especially in a tournament hosted across multiple countries.
- Knockout predictions depend on the fixtures that are actually scheduled in `data/results.csv`.

## Notes

- [serve_frontend.py](serve_frontend.py) serves the repository root on `http://localhost:8000` and opens the browser automatically.
- If you update the source match data, rerun [train.py](train.py) before [predict.py](predict.py) so the saved Elo ratings and feature snapshots stay aligned.
