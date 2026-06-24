import pandas as pd
import numpy as np
import joblib

bundle = joblib.load("model_bundle.joblib")
clf = bundle["clf"]
pois_home = bundle["pois_home"]
pois_away = bundle["pois_away"]
ratings = bundle["final_ratings"]
form_snapshot = bundle["form_snapshot"]
global_gf = bundle["global_gf"]
global_ga = bundle["global_ga"]
FEATURES = bundle["features"]
gf_home_feats = bundle["goal_features_home"]
gf_away_feats = bundle["goal_features_away"]
WC_START = bundle["wc_start"]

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

def form(team):
    gf, ga = form_snapshot.get(team, (np.nan, np.nan))
    gf = global_gf if pd.isna(gf) else gf
    ga = global_ga if pd.isna(ga) else ga
    return gf, ga

# every named-team World Cup 2026 match, from kickoff onward (played + unplayed)
wc26 = df[(df["tournament"] == "FIFA World Cup") & (df["date"] >= WC_START)].copy()

rows = []
for r in wc26.itertuples():
    eh = ratings.get(r.home_team, 1500.0)
    ea = ratings.get(r.away_team, 1500.0)
    elo_diff = eh - ea + (0 if r.neutral else 100)

    gf_h, ga_h = form(r.home_team)
    gf_a, ga_a = form(r.away_team)

    feat = pd.DataFrame([{
        "elo_diff": elo_diff, "neutral_flag": int(r.neutral),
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

    played = pd.notna(r.home_score)
    pred_outcome = ["away_win", "draw", "home_win"][int(np.argmax(proba))]
    actual_outcome = None
    if played:
        if r.home_score > r.away_score:
            actual_outcome = "home_win"
        elif r.home_score < r.away_score:
            actual_outcome = "away_win"
        else:
            actual_outcome = "draw"

    rows.append({
        "date": r.date.date().isoformat(),
        "home_team": r.home_team, "away_team": r.away_team,
        "elo_home": round(eh, 0), "elo_away": round(ea, 0),
        "p_home_win": round(p_home, 3), "p_draw": round(p_draw, 3), "p_away_win": round(p_away, 3),
        "pred_score_home": round(lam_h, 2), "pred_score_away": round(lam_a, 2),
        "predicted_outcome": pred_outcome,
        "actual_score": f"{int(r.home_score)}-{int(r.away_score)}" if played else None,
        "actual_outcome": actual_outcome,
        "correct": (pred_outcome == actual_outcome) if played else None,
    })

out = pd.DataFrame(rows)
out.to_csv("predictions_2026_all_matches.csv", index=False)

pd.set_option("display.width", 200)
print(out.to_string(index=False))

played_so_far = out.dropna(subset=["correct"])
if len(played_so_far):
    acc = played_so_far["correct"].mean()
    print(f"\nMatches played so far: {len(played_so_far)}")
    print(f"Frozen pre-tournament model's accuracy on actual results so far: {acc:.3f}")
