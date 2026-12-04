// Shared helpers for all pages (needs i18n.js loaded first)
const SEV = {};
[1, 2, 3, 4].forEach(n => Object.defineProperty(SEV, n, { enumerable: true, get: () => ({ label: t("sev_" + n), cls: "s" + n }) }));
const WEATHER = {};
["Clear", "Cloudy", "Fog_Haze", "Other", "Rain", "Snow_Ice", "Storm", "Unknown"]
  .forEach(k => Object.defineProperty(WEATHER, k, { enumerable: true, get: () => t("w_" + k) }));

async function api(path, options = {}) {
  const res = await fetch("/api" + path, { headers: { "Content-Type": "application/json" }, ...options });
  if (!res.ok) {
    let msg = t("err_generic");
    try {
      const e = await res.json();
      if (typeof e.detail === "string") msg = e.detail === "Taluka not found." ? t("err_notfound") : e.detail;
      else msg = e.detail.map(d => `${d.loc.slice(1).join(" ")}: ${d.msg}`).join("; ");
    } catch (_) {}
    throw new Error(msg);
  }
  return res.json();
}

const param = name => new URLSearchParams(location.search).get(name);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = s => (s ? new Date(s).toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" }) : t("na"));
const yesNo = v => t(v ? "yes" : "no");
const sevBadge = s => (s ? `<span class="badge ${SEV[s].cls}">${s} ${SEV[s].label}</span>` : `<span class="badge none">${t("badge_none")}</span>`);
const setTitle = key => { document.title = t(key) + " - " + t("brand"); };
function showError(msg) {
  document.getElementById("msg").innerHTML = `<div class="err">${esc(msg)}</div>`;
}

// Day and month names from the server are English; show them in the chosen language
const EN_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const localDay = name => { const i = EN_DAYS.indexOf(name); return i < 0 ? name : new Date(2024, 0, 1 + i).toLocaleDateString(locale(), { weekday: "long" }); };
const localMonth = name => { const i = EN_MONTHS.indexOf(name); return i < 0 ? name : new Date(2024, i, 1).toLocaleDateString(locale(), { month: "long" }); };

// Ask first, then delete a taluka. Returns true if it was deleted.
async function deleteTaluka(id, name) {
  if (!confirm(t("confirm_delete", { name }))) return false;
  try {
    await api("/talukas/" + id, { method: "DELETE" });
    return true;
  } catch (e) {
    showError(t("err_delete") + " " + e.message);
    window.scrollTo(0, 0);
    return false;
  }
}

// ---------- Maps (Leaflet + OpenStreetMap) ----------
const SEV_COLOR = { 1: "#3c8d5a", 2: "#a8820f", 3: "#d9772b", 4: "#b3261e" };
const NONE_COLOR = "#7e8d91";
const hasMapLib = () => typeof L !== "undefined";
function addTiles(map) {
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
}
function mapFailed(boxId) {
  document.getElementById(boxId).innerHTML = `<p class="empty">${t("map_fail")}</p>`;
}

let _map, _layer;
function popupHtml(x) {
  return `<div class="pop"><strong>${esc(x.name)}</strong><br>${esc(x.district)}<br>
    ${sevBadge(x.last_severity)}<br>
    ${t("lbl_amb")}: ${x.ambulances} &nbsp; ${t("lbl_beds")}: ${x.trauma_beds}<br>
    <a href="view.html?id=${x.taluka_id}">${t("btn_view")}</a> &middot;
    <a href="analysis.html?id=${x.taluka_id}">${t("btn_run")}</a></div>`;
}
// Draw all talukas on the dashboard map; colour = severity at last analysis
function drawTalukaMap(list) {
  if (!hasMapLib()) return mapFailed("map");
  if (!_map) { _map = L.map("map"); addTiles(_map); _layer = L.layerGroup().addTo(_map); }
  _layer.clearLayers();
  const pts = [];
  list.forEach(x => {
    if (x.start_lat == null || x.start_lng == null) return;
    const lat = Number(x.start_lat), lng = Number(x.start_lng);
    if (!isFinite(lat) || !isFinite(lng)) return;
    L.circleMarker([lat, lng], {
      radius: 11, color: "#ffffff", weight: 2, fillOpacity: 0.95,
      fillColor: x.last_severity ? SEV_COLOR[x.last_severity] : NONE_COLOR,
    }).bindPopup(popupHtml(x)).bindTooltip(esc(x.name)).addTo(_layer);
    pts.push([lat, lng]);
  });
  if (pts.length) _map.fitBounds(pts, { padding: [40, 40], maxZoom: 12 });
  else _map.setView([20.59, 78.96], 4);
  document.getElementById("legend").innerHTML =
    [1, 2, 3, 4].map(n => `<span><i style="background:${SEV_COLOR[n]}"></i>${n} ${t("sev_" + n)}</span>`).join("") +
    `<span><i style="background:${NONE_COLOR}"></i>${t("badge_none")}</span>`;
}
// One marker on the view page
function drawSingleMap(lat, lng) {
  if (!hasMapLib()) return mapFailed("map");
  const map = L.map("map").setView([Number(lat), Number(lng)], 11);
  addTiles(map);
  L.circleMarker([Number(lat), Number(lng)], { radius: 11, color: "#ffffff", weight: 2, fillColor: "#0f5c63", fillOpacity: 0.95 }).addTo(map);
}
