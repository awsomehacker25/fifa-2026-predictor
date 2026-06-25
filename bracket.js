const ROUND_OF_32_TEMPLATE = [
  {
    matchNumber: 73,
    stage: "LAST_32",
    dateLabel: "June 28",
    venue: "SoFi Stadium, Inglewood",
    home: { type: "group", group: "A", position: 2 },
    away: { type: "group", group: "B", position: 2 },
  },
  {
    matchNumber: 74,
    stage: "LAST_32",
    dateLabel: "June 29",
    venue: "NRG Stadium, Houston",
    home: { type: "group", group: "E", position: 1 },
    away: { type: "third_place", groups: ["A", "B", "C", "D", "F"] },
  },
  {
    matchNumber: 75,
    stage: "LAST_32",
    dateLabel: "June 29",
    venue: "Gillette Stadium, Foxborough",
    home: { type: "group", group: "F", position: 1 },
    away: { type: "group", group: "C", position: 2 },
  },
  {
    matchNumber: 76,
    stage: "LAST_32",
    dateLabel: "June 29",
    venue: "Estadio BBVA, Guadalupe",
    home: { type: "group", group: "C", position: 1 },
    away: { type: "group", group: "F", position: 2 },
  },
  {
    matchNumber: 77,
    stage: "LAST_32",
    dateLabel: "June 30",
    venue: "AT&T Stadium, Arlington",
    home: { type: "group", group: "I", position: 1 },
    away: { type: "third_place", groups: ["C", "D", "F", "G", "H"] },
  },
  {
    matchNumber: 78,
    stage: "LAST_32",
    dateLabel: "June 30",
    venue: "Estadio BBVA, Guadalupe",
    home: { type: "group", group: "E", position: 2 },
    away: { type: "group", group: "I", position: 2 },
  },
  {
    matchNumber: 79,
    stage: "LAST_32",
    dateLabel: "June 30",
    venue: "Estadio Azteca, Mexico City",
    home: { type: "group", group: "A", position: 1 },
    away: { type: "third_place", groups: ["C", "E", "F", "H", "I"] },
  },
  {
    matchNumber: 80,
    stage: "LAST_32",
    dateLabel: "July 1",
    venue: "Estadio Azteca, Mexico City",
    home: { type: "group", group: "L", position: 1 },
    away: { type: "third_place", groups: ["E", "H", "I", "J", "K"] },
  },
  {
    matchNumber: 81,
    stage: "LAST_32",
    dateLabel: "July 1",
    venue: "Lumen Field, Seattle",
    home: { type: "group", group: "D", position: 1 },
    away: { type: "third_place", groups: ["B", "E", "F", "I", "J"] },
  },
  {
    matchNumber: 82,
    stage: "LAST_32",
    dateLabel: "July 1",
    venue: "Mercedes-Benz Stadium, Atlanta",
    home: { type: "group", group: "G", position: 1 },
    away: { type: "third_place", groups: ["A", "E", "H", "I", "J"] },
  },
  {
    matchNumber: 83,
    stage: "LAST_32",
    dateLabel: "July 2",
    venue: "SoFi Stadium, Inglewood",
    home: { type: "group", group: "K", position: 2 },
    away: { type: "group", group: "L", position: 2 },
  },
  {
    matchNumber: 84,
    stage: "LAST_32",
    dateLabel: "July 2",
    venue: "Levi's Stadium, Santa Clara",
    home: { type: "group", group: "H", position: 1 },
    away: { type: "group", group: "J", position: 2 },
  },
  {
    matchNumber: 85,
    stage: "LAST_32",
    dateLabel: "July 2",
    venue: "BMO Field, Toronto",
    home: { type: "group", group: "B", position: 1 },
    away: { type: "third_place", groups: ["E", "F", "G", "I", "J"] },
  },
  {
    matchNumber: 86,
    stage: "LAST_32",
    dateLabel: "July 3",
    venue: "BC Place, Vancouver",
    home: { type: "group", group: "J", position: 1 },
    away: { type: "group", group: "H", position: 2 },
  },
  {
    matchNumber: 87,
    stage: "LAST_32",
    dateLabel: "July 3",
    venue: "AT&T Stadium, Arlington",
    home: { type: "group", group: "K", position: 1 },
    away: { type: "third_place", groups: ["D", "E", "I", "J", "L"] },
  },
  {
    matchNumber: 88,
    stage: "LAST_32",
    dateLabel: "July 3",
    venue: "Hard Rock Stadium, Miami Gardens",
    home: { type: "group", group: "D", position: 2 },
    away: { type: "group", group: "G", position: 2 },
  },
];

