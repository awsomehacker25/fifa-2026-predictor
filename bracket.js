const masterBracketTrack = [
  // --- ROUND OF 32: LEFT BRANCH (Matches 73-80) ---
  { matchNumber: 73, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "A", position: 2 }, away: { type: "group", group: "B", position: 2 } },
  { matchNumber: 74, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "E", position: 1 }, away: { type: "third_place", groups: ["A", "B", "C", "D", "F"] } },
  { matchNumber: 75, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "F", position: 1 }, away: { type: "group", group: "C", position: 2 } },
  { matchNumber: 76, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "C", position: 1 }, away: { type: "group", group: "F", position: 2 } },
  { matchNumber: 77, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "I", position: 1 }, away: { type: "third_place", groups: ["C", "D", "F", "G", "H"] } },
  { matchNumber: 78, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "E", position: 2 }, away: { type: "group", group: "I", position: 2 } },
  { matchNumber: 79, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "A", position: 1 }, away: { type: "third_place", groups: ["C", "E", "F", "H", "I"] } },
  { matchNumber: 80, stage: "R32", side: "left", containerId: "r32Left", home: { type: "group", group: "L", position: 1 }, away: { type: "third_place", groups: ["E", "H", "I", "J", "K"] } },

  // --- ROUND OF 32: RIGHT BRANCH (Matches 81-88) ---
  { matchNumber: 81, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "D", position: 1 }, away: { type: "third_place", groups: ["B", "E", "F", "I", "J"] } },
  { matchNumber: 82, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "G", position: 1 }, away: { type: "third_place", groups: ["A", "E", "H", "I", "J"] } },
  { matchNumber: 83, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "K", position: 2 }, away: { type: "group", group: "L", position: 2 } },
  { matchNumber: 84, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "H", position: 1 }, away: { type: "group", group: "J", position: 2 } },
  { matchNumber: 85, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "B", position: 1 }, away: { type: "third_place", groups: ["E", "F", "G", "I", "J"] } },
  { matchNumber: 86, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "J", position: 1 }, away: { type: "group", group: "H", position: 2 } },
  { matchNumber: 87, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "K", position: 1 }, away: { type: "third_place", groups: ["D", "E", "I", "J", "L"] } },
  { matchNumber: 88, stage: "R32", side: "right", containerId: "r32Right", home: { type: "group", group: "D", position: 2 }, away: { type: "group", group: "G", position: 2 } },

  // --- ROUND OF 16: LEFT (Matches 89-92) ---
  { matchNumber: 89, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 74 }, away: { type: "winner", matchNumber: 77 } },
  { matchNumber: 90, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 73 }, away: { type: "winner", matchNumber: 75 } },
  { matchNumber: 91, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 76 }, away: { type: "winner", matchNumber: 78 } },
  { matchNumber: 92, stage: "R16", side: "left", containerId: "r16Left", home: { type: "winner", matchNumber: 79 }, away: { type: "winner", matchNumber: 80 } },

  // --- ROUND OF 16: RIGHT (Matches 93-96) ---
  { matchNumber: 93, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 83 }, away: { type: "winner", matchNumber: 84 } },
  { matchNumber: 94, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 81 }, away: { type: "winner", matchNumber: 82 } },
  { matchNumber: 95, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 86 }, away: { type: "winner", matchNumber: 88 } },
  { matchNumber: 96, stage: "R16", side: "right", containerId: "r16Right", home: { type: "winner", matchNumber: 85 }, away: { type: "winner", matchNumber: 87 } },

  // --- QUARTER FINALS: LEFT (Matches 97 & 99) ---
  { matchNumber: 97, stage: "QF", side: "left", containerId: "qfLeft", home: { type: "winner", matchNumber: 89 }, away: { type: "winner", matchNumber: 90 } },
  { matchNumber: 99, stage: "QF", side: "left", containerId: "qfLeft", home: { type: "winner", matchNumber: 91 }, away: { type: "winner", matchNumber: 92 } },

  // --- QUARTER FINALS: RIGHT (Matches 98 & 100) ---
  { matchNumber: 98, stage: "QF", side: "right", containerId: "qfRight", home: { type: "winner", matchNumber: 93 }, away: { type: "winner", matchNumber: 94 } },
  { matchNumber: 100, stage: "QF", side: "right", containerId: "qfRight", home: { type: "winner", matchNumber: 95 }, away: { type: "winner", matchNumber: 96 } },

  // --- SEMI FINALS: LEFT (Match 101) ---
  { matchNumber: 101, stage: "SF", side: "left", containerId: "sfLeft", home: { type: "winner", matchNumber: 97 }, away: { type: "winner", matchNumber: 98 } },

  // --- SEMI FINALS: RIGHT (Match 102) ---
  { matchNumber: 102, stage: "SF", side: "right", containerId: "sfRight", home: { type: "winner", matchNumber: 99 }, away: { type: "winner", matchNumber: 100 } },

  // --- GRAND FINAL: CENTER MILL (Match 104) ---
  { matchNumber: 104, stage: "GF", side: "center", containerId: "gfCenter", home: { type: "winner", matchNumber: 101 }, away: { type: "winner", matchNumber: 102 } }
];

