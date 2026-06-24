"""
Build chronological Elo ratings for every national team from 1872-present,
using the standard 'World Football Elo Ratings' methodology (eloratings.net):
    expected = 1 / (1 + 10**(-diff/400))
    new_rating = old_rating + K * G * (actual - expected)
where diff includes a home-advantage bonus, G is a goal-difference multiplier,
and K depends on the importance of the competition.
"""
import pandas as pd
import numpy as np

HOME_ADV = 100          # elo points added to home team rating if not on neutral ground
BASE_ELO = 1500.0

def k_factor(tournament: str) -> float:
    t = tournament.lower()
    if "world cup" in t and "qualif" not in t:
        return 60
    if "world cup qualif" in t:
        return 40
    if any(k in t for k in ["euro", "copa am", "african cup", "nations cup",
                              "gold cup", "asian cup", "concacaf championship"]):
        return 50
    if "qualif" in t:
        return 35
    if "friendly" in t:
        return 20
    if "confederations cup" in t or "nations league" in t:
        return 40
    return 30  # default for other competitive tournaments


def goal_multiplier(goal_diff: int) -> float:
    gd = abs(goal_diff)
    if gd <= 1:
        return 1.0
    if gd == 2:
        return 1.5
    return (11 + gd) / 8.0


def build_elo_history(df: pd.DataFrame):
    """
    df must be chronologically sorted, with columns:
    date, home_team, away_team, home_score, away_score, tournament, neutral
    Returns: dict(team -> current elo), and a list of per-match elo snapshots
    (elo_home_pre, elo_away_pre) aligned with df's row order, for use as ML features.
    """
    ratings = {}
    elo_home_pre, elo_away_pre = [], []

    def get(team):
        return ratings.get(team, BASE_ELO)

    for _, row in df.iterrows():
        h, a = row.home_team, row.away_team
        eh, ea = get(h), get(a)
        elo_home_pre.append(eh)
        elo_away_pre.append(ea)

        hs, as_ = row.home_score, row.away_score
        if pd.isna(hs) or pd.isna(as_):
            continue  # unplayed fixture -- don't update ratings

        adv = 0 if row.neutral else HOME_ADV
        diff = (eh + adv) - ea
        expected_h = 1.0 / (1.0 + 10 ** (-diff / 400.0))

        if hs > as_:
            actual_h = 1.0
        elif hs < as_:
            actual_h = 0.0
        else:
            actual_h = 0.5

        K = k_factor(row.tournament)
        G = goal_multiplier(int(hs - as_))
        delta = K * G * (actual_h - expected_h)

        ratings[h] = eh + delta
        ratings[a] = ea - delta

    return ratings, np.array(elo_home_pre), np.array(elo_away_pre)