const state = {
  standings: [],
  matches: [],
  isLoading: false,
  error: "",
};

const refreshButton = document.getElementById("refreshButton");
const statusText = document.getElementById("statusText");
const summaryMetrics = document.getElementById("summaryMetrics");
const groupsGrid = document.getElementById("groupsGrid");
const thirdPlaceGrid = document.getElementById("thirdPlaceGrid");
const bracketGrid = document.getElementById("bracketGrid");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatStat(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? String(number) : String(fallback);
}

function formatRecord(row) {
  return `${formatStat(row.won)}-${formatStat(row.draw ?? row.drawn)}-${formatStat(row.lost)}`;
}

function formatGd(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0";
  return number > 0 ? `+${number}` : String(number);
}

function groupNameForRow(row) {
  // Check if group names exist before running .replace
  const rawGroup = row.groupName || row.group;
  if (!rawGroup) return "?"; 
  return String(rawGroup).replace("GROUP_", "");
}

function teamNameForRow(row) {
  return row.team?.name || row.team?.shortName || row.team?.tla || "Unknown team";
}

function teamCodeForRow(row) {
  return row.team?.tla || "";
}

function compareStandings(a, b) {
  return (
    (b.points ?? 0) - (a.points ?? 0) ||
    (b.goalDifference ?? 0) - (a.goalDifference ?? 0) ||
    (b.goalsFor ?? 0) - (a.goalsFor ?? 0) ||
    teamNameForRow(a).localeCompare(teamNameForRow(b))
  );
}

function buildThirdPlaceRanking(groups) {
  return Object.entries(groups)
    .map(([groupName, rows]) => {
      const thirdPlaceRow = rows.find((row) => Number(row.position) === 3);
      if (thirdPlaceRow) {
        // Attach the group name to the row object while it is still in scope
        return { ...thirdPlaceRow, groupName: groupName };
      }
      return null;
    })
    .filter(Boolean)
    .sort(compareStandings)
    .map((row, index) => ({
      ...row,
      rank: index + 1, // groupName is now safely preserved inside the row object
    }));
}

function getQualifiedThirdPlaceGroups(thirdPlaceRanking) {
  return new Set(thirdPlaceRanking.slice(0, 8).map((row) => row.groupName));
}

function buildGroupsMap(standingsData) {
  const groups = {};
  
  if (!Array.isArray(standingsData)) return groups;

  for (const tableObj of standingsData) {
    // Fallback to an empty string if tableObj.group is missing
    const rawGroupName = tableObj.group || ""; 
    const cleanGroupName = rawGroupName.replace("GROUP_", "") || "Unknown";
    
    if (!groups[cleanGroupName]) {
      groups[cleanGroupName] = [];
    }

    if (tableObj.table && Array.isArray(tableObj.table)) {
      for (const row of tableObj.table) {
        groups[cleanGroupName].push({
          ...row,
          groupName: cleanGroupName
        });
      }
    }
  }

  for (const rowsInGroup of Object.values(groups)) {
    rowsInGroup.sort(compareStandings);
  }

  return groups;
}