const simulatedWinnersCache = {};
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
  return { title: "TBD", meta: "", resolved: false };
}

function createCardDom(slot, home, away) {
  const winner = simulatedWinnersCache[slot.matchNumber];
  const card = document.createElement("div");
  card.className = "bracket-card-node";
  card.style.cssText = "background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); padding: 12px; border-radius: 8px; font-size: 12px; min-height: 75px; display:flex; flex-direction:column; justify-content:center; box-sizing: border-box; width:100%;";
  
  card.innerHTML = `
    <div style="font-size: 10px; opacity: 0.5; margin-bottom: 4px; display:flex; justify-content:space-between;">
      <span>Match ${slot.matchNumber}</span>
      <span style="color:#10b981; font-weight:600;">${slot.stage}</span>
    </div>
    <div style="display:flex; flex-direction:column; gap:4px;">
      <div style="display:flex; justify-content:space-between; align-items:center; ${winner && winner === home.title ? 'color:#10b981; font-weight:700;' : ''}">
        <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:160px;">${escapeHtml(home.title)}</span>
        <span style="opacity:0.4; font-size:9px;">${escapeHtml(home.meta)}</span>
      </div>
      <div style="border-top: 1px solid rgba(255,255,255,0.05); margin: 2px 0;"></div>
      <div style="display:flex; justify-content:space-between; align-items:center; ${winner && winner === away.title ? 'color:#10b981; font-weight:700;' : ''}">
        <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:160px;">${escapeHtml(away.title)}</span>
        <span style="opacity:0.4; font-size:9px;">${escapeHtml(away.meta)}</span>
      </div>
    </div>
  `;
  return card;
}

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

  // Reset columns and cache
  for (const k in simulatedWinnersCache) delete simulatedWinnersCache[k];
  globalThis._fifaAllocations = null;
  
  ["r32Left", "r16Left", "qfLeft", "sfLeft", "gfCenter", "sfRight", "qfRight", "r16Right", "r32Right"].forEach(id => {
    const container = document.getElementById(id);
    if (container) container.innerHTML = "";
  });

  // Calculate and place items sequentially
  for (const slot of masterBracketTrack) {
    const home = await resolveSource(slot.matchNumber, slot.home, groupsMap, qualifiedThirdPlaceGroups, thirdPlaceRanking);
    const away = await resolveSource(slot.matchNumber, slot.away, groupsMap, qualifiedThirdPlaceGroups, thirdPlaceRanking);

    if (home.resolved && away.resolved) {
      const prediction = await fetchMatchPrediction(home.title, away.title);
      if (prediction) {
        simulatedWinnersCache[slot.matchNumber] = prediction.absolute_winner === "home" ? home.title : away.title;
      }
    }

    const cardDom = createCardDom(slot, home, away);
    const destinationColumn = document.getElementById(slot.containerId);
    if (destinationColumn) {
      destinationColumn.appendChild(cardDom);
    }
  }

  statusText.textContent = "Symmetrical tournament tree updated successfully with dynamic Python ML predictions.";
}

async function refreshData() {
  statusText.textContent = "Re-calculating tournament roads…";
  try { await loadData(); } catch (e) { statusText.textContent = `Pipeline fault: ${e.message}`; }
}

if (refreshButton) refreshButton.addEventListener("click", refreshData);
refreshData();