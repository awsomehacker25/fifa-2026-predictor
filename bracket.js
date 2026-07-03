const masterBracketTrack = [
  // --- ROUND OF 32: LEFT BRANCH ---
{ matchNumber: 73, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "A", position: 2 }, away: { type: "group", group: "B", position: 2 } },
{ matchNumber: 74, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "E", position: 1 }, away: { type: "group", group: "D", position: 3 } }, // Paraguay
{ matchNumber: 75, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "F", position: 1 }, away: { type: "group", group: "C", position: 2 } },
{ matchNumber: 76, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "C", position: 1 }, away: { type: "group", group: "F", position: 2 } },
{ matchNumber: 77, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "I", position: 1 }, away: { type: "group", group: "F", position: 3 } }, // Sweden
{ matchNumber: 78, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "E", position: 2 }, away: { type: "group", group: "I", position: 2 } },
{ matchNumber: 79, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "A", position: 1 }, away: { type: "group", group: "E", position: 3 } }, // Ecuador
{ matchNumber: 80, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "L", position: 1 }, away: { type: "group", group: "J", position: 3 } }, // Congo DR

// --- ROUND OF 32: RIGHT BRANCH ---
{ matchNumber: 81, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "D", position: 1 }, away: { type: "group", group: "B", position: 3 } }, // Bosnia-Herzegovina
{ matchNumber: 82, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "G", position: 1 }, away: { type: "group", group: "I", position: 3 } }, // Senegal
{ matchNumber: 83, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "K", position: 2 }, away: { type: "group", group: "L", position: 2 } },
{ matchNumber: 84, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "H", position: 1 }, away: { type: "group", group: "J", position: 2 } },
{ matchNumber: 85, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "B", position: 1 }, away: { type: "group", group: "J", position: 3 } }, // Algeria
{ matchNumber: 86, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "J", position: 1 }, away: { type: "group", group: "H", position: 2 } },
{ matchNumber: 87, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "K", position: 1 }, away: { type: "group", group: "L", position: 3 } }, // Ghana
{ matchNumber: 88, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "D", position: 2 }, away: { type: "group", group: "G", position: 2 } },

  // --- ROUND OF 16 (Matches 89-96) ---
  { matchNumber: 89, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 74 }, away: { type: "winner", matchNumber: 77 } },
  { matchNumber: 90, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 73 }, away: { type: "winner", matchNumber: 75 } },
  { matchNumber: 91, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 76 }, away: { type: "winner", matchNumber: 78 } },
  { matchNumber: 92, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 79 }, away: { type: "winner", matchNumber: 80 } },
  { matchNumber: 93, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 83 }, away: { type: "winner", matchNumber: 84 } },
  { matchNumber: 94, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 81 }, away: { type: "winner", matchNumber: 82 } },
  { matchNumber: 95, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 86 }, away: { type: "winner", matchNumber: 88 } },
  { matchNumber: 96, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 85 }, away: { type: "winner", matchNumber: 87 } },

  // --- QUARTER FINALS (Matches 97-100) ---
  { matchNumber: 97, stage: "QF", side: "left", containerId: "qfLeft", home: { type: "winner", matchNumber: 89 }, away: { type: "winner", matchNumber: 90 } },
  { matchNumber: 98, stage: "QF", side: "right", containerId: "qfRight", home: { type: "winner", matchNumber: 93 }, away: { type: "winner", matchNumber: 94 } },
  { matchNumber: 99, stage: "QF", side: "left", containerId: "qfLeft", home: { type: "winner", matchNumber: 91 }, away: { type: "winner", matchNumber: 92 } },
  { matchNumber: 100, stage: "QF", side: "right", containerId: "qfRight", home: { type: "winner", matchNumber: 95 }, away: { type: "winner", matchNumber: 96 } },

  // --- SEMI FINALS (Matches 101-102) ---
  { matchNumber: 101, stage: "SF", side: "left", containerId: "sfLeft", home: { type: "winner", matchNumber: 97 }, away: { type: "winner", matchNumber: 98 } },
  { matchNumber: 102, stage: "SF", side: "right", containerId: "sfRight", home: { type: "winner", matchNumber: 99 }, away: { type: "winner", matchNumber: 100 } },

  // --- BRONZE / 3RD PLACE MATCH (Match 103) ---
  { matchNumber: 103, stage: "BRONZE", side: "center", containerId: "bronzeCenter", home: { type: "loser", matchNumber: 101 }, away: { type: "loser", matchNumber: 102 } },

  // --- GRAND FINAL (Match 104) ---
  { matchNumber: 104, stage: "GF", side: "center", containerId: "gfCenter", home: { type: "winner", matchNumber: 101 }, away: { type: "winner", matchNumber: 102 } }
];