function isGroupQualifier(row, qualifiedThirdPlaceGroups) {
  if (Number(row.position) <= 2) return true;
  return Number(row.position) === 3 && qualifiedThirdPlaceGroups.has(groupNameForRow(row));
}

function makeSourceLabel(source) {
  if (!source) return "TBD";
  if (source.placeholder) return source.placeholder;
  if (source.description) return source.description;
  return source.type || "TBD";
}

function resolveSource(source, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking) {
  if (!source) return { title: "TBD", meta: "", resolved: false };

  if (source.team) {
    return {
      title: teamNameForRow(source),
      meta: source.placeholder || source.description || makeSourceLabel(source),
      resolved: true,
    };
  }

  if (source.type === "group") {
    const groupName = source.group || "";
    const slotPosition = source.position;
    const groupRows = standingsByGroup[groupName] || [];
    const match = groupRows.find((row) => Number(row.position) === slotPosition);

    if (match && isGroupQualifier(match, qualifiedThirdPlaceGroups)) {
      return {
        title: teamNameForRow(match),
        meta: `${slotPosition === 1 ? '1st' : '2nd'} Group ${groupName}`,
        resolved: true,
      };
    }

    return {
      title: makeSourceLabel(source),
      meta: `Waiting on Group ${groupName}`,
      resolved: false,
    };
  }

  if (source.type === "third_place") {
    const groups = source.groups || [];
    const rankedGroup = thirdPlaceRanking.find((row) => groups.includes(row.groupName));

    if (rankedGroup && qualifiedThirdPlaceGroups.has(rankedGroup.groupName)) {
      return {
        title: teamNameForRow(rankedGroup),
        meta: `3rd Group ${rankedGroup.groupName}`,
        resolved: true,
      };
    }

    return {
      title: makeSourceLabel(source),
      meta: `Possible groups ${groups.join(", ")}`,
      resolved: false,
    };
  }

  return {
    title: makeSourceLabel(source),
    meta: source.description || source.placeholder || "TBD",
    resolved: false,
  };
}

function metricCard(label, value, note = "") {
  const card = document.createElement("article");
  card.className = "metric-card metric-card-wide";
  card.innerHTML = `
    <span class="metric-label">${escapeHtml(label)}</span>
    <div class="metric-value">${escapeHtml(value)}</div>
    ${note ? `<p class="metric-note">${escapeHtml(note)}</p>` : ""}
  `;
  return card;
}

function renderSummary(groups, thirdPlaceRanking, bracketSlots) {
  const qualifiedAuto = Object.values(groups).flat().filter((row) => Number(row.position) <= 2).length;
  const qualifiedThird = thirdPlaceRanking.slice(0, 8).length;
  const resolvedSlots = bracketSlots.filter((slot) => slot.home.resolved && slot.away.resolved).length;

  if (summaryMetrics) {
    summaryMetrics.replaceChildren(
      metricCard("Groups loaded", Object.keys(groups).length.toString(), "All 12 groups loaded via local Python proxy web engine."),
      metricCard("Auto qualifiers", qualifiedAuto.toString(), "Group winners and runners-up."),
      metricCard("Third-place qualifiers", qualifiedThird.toString(), "Best eight advance to the knockout stage."),
      metricCard("Resolved bracket slots", resolvedSlots.toString(), "Slots already mapped to actual teams."),
    );
  }
}

function renderGroupCard(groupName, rows, qualifiedThirdPlaceGroups) {
  const card = document.createElement("article");
  card.className = "group-card";

  const rowsMarkup = rows
    .map((row) => {
      const qualified = isGroupQualifier(row, qualifiedThirdPlaceGroups);
      const badgeLabel = Number(row.position) <= 2 ? "Q" : qualified ? "3rd" : "";
      const statusClass = Number(row.position) <= 2 ? "good" : qualified ? "warn" : "";

      return `
        <div class="standings-line ${qualified ? "qualified" : ""}">
          <span class="line-rank">${escapeHtml(String(row.position))}</span>
          <span class="line-name">${escapeHtml(teamNameForRow(row))}</span>
          <span class="line-stats">${formatStat(row.points)} pts · ${formatRecord(row)} · GD ${formatGd(row.goalDifference)}</span>
          ${badgeLabel ? `<span class="result-badge ${statusClass}">${badgeLabel}</span>` : ""}
        </div>
      `;
    })
    .join("");

  card.innerHTML = `
    <div class="group-header">
      <h3>Group ${escapeHtml(groupName)}</h3>
    </div>
    <div class="standings-list">${rowsMarkup}</div>
  `;

  return card;
}

