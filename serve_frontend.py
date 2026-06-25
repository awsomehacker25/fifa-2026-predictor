from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import urllib.request
import urllib.error
import json
from collections import defaultdict
import webbrowser
from pathlib import Path

# --- CONFIGURATION ---
PORT = 80
API_KEY = "958fb62fbcf949a2a4e7274d77d4d5bf" 
API_BASE = "https://api.football-data.org/v4/"

class BackendProxyHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        # Intercept local standings route and build it manually from matches
        if self.path.startswith("/api/standings"):
            self.generate_custom_standings()
            return
            
        # Intercept local matches route
        if self.path.startswith("/api/matches"):
            self.proxy_request("competitions/WC/matches?season=2026")
            return
            
        # Fallback to standard local static file delivery
        super().do_GET()

    def generate_custom_standings(self):
        # 1. Fetch matches from football-data.org
        target_url = f"{API_BASE}competitions/WC/matches?season=2026"
        req = urllib.request.Request(target_url)
        req.add_header("X-Auth-Token", API_KEY)
        req.add_header("Accept", "application/json")
        
        try:
            with urllib.request.urlopen(req) as response:
                raw_data = response.read()
                matches_data = json.loads(raw_data.decode('utf-8'))
                
            matches = matches_data.get("matches", [])
            
            # 2. Rebuild the groups data structure
            groups_data = defaultdict(lambda: defaultdict(lambda: {
                "name": "", "tla": "", "crest": "",
                "playedGames": 0, "won": 0, "draw": 0, "lost": 0,
                "points": 0, "goalsFor": 0, "goalsAgainst": 0, "goalDifference": 0
            }))
            
            for match in matches:
                # Only calculate completed group stage matches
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
                
                # Setup meta data if team not added yet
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
                
                # Increment match counters and goals
                home_stats["playedGames"] += 1
                away_stats["playedGames"] += 1
                home_stats["goalsFor"] += home_goals
                home_stats["goalsAgainst"] += away_goals
                away_stats["goalsFor"] += away_goals
                away_stats["goalsAgainst"] += home_goals
                
                # Points logic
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

            # 3. Shape response back into the tournament JSON schema
            formatted_standings = []
            for group, teams in groups_data.items():
                table = []
                for team_id, stats in teams.items():
                    stats["goalDifference"] = stats["goalsFor"] - stats["goalsAgainst"]
                    table.append({"team": {"id": team_id, "name": stats["name"], "tla": stats["tla"], "crest": stats["crest"]}, **stats})
                    
                # Sort: Points -> GD -> Goals For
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
            
            # 4. Respond to frontend
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(final_json)

        except urllib.error.HTTPError as e:
            self.send_response(e.code)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(e.read())
        except Exception as e:
            self.send_response(500)
            self.send_header("Content-Type", "text/plain")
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
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(e.read())
        except Exception as e:
            self.send_response(500)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(str(e).encode())

def main():
    root = Path(__file__).resolve().parent
    server = ThreadingHTTPServer(("", PORT), BackendProxyHandler)
    webbrowser.open("http://localhost")
    print("Serving frontend and local API proxy at http://localhost")
    print(f"Root: {root}")
    server.serve_forever()

if __name__ == "__main__":
    main()