// ---------------------------------------------------------------------------
// Build a single left-to-right visual order (no more mirrored left/right halves).
// We derive it from an in-order traversal of the bracket tree, rooted at the
// Grand Final, so each parent match lands exactly between its two children.
// ---------------------------------------------------------------------------
const slotsByNumber = Object.fromEntries(masterBracketTrack.map(s => [s.matchNumber, s]));

function traverseInOrder(matchNumber) {
  const slot = slotsByNumber[matchNumber];
  if (!slot) return [];
  const homeIsWinner = slot.home?.type === "winner";
  const awayIsWinner = slot.away?.type === "winner";
  if (!homeIsWinner && !awayIsWinner) {
    // Round of 32 match: sourced directly from groups, so it's a leaf node.
    return [matchNumber];
  }
  const left = homeIsWinner ? traverseInOrder(slot.home.matchNumber) : [];
  const right = awayIsWinner ? traverseInOrder(slot.away.matchNumber) : [];
  return [...left, matchNumber, ...right];
}

const FULL_TREE_ORDER = traverseInOrder(104);

const STAGE_COLUMNS = {
  R32: { id: "col-r32", label: "Round of 32" },
  R16: { id: "col-r16", label: "Round of 16" },
  QF: { id: "col-qf", label: "Quarter-Finals" },
  SF: { id: "col-sf", label: "Semi-Finals" },
  BRONZE: { id: "col-bronze", label: "3rd Place Match" },
  GF: { id: "col-gf", label: "Grand Final" }
};
// Bronze match isn't reachable from the Grand Final via "winner" links (it's sourced
// from the SF losers), so it's excluded from the tree traversal and handled directly.
const STAGE_SEQUENCE = ["R32", "R16", "QF", "SF", "BRONZE", "GF"];

function orderForStage(stage) {
  if (stage === "BRONZE") return [103];
  return FULL_TREE_ORDER.filter(mn => slotsByNumber[mn].stage === stage);
}

const simulatedWinnersCache = {};
const simulatedLosersCache = {};
const simulatedScoresCache = {};
const statusText = document.getElementById("statusText");
const refreshButton = document.getElementById("refreshButton");

