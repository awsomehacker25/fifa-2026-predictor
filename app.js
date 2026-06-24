const CSV_PATH = "predictions_2026_all_matches.csv";

const state = {
  matches: [],
  filter: "all",
  query: "",
};

const summaryCards = document.getElementById("summaryCards");
const matchesGrid = document.getElementById("matchesGrid");
const emptyState = document.getElementById("emptyState");
const matchCount = document.getElementById("matchCount");
const searchInput = document.getElementById("searchInput");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

function parseCSV(text) {
  const rows = [];
  let field = "";
  let row = [];
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      field += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (field.length || row.length) {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      }

      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }

      continue;
    }

    field += char;
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [header, ...dataRows] = rows;
  return dataRows
    .filter((values) => values.length)
    .map((values) => Object.fromEntries(header.map((name, index) => [name, values[index] ?? ""])));
}

function numberOrNull(value) {
  if (value === "" || value == null) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatDate(dateText) {
  const date = new Date(`${dateText}T00:00:00`);
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatScore(value) {
  return Number.isFinite(value) ? value.toFixed(2) : "-";
}

function getResultBadge(match) {
  if (match.actual_outcome) {
    if (String(match.correct).toLowerCase() === "true") {
      return { label: "Correct", className: "good" };
    }

    return { label: "Missed", className: "bad" };
  }

  return { label: "Upcoming", className: "pending" };
}

function createMetric(label, value) {
  const card = document.createElement("article");
  card.className = "metric-card";
  card.innerHTML = `
    <span class="metric-label">${label}</span>
    <div class="metric-value">${value}</div>
  `;
  return card;
}

function renderSummary(matches) {
  const played = matches.filter((match) => match.actual_outcome);
  const correct = played.filter((match) => String(match.correct).toLowerCase() === "true");
  const accuracy = played.length ? `${Math.round((correct.length / played.length) * 100)}%` : "-";
  const upcoming = matches.length - played.length;

  summaryCards.replaceChildren(
    createMetric("Matches loaded", matches.length.toString()),
    createMetric("Played so far", played.length.toString()),
    createMetric("Prediction accuracy", accuracy),
    createMetric("Upcoming", upcoming.toString()),
  );
}

function renderMatches() {
  const filtered = state.matches.filter((match) => {
    const searchText = `${match.home_team} ${match.away_team}`.toLowerCase();
    const matchesQuery = searchText.includes(state.query);
    const isPlayed = Boolean(match.actual_outcome);

    if (!matchesQuery) {
      return false;
    }

    if (state.filter === "played") {
      return isPlayed;
    }

    if (state.filter === "upcoming") {
      return !isPlayed;
    }

    return true;
  });

  matchCount.textContent = `${filtered.length} of ${state.matches.length} matches shown`;
  emptyState.classList.toggle("hidden", filtered.length > 0);

  matchesGrid.replaceChildren(...filtered.map(renderMatchCard));
}

function renderMatchCard(match) {
  const card = document.createElement("article");
  const played = Boolean(match.actual_outcome);
  const correct = String(match.correct).toLowerCase() === "true";
  const badge = getResultBadge(match);
  const actualScore = match.actual_score || "TBD";
  const predictedScore = `${formatScore(match.pred_score_home)} - ${formatScore(match.pred_score_away)}`;

  card.className = `match-card ${played ? "played" : "upcoming"} ${played ? (correct ? "correct" : "wrong") : ""}`;
  card.innerHTML = `
    <div class="match-top">
      <div>
        <div class="date-text">${formatDate(match.date)}</div>
        <div class="date-text">${match.home_team} vs ${match.away_team}</div>
      </div>
      <span class="result-badge ${badge.className}">${badge.label}</span>
    </div>

    <div class="teams-row">
      <div class="team-side">
        <div class="team-name">${match.home_team}</div>
        <div class="versus">Home</div>
      </div>
      <div class="scoreline">${played ? actualScore : predictedScore}</div>
      <div class="team-side">
        <div class="team-name">${match.away_team}</div>
        <div class="versus">Away</div>
      </div>
    </div>

    <div class="subgrid">
      <div class="info-box">
        <span class="info-label">Predicted score</span>
        <span class="info-value">${predictedScore}</span>
      </div>
      <div class="info-box">
        <span class="info-label">Actual score</span>
        <span class="info-value">${actualScore}</span>
      </div>
      <div class="info-box">
        <span class="info-label">Model call</span>
        <span class="info-value">${match.predicted_outcome.replace("_", " ")}</span>
      </div>
      <div class="info-box">
        <span class="info-label">Result</span>
        <span class="info-value">${played ? match.actual_outcome.replace("_", " ") : "Pending"}</span>
      </div>
    </div>

    <div class="prob-bars">
      ${probabilityRow("Home", Number(match.p_home_win))}
      ${probabilityRow("Draw", Number(match.p_draw))}
      ${probabilityRow("Away", Number(match.p_away_win))}
    </div>
  `;

  return card;
}

function probabilityRow(label, value) {
  const percent = Math.max(0, Math.min(100, Math.round(value * 100)));
  return `
    <div class="prob-row">
      <span>${label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${percent}%"></div></div>
      <span>${percent}%</span>
    </div>
  `;
}

async function loadData() {
  const response = await fetch(CSV_PATH);
  if (!response.ok) {
    throw new Error(`Failed to load ${CSV_PATH}`);
  }

  const csvText = await response.text();
  state.matches = parseCSV(csvText).map((match) => ({
    ...match,
    p_home_win: numberOrNull(match.p_home_win) ?? 0,
    p_draw: numberOrNull(match.p_draw) ?? 0,
    p_away_win: numberOrNull(match.p_away_win) ?? 0,
    pred_score_home: numberOrNull(match.pred_score_home),
    pred_score_away: numberOrNull(match.pred_score_away),
  }));

  renderSummary(state.matches);
  renderMatches();
}

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value.trim().toLowerCase();
  renderMatches();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderMatches();
  });
});

loadData().catch((error) => {
  emptyState.textContent = `Could not load the prediction CSV: ${error.message}`;
  emptyState.classList.remove("hidden");
});