function renderThirdPlaceCard(row) {
  const card = document.createElement("article");
  card.className = `third-place-card ${row.rank <= 8 ? "qualified" : ""}`;
  card.innerHTML = `
    <div class="third-place-top">
      <span class="position-pill">${escapeHtml(String(row.rank))}</span>
      <span class="group-tag">Group ${escapeHtml(row.groupName)}</span>
    </div>
    <div class="team-name">${escapeHtml(teamNameForRow(row))}</div>
    <div class="third-place-meta">
      <span>${formatStat(row.points)} pts</span>
      <span>GD ${formatGd(row.goalDifference)}</span>
      <span>${formatStat(row.goalsFor)} GF</span>
    </div>
  `;
  return card;
}

function renderBracketCard(slot, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking) {
  const home = resolveSource(slot.home, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking);
  const away = resolveSource(slot.away, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking);
  const card = document.createElement("article");
  card.className = "bracket-card";
  card.innerHTML = `
    <div class="bracket-top">
      <div>
        <p class="eyebrow">Match ${slot.matchNumber}</p>
        <h3>${escapeHtml(slot.stage)}</h3>
      </div>
      <span class="group-count">${escapeHtml(slot.dateLabel)}</span>
    </div>

    <div class="venue-line">${escapeHtml(slot.venue)}</div>

    <div class="fixture-row ${home.resolved ? "resolved" : "pending"}">
      <div>
        <div class="fixture-team">${escapeHtml(home.title)}</div>
        <div class="fixture-source">${escapeHtml(home.meta)}</div>
      </div>
      <span class="fixture-vs">vs</span>
      <div>
        <div class="fixture-team">${escapeHtml(away.title)}</div>
        <div class="fixture-source">${escapeHtml(away.meta)}</div>
      </div>
    </div>
  `;
  return { card, home, away };
}

function renderBracket(slots, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking) {
  const rendered = slots.map((slot) => renderBracketCard(slot, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking));
  if (bracketGrid) bracketGrid.replaceChildren(...rendered.map((item) => item.card));
  return rendered;
}

function renderGroups(groups, qualifiedThirdPlaceGroups) {
  const ordered = Array.from({ length: 12 }, (_, index) => String.fromCharCode(65 + index));
  const cards = ordered
    .filter((groupName) => groups[groupName])
    .map((groupName) => renderGroupCard(groupName, groups[groupName], qualifiedThirdPlaceGroups));

  if (groupsGrid) groupsGrid.replaceChildren(...cards);
}

function renderThirdPlace(thirdPlaceRanking) {
  if (!thirdPlaceGrid) return;
  if (!thirdPlaceRanking.length) {
    thirdPlaceGrid.innerHTML = '<div class="empty-state">No third-place teams are available yet.</div>';
    return;
  }
  thirdPlaceGrid.replaceChildren(...thirdPlaceRanking.map(renderThirdPlaceCard));
}

// --- 3. TARGET LOCAL PROXY ENDPOINTS ---
async function loadStandings() {
  const response = await fetch("/api/standings");
  if (!response.ok) throw new Error(`Proxy error code: ${response.status}`);
  const payload = await response.json();
  return payload.standings || [];
}

async function loadMatches() {
  const response = await fetch("/api/matches");
  if (!response.ok) throw new Error(`Proxy error code: ${response.status}`);
  const payload = await response.json();
  return payload.matches || [];
}