function escapeHtml(val) {
  return String(val).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function teamNameForRow(row) {
  return row.team?.name || row.team?.shortName || "Unknown Team";
}

function compareStandings(a, b) {
  return (b.points ?? 0) - (a.points ?? 0) || (b.goalDifference ?? 0) - (a.goalDifference ?? 0) || teamNameForRow(a).localeCompare(teamNameForRow(b));
}

function buildThirdPlaceRanking(standings) {
  const groups = {};
  for (const tableObj of standings) {
    const cleanGroupName = (tableObj.group || "").replace("GROUP_", "") || "Unknown";
    groups[cleanGroupName] = [];
    if (tableObj.table) {
      for (const row of tableObj.table) {
        groups[cleanGroupName].push({ ...row, groupName: cleanGroupName });
      }
    }
    groups[cleanGroupName].sort(compareStandings);
  }

  return Object.entries(groups)
    .map(([groupName, rows]) => {
      const thirdRow = rows.find(r => Number(r.position) === 3);
      return thirdRow ? { ...thirdRow, groupName } : null;
    })
    .filter(Boolean)
    .sort(compareStandings);
}

function resolveThirdPlaceMatches(matchNumber, allowedGroups, qualifiedGroupsSet) {
  if (!globalThis._fifaAllocations) {
    globalThis._fifaAllocations = {};
    const qualifiedArray = Array.from(qualifiedGroupsSet).sort();
    const targetMatches = [
      { id: 74, allowed: ["A", "B", "C", "D", "F"] }, { id: 77, allowed: ["C", "D", "F", "G", "H"] },
      { id: 79, allowed: ["C", "E", "F", "H", "I"] }, { id: 80, allowed: ["E", "H", "I", "J", "K"] },
      { id: 81, allowed: ["B", "E", "F", "I", "J"] }, { id: 82, allowed: ["A", "E", "H", "I", "J"] },
      { id: 85, allowed: ["E", "F", "G", "I", "J"] }, { id: 87, allowed: ["D", "E", "I", "J", "L"] }
    ];
    const availableQualifiers = [...qualifiedArray];
    for (const slot of targetMatches) {
      const matchedGroup = slot.allowed.find(group => availableQualifiers.includes(group));
      if (matchedGroup) {
        globalThis._fifaAllocations[slot.id] = matchedGroup;
        availableQualifiers.splice(availableQualifiers.indexOf(matchedGroup), 1);
      } else {
        const fallbackGroup = availableQualifiers.shift();
        if (fallbackGroup) globalThis._fifaAllocations[slot.id] = fallbackGroup;
      }
    }
  }
  return globalThis._fifaAllocations[matchNumber] || null;
}

async function fetchMatchPrediction(home, away) {
  try {
    const res = await fetch(`/api/predict?home=${encodeURIComponent(home)}&away=${encodeURIComponent(away)}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// Pulls a predicted scoreline out of whatever shape the prediction API returns.
// Adjust the key names here if your API uses different field names.
function extractScore(prediction) {
  if (!prediction) return null;
  const home = prediction.home_goals ?? prediction.homeGoals ?? prediction.home_score ??
    prediction.homeScore ?? prediction.score?.home ?? prediction.predicted_home_goals ?? null;
  const away = prediction.away_goals ?? prediction.awayGoals ?? prediction.away_score ??
    prediction.awayScore ?? prediction.score?.away ?? prediction.predicted_away_goals ?? null;
  if (home === null || away === null) return null;
  return { home, away };
}

async function resolveSource(matchNumber, source, groupsMap, qualifiedThirdPlaceGroups, thirdPlaceRanking) {
  if (!source) return { title: "TBD", meta: "", resolved: false };
  if (source.type === "group") {
    const rows = groupsMap[source.group] || [];
    const matchedRow = rows.find(r => Number(r.position) === source.position);
    if (matchedRow) return { title: teamNameForRow(matchedRow), meta: `${source.position}º Grp ${source.group}`, resolved: true };
    return { title: `TBD (${source.position}º ${source.group})`, meta: "Awaiting Standings", resolved: false };
  }
  if (source.type === "third_place") {
    const assignedGroup = resolveThirdPlaceMatches(matchNumber, source.groups, qualifiedThirdPlaceGroups);
    if (assignedGroup) {
      const rankedRow = thirdPlaceRanking.find(r => r.groupName === assignedGroup);
      if (rankedRow) return { title: teamNameForRow(rankedRow), meta: `3rd Grp ${assignedGroup}`, resolved: true };
    }
    return { title: "TBD (3rd)", meta: "Wildcard Node", resolved: false };
  }
  if (source.type === "winner") {
    const advanced = simulatedWinnersCache[source.matchNumber];
    if (advanced) return { title: advanced, meta: `Winner M${source.matchNumber}`, resolved: true };
    return { title: `Winner M${source.matchNumber}`, meta: "Pending", resolved: false };
  }
  if (source.type === "loser") {
    const eliminated = simulatedLosersCache[source.matchNumber];
    if (eliminated) return { title: eliminated, meta: `Loser M${source.matchNumber}`, resolved: true };
    return { title: `Loser M${source.matchNumber}`, meta: "Pending", resolved: false };
  }
  return { title: "TBD", meta: "", resolved: false };
}

function createCardDom(slot, home, away) {
  const winner = simulatedWinnersCache[slot.matchNumber];
  const score = simulatedScoresCache[slot.matchNumber];
  const card = document.createElement("div");
  card.className = "bracket-card-node";
  card.dataset.match = String(slot.matchNumber);

  const scoreLabel = score ? `${escapeHtml(score.home)} : ${escapeHtml(score.away)}` : "vs";

  card.innerHTML = `
    <div class="card-head">
      <span>Match ${slot.matchNumber}</span>
      <span class="card-stage">${slot.stage}</span>
    </div>
    <div class="card-body">
      <div class="team-row ${winner && winner === home.title ? "team-winner" : ""}">
        <span class="team-name">${escapeHtml(home.title)}</span>
        <span class="team-meta">${escapeHtml(home.meta)}</span>
      </div>
      <div class="score-row">${scoreLabel}</div>
      <div class="team-row ${winner && winner === away.title ? "team-winner" : ""}">
        <span class="team-name">${escapeHtml(away.title)}</span>
        <span class="team-meta">${escapeHtml(away.meta)}</span>
      </div>
    </div>
  `;
  return card;
}

function drawConnectors() {
  const wrapper = document.getElementById("unifiedBracketTree");
  const svg = document.getElementById("connectorSvg");
  if (!wrapper || !svg) return;

  const wrapperRect = wrapper.getBoundingClientRect();
  svg.setAttribute("width", wrapper.offsetWidth);
  svg.setAttribute("height", wrapper.offsetHeight);
  svg.setAttribute("viewBox", `0 0 ${wrapper.offsetWidth} ${wrapper.offsetHeight}`);
  svg.innerHTML = "";

  const ns = "http://www.w3.org/2000/svg";

  for (const slot of masterBracketTrack) {
    const targetEl = wrapper.querySelector(`[data-match="${slot.matchNumber}"]`);
    if (!targetEl) continue;
    const targetRect = targetEl.getBoundingClientRect();
    const x2 = targetRect.left - wrapperRect.left;
    const y2 = targetRect.top - wrapperRect.top + targetRect.height / 2;

    for (const side of ["home", "away"]) {
      const source = slot[side];
      if (source?.type !== "winner" && source?.type !== "loser") continue;
      const sourceEl = wrapper.querySelector(`[data-match="${source.matchNumber}"]`);
      if (!sourceEl) continue;
      const sourceRect = sourceEl.getBoundingClientRect();
      const x1 = sourceRect.right - wrapperRect.left;
      const y1 = sourceRect.top - wrapperRect.top + sourceRect.height / 2;
      const midX = x1 + (x2 - x1) / 2;

      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", `M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`);
      path.setAttribute("class", source.type === "loser" ? "bracket-connector bracket-connector-bronze" : "bracket-connector");
      svg.appendChild(path);
    }
  }
}

let resizeRaf = null;
window.addEventListener("resize", () => {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(drawConnectors);
});

async function loadData() {
  const response = await fetch("/api/standings");
  const payload = await response.json();
  const standings = payload.standings || [];

  const groupsMap = {};
  for (const tableObj of standings) {
    const cleanGroupName = (tableObj.group || "").replace("GROUP_", "") || "Unknown";
    groupsMap[cleanGroupName] = (tableObj.table || []).map(r => ({ ...r, groupName: cleanGroupName }));
    groupsMap[cleanGroupName].sort(compareStandings);
  }

  const thirdPlaceRanking = buildThirdPlaceRanking(standings);
  const qualifiedThirdPlaceGroups = new Set(thirdPlaceRanking.slice(0, 8).map(r => r.groupName));

  for (const k in simulatedWinnersCache) delete simulatedWinnersCache[k];
  for (const k in simulatedLosersCache) delete simulatedLosersCache[k];
  for (const k in simulatedScoresCache) delete simulatedScoresCache[k];
  globalThis._fifaAllocations = null;

  Object.values(STAGE_COLUMNS).forEach(col => {
    const container = document.getElementById(col.id);
    if (container) container.innerHTML = "";
  });

  // Process stage by stage (R32 -> R16 -> QF -> SF -> GF) so winners are always
  // resolved before the round that depends on them, but render each stage in
  // bracket (in-order) sequence so parents line up visually with their children.
  for (const stage of STAGE_SEQUENCE) {
    for (const matchNumber of orderForStage(stage)) {
      const slot = slotsByNumber[matchNumber];
      const home = await resolveSource(slot.matchNumber, slot.home, groupsMap, qualifiedThirdPlaceGroups, thirdPlaceRanking);
      const away = await resolveSource(slot.matchNumber, slot.away, groupsMap, qualifiedThirdPlaceGroups, thirdPlaceRanking);

      if (home.resolved && away.resolved) {
        const prediction = await fetchMatchPrediction(home.title, away.title);
        if (prediction) {
          const winnerIsHome = prediction.absolute_winner === "home";
          simulatedWinnersCache[slot.matchNumber] = winnerIsHome ? home.title : away.title;
          simulatedLosersCache[slot.matchNumber] = winnerIsHome ? away.title : home.title;
          const score = extractScore(prediction);
          if (score) simulatedScoresCache[slot.matchNumber] = score;
        }
      }

      const cardDom = createCardDom(slot, home, away);
      const destinationColumn = document.getElementById(STAGE_COLUMNS[stage].id);
      if (destinationColumn) destinationColumn.appendChild(cardDom);
    }
  }

  statusText.textContent = "Bracket updated with live standings and score predictions.";

  // Wait for layout to settle before measuring positions for the connector lines.
  requestAnimationFrame(() => requestAnimationFrame(drawConnectors));
}

async function refreshData() {
  statusText.textContent = "Re-calculating tournament roads…";
  try { await loadData(); } catch (e) { statusText.textContent = `Pipeline fault: ${e.message}`; }
}

if (refreshButton) refreshButton.addEventListener("click", refreshData);
refreshData();