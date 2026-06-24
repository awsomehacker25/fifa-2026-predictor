# FIFA World Cup 2026 Match Predictor

A from-scratch AI model that predicts FIFA World Cup match outcomes, trained on
real historical international football data.

## A note on the source data

The link you sent (`abecklas/fifa-world-cup` on Kaggle) only covers
**1930–2014** and isn't reachable from this sandbox (no Kaggle network
access here). I used the same underlying data plus a continuously-updated
superset instead:

- `data/WorldCupMatches.csv` / `WorldCups.csv` — the actual Kaggle dataset
  content (1930-2014), pulled from a public GitHub mirror.
- `data/results.csv` — **all international matches, 1872 to present**
  (`martj42/international_results` on GitHub), which also already contains
  every 2026 World Cup fixture — played and still-to-be-played. This is the
  file the model actually trains and predicts on, since it's far richer and
  current.

Also: the 2026 World Cup is **already underway** (it kicked off June 11 and
runs to July 19, 2026), so "predicting matches" mostly means the games left
to play, not the whole tournament from scratch.

## How the model works

1. **Elo ratings (`elo.py`)** — every team gets a rating starting at 1500.
   After each historical match the winner's rating goes up and the loser's
   goes down, by an amount that depends on:
   - how big the score margin was,
   - how big a deal the competition was (World Cup matches move ratings far
     more than a friendly),
   - home advantage (+100 points unless the match is at a neutral venue).
   This is the same scheme eloratings.net uses, computed match-by-match
   across 49,000+ games from 1872 to last week.

2. **Recent-form features** — each team's average goals scored/conceded over
   its last 10 matches at the time of the game.

3. **Classifier (`train.py`)** — a Gradient Boosted Trees model
   (scikit-learn) trained on Elo difference + home advantage + recent form to
   predict Win / Draw / Loss probabilities.

4. **Poisson goal models** — two more models predict *expected goals* for
   each side, so the output isn't just "England favored" but also a
   plausible scoreline like 2.9 – 0.6.

## How good is it?

The model is deliberately **frozen at the eve of the tournament** (June 11,
2026) so it can't cheat:

- **Train** = every international match before June 11, 2024 (the "rest").
- **Test** = the 2 years immediately before the World Cup, June 11 2024 →
  June 11 2026 — a pure out-of-sample holdout the model never trains on.
- Elo ratings and recent-form features are also frozen at June 11, 2026 —
  the model that predicts match 1 of the tournament has the exact same
  information as the model that predicts the final.

Results:

| Check | Accuracy |
|---|---|
| Always pick the home team | 48.0% |
| Simple Elo-difference rule | 58.5% |
| **Model, on the 2-year pre-WC holdout** | **60.6%** |
| **Model, on the actual 2026 World Cup games played so far** | **61.4%** |

That last row is the real test: a model that has never seen a single 2026
result, asked to call all 44 group-stage matches played so far, got 61.4%
right. For context, even well-resourced betting markets land around 50-55%
on match-winner accuracy, so this is a solid, honest result — not an
extraordinary one. Treat the probabilities as informed estimates, not
certainties; that's exactly why draws and upsets still show up with real
probability mass in the table.

## Files

- `elo.py` — Elo rating engine
- `train.py` — builds features, trains the classifier + Poisson goal models,
  evaluates them, saves `model_bundle.joblib`
- `predict.py` — loads the saved model and scores every remaining,
  already-scheduled 2026 World Cup fixture
- `model_bundle.joblib` — the trained model (classifier, goal models, Elo
  ratings table)
- `predictions_2026_all_matches.csv` — predictions for every named-team 2026
  World Cup match from kickoff (June 11) through the end of the group stage,
  including a `correct` column comparing to actual results where played
- `data/` — the underlying historical datasets

## Re-running it / extending it

```bash
pip install pandas numpy scikit-learn joblib
python train.py     # retrain on current data
python predict.py   # re-score upcoming fixtures
```

To predict knockout-round matches once the bracket is set (Round of 32
begins June 28), just append the new fixtures to `data/results.csv` with
`NaN` scores (same format as the World Cup rows already there) and rerun
`predict.py` — no retraining needed, the saved model already has Elo
ratings baked in. For best accuracy, periodically rerun `train.py` on
updated results so Elo ratings reflect each round's outcomes.

## Frontend

A lightweight browser dashboard is included for the exported predictions in
`predictions_2026_all_matches.csv`.

```bash
python serve_frontend.py
```

Then open `http://localhost:8000` to browse the matches in a cleaner UI.

## Honest limitations

- It has no notion of injuries, suspensions, tactics, or which players are
  actually selected for the 2026 squads — it only knows team-level history.
- Home advantage at a neutral-venue, three-host tournament is fuzzier than
  the model's simple neutral/non-neutral flag — e.g. Mexico, the US, and
  Canada get a real crowd/altitude/travel edge in their own pools that this
  doesn't fully capture.
- Knockout-stage matchups can't be predicted yet because the bracket isn't
  finalized until the group stage ends.