function matchTemplateToApiSlot(match) {
  // Only treat as a real team if it has a valid ID
  const hasHomeTeam = match.homeTeam && match.homeTeam.id;
  const hasAwayTeam = match.awayTeam && match.awayTeam.id;

  return {
    matchNumber: match.matchNumber || match.id,
    stage: match.stage || "LAST_32",
    dateLabel: match.utcDate ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(match.utcDate)) : "TBD",
    venue: match.venue || "TBD venue",
    home: {
      type: hasHomeTeam ? "team" : "tbd",
      placeholder: match.homeTeam?.name || "TBD",
      team: hasHomeTeam ? match.homeTeam : null, // Set to null if it's an API placeholder
    },
    away: {
      type: hasAwayTeam ? "team" : "tbd",
      placeholder: match.awayTeam?.name || "TBD",
      team: hasAwayTeam ? match.awayTeam : null, // Set to null if it's an API placeholder
    },
  };
}

async function loadData() {
  const standings = await loadStandings();
  const matches = await loadMatches().catch(() => []);

  state.standings = standings;
  state.matches = matches;

  const standingsByGroup = buildGroupsMap(standings);
  const thirdPlaceRanking = buildThirdPlaceRanking(standingsByGroup);
  const qualifiedThirdPlaceGroups = getQualifiedThirdPlaceGroups(thirdPlaceRanking);

  const apiRoundMatches = matches
    .filter((match) => (match.stage || "").toLowerCase().includes("last_32"))
    .map(matchTemplateToApiSlot)
    .sort((a, b) => a.matchNumber - b.matchNumber);

  // CRITICAL FIX: Only use API matches if at least one team has actually qualified and been assigned
  const apiHasRealTeams = apiRoundMatches.some(m => m.home.team || m.away.team);
  const bracketSlots = apiHasRealTeams ? apiRoundMatches : ROUND_OF_32_TEMPLATE;

  statusText.textContent = apiHasRealTeams
    ? "Using official round-of-32 fixtures returned by the API."
    : "Projecting knockout slots from current group standings.";

  renderGroups(standingsByGroup, qualifiedThirdPlaceGroups);
  renderThirdPlace(thirdPlaceRanking);
  const renderedSlots = renderBracket(bracketSlots, standingsByGroup, qualifiedThirdPlaceGroups, thirdPlaceRanking);
  renderSummary(standingsByGroup, thirdPlaceRanking, renderedSlots);
}

function setLoading(isLoading) {
  state.isLoading = isLoading;
  if (refreshButton) {
    refreshButton.disabled = isLoading;
    refreshButton.textContent = isLoading ? "Loading…" : "Refresh data";
  }
}

async function refreshData() {
  setLoading(true);
  state.error = "";
  if (statusText) statusText.textContent = "Loading tournament data securely via Python proxy...";
  if (groupsGrid) groupsGrid.innerHTML = "";
  if (thirdPlaceGrid) thirdPlaceGrid.innerHTML = "";
  if (bracketGrid) bracketGrid.innerHTML = "";

  try {
    await loadData();
  } catch (error) {
    state.error = error.message;
    if (statusText) statusText.textContent = `Could not proxy data stream: ${error.message}`;
    if (groupsGrid) groupsGrid.innerHTML = '<div class="empty-state">No standings loaded yet.</div>';
    if (thirdPlaceGrid) thirdPlaceGrid.innerHTML = '<div class="empty-state">Third-place ranking unavailable.</div>';
    if (bracketGrid) bracketGrid.innerHTML = '<div class="empty-state">Bracket unavailable.</div>';
    if (summaryMetrics) summaryMetrics.innerHTML = "";
  } finally {
    setLoading(false);
  }
}

if (refreshButton) {
  refreshButton.addEventListener("click", () => refreshData());
}

refreshData();