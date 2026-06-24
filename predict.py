import pandas as pd
import numpy as np
import joblib

bundle = joblib.load("model_bundle.joblib")
clf = bundle["clf"]
pois_home = bundle["pois_home"]
pois_away = bundle["pois_away"]
ratings = bundle["final_ratings"]
FEATURES = bundle["features"]
gf_home_feats = bundle["goal_features_home"]
gf_away_feats = bundle["goal_features_away"]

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

played = df.dropna(subset=["home_score", "away_score"]).copy()
played["home_score"] = played["home_score"].astype(int)
played["away_score"] = played["away_score"].astype(int)

# recompute each team's recent-form rolling averages as of "now" (last 10 games played)
history = {}
for r in played.itertuples():
    history.setdefault(r.home_team, []).append((r.home_score, r.away_score))
    history.setdefault(r.away_team, []).append((r.away_score, r.home_score))

def form(team):
    h = history.get(team, [])
    if not h:
        return np.nan, np.nan
    h = h[-10:]
    return np.mean([x[0] for x in h]), np.mean([x[1] for x in h])

global_gf = played["home_score"].mean()
global_ga = played["away_score"].mean()

upcoming = df[
    (df["tournament"] == "FIFA World Cup")
    & df["home_score"].isna()
    & (df["date"] >= "2026-06-11")
].copy()

rows = []
for r in upcoming.itertuples():
    eh = ratings.get(r.home_team, 1500.0)
    ea = ratings.get(r.away_team, 1500.0)
    neutral_flag = 1  # all remaining group games are at neutral-ish hosted venues except true co-host fixtures
    elo_diff = eh - ea + (0 if r.neutral else 100)

    gf_h, ga_h = form(r.home_team)
    gf_a, ga_a = form(r.away_team)
    gf_h = global_gf if np.isnan(gf_h) else gf_h
    ga_h = global_ga if np.isnan(ga_h) else ga_h
    gf_a = global_gf if np.isnan(gf_a) else gf_a
    ga_a = global_ga if np.isnan(ga_a) else ga_a

    feat = pd.DataFrame([{
        "elo_diff": elo_diff,
        "neutral_flag": int(r.neutral),
        "form_gf_home": gf_h, "form_ga_home": ga_h,
        "form_gf_away": gf_a, "form_ga_away": ga_a,
        "is_world_cup": 1,
    }])[FEATURES]

    proba = clf.predict_proba(feat)[0]  # [away_win, draw, home_win]
    p_away, p_draw, p_home = proba[0], proba[1], proba[2]

    gh_feat = pd.DataFrame([{
        "elo_diff": elo_diff, "neutral_flag": int(r.neutral),
        "form_gf_home": gf_h, "form_ga_away": ga_a,
    }])[gf_home_feats]
    ga_feat = pd.DataFrame([{
        "elo_diff": elo_diff, "neutral_flag": int(r.neutral),
        "form_gf_away": gf_a, "form_ga_home": ga_h,
    }])[gf_away_feats]

    lam_h = pois_home.predict(gh_feat)[0]
    lam_a = pois_away.predict(ga_feat)[0]

    rows.append({
        "date": r.date.date().isoformat(),
        "home_team": r.home_team, "away_team": r.away_team,
        "elo_home": round(eh, 0), "elo_away": round(ea, 0),
        "p_home_win": round(p_home, 3), "p_draw": round(p_draw, 3), "p_away_win": round(p_away, 3),
        "pred_score_home": round(lam_h, 2), "pred_score_away": round(lam_a, 2),
    })

out = pd.DataFrame(rows)
out.to_csv("predictions_2026_remaining_group_stage.csv", index=False)
pd.set_option("display.width", 160)
print(out.to_string(index=False))
