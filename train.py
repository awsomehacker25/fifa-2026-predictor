import pandas as pd
import numpy as np
from elo import build_elo_history, BASE_ELO
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import PoissonRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import accuracy_score, log_loss, brier_score_loss
import joblib

pd.set_option("display.width", 160)

# ---------------------------------------------------------------------------
# 1. Load data
# ---------------------------------------------------------------------------
df = pd.read_csv("data/results.csv")
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

# normalize a few team-name variants so history lines up with current squads
rename_map = {
    "United States": "United States", "USA": "United States",
    "South Korea": "South Korea", "Korea Republic": "South Korea",
    "Ivory Coast": "Ivory Coast", "Côte d'Ivoire": "Ivory Coast",
    "Czech Republic": "Czech Republic", "Czechia": "Czech Republic",
    "Cape Verde": "Cape Verde", "Cabo Verde": "Cape Verde",
    "DR Congo": "DR Congo", "Congo DR": "DR Congo",
}
df["home_team"] = df["home_team"].replace(rename_map)
df["away_team"] = df["away_team"].replace(rename_map)

# ---------------------------------------------------------------------------
# 2. Build chronological Elo ratings + per-match pre-match Elo features
# ---------------------------------------------------------------------------
final_ratings, elo_home_pre, elo_away_pre = build_elo_history(df)
df["elo_home"] = elo_home_pre
df["elo_away"] = elo_away_pre
df["elo_diff"] = df["elo_home"] - df["elo_away"] + np.where(df["neutral"], 0, 100)

# ---------------------------------------------------------------------------
# 3. Build training set: only played matches, with a result label
# ---------------------------------------------------------------------------
played = df.dropna(subset=["home_score", "away_score"]).copy()
played["home_score"] = played["home_score"].astype(int)
played["away_score"] = played["away_score"].astype(int)

def outcome(r):
    if r.home_score > r.away_score:
        return 2  # home win
    if r.home_score == r.away_score:
        return 1  # draw
    return 0  # away win

played["y"] = played.apply(outcome, axis=1)

# recent-form features: rolling goals scored/conceded over each team's last 10 games
played = played.reset_index(drop=True)

def rolling_form(df_played):
    history = {}  # team -> list of (goals_for, goals_against)
    gf_home, ga_home, gf_away, ga_away = [], [], [], []
    for r in df_played.itertuples():
        h, a = r.home_team, r.away_team
        hh = history.get(h, [])
        aa = history.get(a, [])
        gf_home.append(np.mean([x[0] for x in hh[-10:]]) if hh else np.nan)
        ga_home.append(np.mean([x[1] for x in hh[-10:]]) if hh else np.nan)
        gf_away.append(np.mean([x[0] for x in aa[-10:]]) if aa else np.nan)
        ga_away.append(np.mean([x[1] for x in aa[-10:]]) if aa else np.nan)
        history.setdefault(h, []).append((r.home_score, r.away_score))
        history.setdefault(a, []).append((r.away_score, r.home_score))
    return gf_home, ga_home, gf_away, ga_away

gf_h, ga_h, gf_a, ga_a = rolling_form(played)
played["form_gf_home"] = gf_h
played["form_ga_home"] = ga_h
played["form_gf_away"] = gf_a
played["form_ga_away"] = ga_a

# fill cold-start NaNs with global means
for c in ["form_gf_home", "form_ga_home", "form_gf_away", "form_ga_away"]:
    played[c] = played[c].fillna(played[c].mean())

played["neutral_flag"] = played["neutral"].astype(int)
played["is_world_cup"] = (played["tournament"] == "FIFA World Cup").astype(int)

FEATURES = ["elo_diff", "neutral_flag", "form_gf_home", "form_ga_home",
            "form_gf_away", "form_ga_away", "is_world_cup"]

# ---------------------------------------------------------------------------
# 4. Chronological train / test split (test = last 2 years incl. WC 2026 so far)
# ---------------------------------------------------------------------------
cutoff = pd.Timestamp("2024-06-23")
train = played[played["date"] < cutoff]
test = played[played["date"] >= cutoff]

print(f"Train matches: {len(train):,}   Test matches: {len(test):,}")
print(f"Test window: {test['date'].min().date()} -> {test['date'].max().date()}")

Xtr, ytr = train[FEATURES], train["y"]
Xte, yte = test[FEATURES], test["y"]

clf = GradientBoostingClassifier(
    n_estimators=250, max_depth=3, learning_rate=0.05, subsample=0.8,
    random_state=42,
)
clf.fit(Xtr, ytr)

pred = clf.predict(Xte)
proba = clf.predict_proba(Xte)

acc = accuracy_score(yte, pred)
ll = log_loss(yte, proba, labels=[0, 1, 2])

# naive baselines for comparison
baseline_home_always = accuracy_score(yte, np.full(len(yte), 2))
elo_only_pred = np.where(test["elo_diff"] > 75, 2, np.where(test["elo_diff"] < -75, 0, 1))
acc_elo_only = accuracy_score(yte, elo_only_pred)

print(f"\nGradientBoosting accuracy on held-out (2024-06-23 -> now): {acc:.3f}")
print(f"GradientBoosting log-loss:                                  {ll:.3f}")
print(f"Baseline 'always predict home win' accuracy:                {baseline_home_always:.3f}")
print(f"Baseline 'Elo threshold rule' accuracy:                     {acc_elo_only:.3f}")

# refit on ALL played data (train+test) for the final deployed model
clf_full = GradientBoostingClassifier(
    n_estimators=250, max_depth=3, learning_rate=0.05, subsample=0.8,
    random_state=42,
)
clf_full.fit(played[FEATURES], played["y"])

# ---------------------------------------------------------------------------
# 5. Poisson goal models (separately model home & away expected goals)
#    so we can also produce a predicted scoreline, not just W/D/L
# ---------------------------------------------------------------------------
goal_features_home = ["elo_diff", "neutral_flag", "form_gf_home", "form_ga_away"]
goal_features_away = ["elo_diff", "neutral_flag", "form_gf_away", "form_ga_home"]

pois_home = make_pipeline(StandardScaler(), PoissonRegressor(alpha=0.1, max_iter=2000))
pois_home.fit(played[goal_features_home], played["home_score"])

pois_away = make_pipeline(StandardScaler(), PoissonRegressor(alpha=0.1, max_iter=2000))
pois_away.fit(played[goal_features_away], played["away_score"])

joblib.dump({
    "clf": clf_full,
    "pois_home": pois_home,
    "pois_away": pois_away,
    "final_ratings": final_ratings,
    "features": FEATURES,
    "goal_features_home": goal_features_home,
    "goal_features_away": goal_features_away,
}, "model_bundle.joblib")

print("\nSaved model_bundle.joblib")
print(f"\nSample of current Elo ratings (top 15):")
top = sorted(final_ratings.items(), key=lambda x: -x[1])[:15]
for team, elo in top:
    print(f"  {team:25s} {elo:7.1f}")
