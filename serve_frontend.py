from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import urllib.request
import urllib.error
import json
from collections import defaultdict
import webbrowser
from pathlib import Path
import pandas as pd
import numpy as np
import joblib

# --- CONFIGURATION ---
PORT = 80
API_KEY = "958fb62fbcf949a2a4e7274d77d4d5bf" 
API_BASE = "https://api.football-data.org/v4/"

# Load AI Model Bundle once on start
MODEL_PATH = Path("model_bundle.joblib")
if MODEL_PATH.exists():
    print("-> Loading AI model bundle successfully...")
    bundle = joblib.load(MODEL_PATH)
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
else:
    print("-> WARNING: model_bundle.joblib not found. Please run train.py first.")
    bundle = None

class BackendProxyHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Intercept local standings route
        if self.path.startswith("/api/standings"):
            self.generate_custom_standings()
            return
            
        # Intercept local matches route
        if self.path.startswith("/api/matches"):
            self.proxy_request("competitions/WC/matches?season=2026")
            return

        # NEW: Live Match Prediction Endpoint
        if self.path.startswith("/api/predict"):
            self.handle_match_prediction()
            return
            
        # Fallback to standard local static file delivery
        super().do_GET()

    def handle_match_prediction(self):
        url_parts = urllib.parse.urlparse(self.path)
        query = urllib.parse.parse_qs(url_parts.query)
        
        home_team = query.get("home", [""])[0]
        away_team = query.get("away", [""])[0]

        if not bundle or not home_team or not away_team:
            self.send_response(400)
            self.end_headers()
            self.wfile.write(b"Invalid parameters or model not loaded.")
            return

        def get_form(team):
            gf, ga = form_snapshot.get(team, (np.nan, np.nan))
            return (global_gf if pd.isna(gf) else gf), (global_ga if pd.isna(ga) else ga)

        # 1. Fetch parameters
        eh = ratings.get(home_team, 1500.0)
        ea = ratings.get(away_team, 1500.0)
        elo_diff = eh - ea  # Knockout rounds are neutral grounds

        gf_h, ga_h = get_form(home_team)
        gf_a, ga_a = get_form(away_team)

        # 2. Match Outcome Probabilities
        feat = pd.DataFrame([{
            "elo_diff": elo_diff, "neutral_flag": 1,
            "form_gf_home": gf_h, "form_ga_home": ga_h,
            "form_gf_away": gf_a, "form_ga_away": ga_a,
            "is_world_cup": 1,
        }])[FEATURES]

        proba = clf.predict_proba(feat)[0] # [away_win, draw, home_win]

        # 3. Scoreline Projections
        gh_feat = pd.DataFrame([{"elo_diff": elo_diff, "neutral_flag": 1, "form_gf_home": gf_h, "form_ga_away": ga_a}])[gf_home_feats]
        ga_feat = pd.DataFrame([{"elo_diff": elo_diff, "neutral_flag": 1, "form_gf_away": gf_a, "form_ga_home": ga_h}])[gf_away_feats]

        lam_h = pois_home.predict(gh_feat)[0]
        lam_a = pois_away.predict(ga_feat)[0]

        # Round values for presentation
        pred_home_goals = int(np.round(lam_h))
        pred_away_goals = int(np.round(lam_a))
        
        # Tie-breaker logic for simulation progression
        absolute_winner = "home"
        penalty_str = ""
        if pred_home_goals == pred_away_goals:
            # Decide based on higher win probability
            if proba[2] >= proba[0]:
                absolute_winner = "home"
                penalty_str = " (pens)"
            else:
                absolute_winner = "away"
                penalty_str = " (pens)"
        else:
            absolute_winner = "home" if pred_home_goals > pred_away_goals else "away"

        payload = {
            "homeElo": round(eh, 0),
            "awayElo": round(ea, 0),
            "p_home": round(proba[2], 3),
            "p_draw": round(proba[1], 3),
            "p_away": round(proba[0], 3),
            "expected_score": f"{pred_home_goals}-{pred_away_goals}{penalty_str}",
            "absolute_winner": absolute_winner
        }

        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode('utf-8'))

    def generate_custom_standings(self):
        target_url = f"{API_BASE}competitions/WC/matches?season=2026"
        req = urllib.request.Request(target_url)
        req.add_header("X-Auth-Token", API_KEY)
        req.add_header("Accept", "application/json")
        
        try:
            with urllib.request.urlopen(req) as response:
                raw_data = response.read()
                matches_data = json.loads(raw_data.decode('utf-8'))
                
            matches = matches_data.get("matches", [])
            groups_data = defaultdict(lambda: defaultdict(lambda: {
                "name": "", "tla": "", "crest": "",
                "playedGames": 0, "won": 0, "draw": 0, "lost": 0,
                "points": 0, "goalsFor": 0, "goalsAgainst": 0, "goalDifference": 0
            }))
            
            for match in matches:
                if match.get("stage") != "GROUP_STAGE" or match.get("status") != "FINISHED":
                    continue
                    
                group_name = match.get("group")
                home_team = match.get("homeTeam")
                away_team = match.get("awayTeam")
                score = match.get("score", {}).get("fullTime", {})
                
                home_goals = score.get("home")
                away_goals = score.get("away")
                
                if home_goals is None or away_goals is None:
                    continue

                home_id = home_team["id"]
                away_id = away_team["id"]
                
                for team, team_id in [(home_team, home_id), (away_team, away_id)]:
                    if not groups_data[group_name][team_id]["name"]:
                        groups_data[group_name][team_id].update({
                            "name": team["name"],
                            "shortName": team.get("shortName", team["name"]),
                            "tla": team.get("tla", ""),
                            "crest": team.get("crest", "")
                        })

                home_stats = groups_data[group_name][home_id]
                away_stats = groups_data[group_name][away_id]
                
                home_stats["playedGames"] += 1
                away_stats["playedGames"] += 1
                home_stats["goalsFor"] += home_goals
                home_stats["goalsAgainst"] += away_goals
                away_stats["goalsFor"] += away_goals
                away_stats["goalsAgainst"] += home_goals
                
                if home_goals > away_goals:
                    home_stats["won"] += 1
                    home_stats["points"] += 3
                    away_stats["lost"] += 1
                elif away_goals > home_goals:
                    away_stats["won"] += 1
                    away_stats["points"] += 3
                    home_stats["lost"] += 1
                else:
                    home_stats["draw"] += 1
                    home_stats["points"] += 1
                    away_stats["draw"] += 1
                    away_stats["points"] += 1

            formatted_standings = []
            for group, teams in groups_data.items():
                table = []
                for team_id, stats in teams.items():
                    stats["goalDifference"] = stats["goalsFor"] - stats["goalsAgainst"]
                    table.append({"team": {"id": team_id, "name": stats["name"], "tla": stats["tla"], "crest": stats["crest"]}, **stats})
                    
                table.sort(key=lambda x: (x["points"], x["goalDifference"], x["goalsFor"]), reverse=True)
                
                for idx, team_entry in enumerate(table):
                    team_entry["position"] = idx + 1
                    
                formatted_standings.append({
                    "stage": "GROUP_STAGE",
                    "type": "TOTAL",
                    "group": group,
                    "table": table
                })
                
            formatted_standings.sort(key=lambda x: x["group"])
            final_json = json.dumps({"standings": formatted_standings}).encode('utf-8')
            
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(final_json)

        except urllib.error.HTTPError as e:
            self.send_response(e.code)
            self.end_headers()
            self.wfile.write(e.read())
        except Exception as e:
            self.send_response(500)
            self.end_headers()
            self.wfile.write(str(e).encode())

    def proxy_request(self, target_subpath):
        target_url = f"{API_BASE}{target_subpath}"
        req = urllib.request.Request(target_url)
        req.add_header("X-Auth-Token", API_KEY)
        req.add_header("Accept", "application/json")
        
        try:
            with urllib.request.urlopen(req) as response:
                data = response.read()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as e:
            self.send_response(e.code)
            self.end_headers()
            self.wfile.write(e.read())
        except Exception as e:
            self.send_response(500)
            self.end_headers()
            self.wfile.write(str(e).encode())

def main():
    root = Path(__file__).resolve().parent
    server = ThreadingHTTPServer(("", PORT), BackendProxyHandler)
    webbrowser.open("http://localhost")
    print("Serving frontend and local AI proxy at http://localhost")
    server.serve_forever()

if __name__ == "__main__":
    main()