import pandas as pd
import numpy as np
from elo import build_elo_history, BASE_ELO
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.linear_model import PoissonRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import accuracy_score, log_loss
import joblib

pd.set_option("display.width", 160)

WC_START = pd.Timestamp("2026-06-11")        # World Cup kickoff
TEST_START = WC_START - pd.DateOffset(years=2)  # 2024-06-11 -> test window begins

# ---------------------------------------------------------------------------
# 1. Load data
# ---------------------------------------------------------------------------
df = pd.read_csv("data/results.csv")
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date").reset_index(drop=True)

rename_map = {
    "USA": "United States", "Korea Republic": "South Korea",
    "Côte d'Ivoire": "Ivory Coast", "Czechia": "Czech Republic",
    "Cabo Verde": "Cape Verde", "Congo DR": "DR Congo",
}
df["home_team"] = df["home_team"].replace(rename_map)
df["away_team"] = df["away_team"].replace(rename_map)

# ---------------------------------------------------------------------------
# 2. Freeze the world at the eve of the tournament.
#    Elo ratings + recent form are both computed ONLY from matches strictly
#    before WC_START -- the model that predicts the World Cup never sees any
#    World Cup 2026 result (played or not) while it's being built.
# ---------------------------------------------------------------------------
pre_wc = df[df["date"] < WC_START].copy().reset_index(drop=True)

final_ratings, elo_home_pre, elo_away_pre = build_elo_history(pre_wc)
pre_wc["elo_home"] = elo_home_pre
pre_wc["elo_away"] = elo_away_pre
pre_wc["elo_diff"] = pre_wc["elo_home"] - pre_wc["elo_away"] + np.where(pre_wc["neutral"], 0, 100)

# ---------------------------------------------------------------------------
# 3. Build labeled training set (only played matches before the tournament)
# ---------------------------------------------------------------------------
played = pre_wc.dropna(subset=["home_score", "away_score"]).copy()
played["home_score"] = played["home_score"].astype(int)
played["away_score"] = played["away_score"].astype(int)

def outcome(r):
    if r.home_score > r.away_score:
        return 2  # home win
    if r.home_score == r.away_score:
        return 1  # draw
    return 0  # away win

played["y"] = played.apply(outcome, axis=1)
played = played.reset_index(drop=True)

# recent-form features: rolling goals scored/conceded over each team's last 10 games,
# also frozen -- the final value per team becomes its pre-tournament form snapshot
def rolling_form(df_played):
    history = {}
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
    return gf_home, ga_home, gf_away, ga_away, history

gf_h, ga_h, gf_a, ga_a, form_history = rolling_form(played)
played["form_gf_home"] = gf_h
played["form_ga_home"] = ga_h
played["form_gf_away"] = gf_a
played["form_ga_away"] = ga_a

for c in ["form_gf_home", "form_ga_home", "form_gf_away", "form_ga_away"]:
    played[c] = played[c].fillna(played[c].mean())

played["neutral_flag"] = played["neutral"].astype(int)
played["is_world_cup"] = (played["tournament"] == "FIFA World Cup").astype(int)

FEATURES = ["elo_diff", "neutral_flag", "form_gf_home", "form_ga_home",
            "form_gf_away", "form_ga_away", "is_world_cup"]

# ---------------------------------------------------------------------------
# 4. Train / test split:
#       train = everything before TEST_START               (the "rest")
#       test  = the 2 years immediately before the World Cup -- pure
#               out-of-sample check, completely untouched during fitting
# ---------------------------------------------------------------------------
train = played[played["date"] < TEST_START]
test = played[(played["date"] >= TEST_START) & (played["date"] < WC_START)]

print(f"World Cup kickoff:        {WC_START.date()}")
print(f"Train matches (the rest): {len(train):,}  (up to {train['date'].max().date()})")
print(f"Test matches (2yr pre-WC): {len(test):,}  ({test['date'].min().date()} -> {test['date'].max().date()})")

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

baseline_home_always = accuracy_score(yte, np.full(len(yte), 2))
elo_only_pred = np.where(test["elo_diff"] > 75, 2, np.where(test["elo_diff"] < -75, 0, 1))
acc_elo_only = accuracy_score(yte, elo_only_pred)

print(f"\nGradientBoosting accuracy on the 2yr pre-WC holdout: {acc:.3f}")
print(f"GradientBoosting log-loss:                           {ll:.3f}")
print(f"Baseline 'always predict home win' accuracy:         {baseline_home_always:.3f}")
print(f"Baseline 'Elo threshold rule' accuracy:               {acc_elo_only:.3f}")

# IMPORTANT: the model used to predict the World Cup is exactly this `clf`,
# trained ONLY on "train" (the rest). We do NOT refit on train+test -- that
# would let it see the 2-year holdout window before forecasting the
# tournament, defeating the point of the experiment.

# ---------------------------------------------------------------------------
# 5. Poisson goal models, fit on the same "rest" training set for consistency
# ---------------------------------------------------------------------------
goal_features_home = ["elo_diff", "neutral_flag", "form_gf_home", "form_ga_away"]
goal_features_away = ["elo_diff", "neutral_flag", "form_gf_away", "form_ga_home"]

pois_home = make_pipeline(StandardScaler(), PoissonRegressor(alpha=0.1, max_iter=2000))
pois_home.fit(train[goal_features_home], train["home_score"])

pois_away = make_pipeline(StandardScaler(), PoissonRegressor(alpha=0.1, max_iter=2000))
pois_away.fit(train[goal_features_away], train["away_score"])

# pre-tournament recent-form snapshot per team (last 10 games before WC_START)
form_snapshot = {
    team: (
        np.mean([x[0] for x in games[-10:]]),
        np.mean([x[1] for x in games[-10:]]),
    )
    for team, games in form_history.items()
}

joblib.dump({
    "clf": clf,
    "pois_home": pois_home,
    "pois_away": pois_away,
    "final_ratings": final_ratings,          # Elo as of the eve of the WC
    "form_snapshot": form_snapshot,          # last-10-game form as of the eve of the WC
    "global_gf": played["home_score"].mean(),
    "global_ga": played["away_score"].mean(),
    "features": FEATURES,
    "goal_features_home": goal_features_home,
    "goal_features_away": goal_features_away,
    "wc_start": WC_START,
    "test_start": TEST_START,
}, "model_bundle.joblib")

print("\nSaved model_bundle.joblib (frozen at the eve of the 2026 World Cup)")
print("\nPre-tournament Elo ratings (top 15):")
top = sorted(final_ratings.items(), key=lambda x: -x[1])[:15]
for team, elo in top:
    print(f"  {team:25s} {elo:7.1f}")
