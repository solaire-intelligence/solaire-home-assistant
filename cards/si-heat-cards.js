/*
 * si-heat-cards — Solaire Intelligence heat pump cards for Home Assistant.
 *
 *   custom:si-heatpump-card   the pool heat pump on its SI Heat Pump board
 *   custom:si-geyser-card     the solar geyser + ITS heat pump on SI Geyser
 *   custom:si-energy-card     solar / house / battery / grid + SI Surplus Scale
 *   custom:si-loads-card      power users ranked by live watts + base load
 *   custom:si-panel-card      any load: header, alerts, rows of controls
 *   custom:si-climate-card    an aircon: setpoint, mode, fan, swing
 *
 * The SI app's HeatScenes (live schematic, chips, status LED, water that
 * moves only while something runs) plus the controls, as Lovelace cards.
 *
 * Install
 *   Settings → Dashboards → ⋮ → Resources → Add resource
 *     URL  https://portal.solaire-intelligence.co.za/ha/si-heat-cards.js
 *     Type JavaScript module
 *
 *   - type: custom:si-heatpump-card
 *     device: si_heat_pump_6194e0        # ESPHome device prefix in HA
 *   - type: custom:si-geyser-card
 *     device: si_geyser_6194e0
 *
 * Any single entity can be overridden: `entities: { inlet: sensor.other }`.
 * Missing entities show "—"; nothing breaks.
 */

const C = {
  water: "#22d3ee", heat: "#fb923c", hot: "#ef4444", on: "#10b981", fault: "#ef4444",
  off: "#52525b", sun: "#fbbf24", air: "#7dd3fc", idle: "#f59e0b", muted: "#71717a",
};
const PAL = {
  dark:  { surf: "#18181b", track: "#27272a", line: "#3f3f46", edge: "#a1a1aa", dim: "#52525b", text: "#e4e4e7",
           sub: "#71717a", chip: "rgba(24,24,27,.86)", chipEdge: "#27272a", panel: "#09090b", panelEdge: "#27272a" },
  light: { surf: "#f4f4f5", track: "#e4e4e7", line: "#d4d4d8", edge: "#71717a", dim: "#a1a1aa", text: "#18181b",
           sub: "#71717a", chip: "rgba(255,255,255,.9)", chipEdge: "#e4e4e7", panel: "#fafafa", panelEdge: "#e4e4e7" },
};

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtC = (n) => (n === null || !Number.isFinite(n) ? "—" : `${Math.round(n)}°C`);

// ── shared SVG pieces ─────────────────────────────────────────
function pipe(d, color, active, paused, { dur = 3, dots = 3, width = 6 } = {}, P) {
  let s = `<path d="${d}" fill="none" stroke="${P.track}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (active) {
    s += `<path d="${d}" fill="none" stroke="${color}" stroke-opacity=".35" stroke-width="${width / 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (!paused) for (let i = 0; i < dots; i++) {
      s += `<circle r="2.4" fill="${color}" style="filter:drop-shadow(0 0 3px ${color})"><animateMotion dur="${dur}s" begin="${(i * (dur / dots) - dur).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`;
    }
  }
  return s;
}
function led(cx, cy, color, lit, pulse) {
  return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${lit ? color : C.off}" style="${lit ? `filter:drop-shadow(0 0 4px ${color})` : ""}">${pulse ? `<animate attributeName="opacity" values="1;.35;1" dur="1.2s" repeatCount="indefinite"/>` : ""}</circle>`;
}
function hpBox(x, y, w, h, fan, spin, warm, ledOn, ledColor, ledPulse, P) {
  const { cx, cy, r } = fan, b = r * 0.78;
  const blades = [0, 120, 240].map((a) =>
    `<path d="M ${cx} ${cy} C ${cx + b * 0.27} ${cy - b * 0.36}, ${cx + b * 0.82} ${cy - b * 0.64}, ${cx + b} ${cy - b * 0.27} C ${cx + b * 0.73} ${cy - b * 0.09}, ${cx + b * 0.36} ${cy + b * 0.09}, ${cx} ${cy} Z" transform="rotate(${a} ${cx} ${cy})"/>`).join("");
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${warm ? `color-mix(in srgb, ${C.heat} 12%, ${P.surf})` : P.surf}" stroke="${P.edge}" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${P.dim}" stroke-width="1.3"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.7}" fill="none" stroke="${P.line}" stroke-width=".8"/>
    <g fill="${warm ? C.heat : C.muted}" fill-opacity="${warm ? 0.75 : 0.45}">${blades}${spin
      ? `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${spin}s" repeatCount="indefinite"/>` : ""}</g>
    <circle cx="${cx}" cy="${cy}" r="3.2" fill="${P.sub}"/>
    ${led(x + w - 9, y + 9, ledColor, ledOn, ledPulse)}`;
}
function chip(pos, label, value, color, lines = []) {
  return `<div class="chip" style="${pos}"><div class="cl">${esc(label)}</div><div class="cv" style="color:${color}">${esc(value)}</div>${
    lines.map((l) => `<div class="cs" style="${l.c ? `color:${l.c}` : ""}">${esc(l.t)}</div>`).join("")}</div>`;
}

const STYLE = (P) => `
  :host { display:block; container-type:inline-size; }
  ha-card { padding:16px; overflow:hidden; }
  .hd { display:flex; align-items:center; gap:12px; }
  .ic { width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .ic ha-icon { --mdc-icon-size:22px; }
  .ttl { flex:1; min-width:0; }
  .hl { font-size:18px; font-weight:700; line-height:1.2; }
  .sb { font-size:12px; color:${P.sub}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .kick { font-size:10px; letter-spacing:.12em; text-transform:uppercase; color:${P.sub}; font-weight:600; }
  .sp { text-align:right; flex-shrink:0; }
  .sp .v { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:14px; color:${P.text}; }
  .scene { position:relative; margin-top:12px; border-radius:16px; border:1px solid ${P.panelEdge}; padding:8px 8px 4px; transition:background .5s, border-color .5s; }
  .scene svg { display:block; width:100%; height:auto; }
  .chip { position:absolute; border-radius:8px; border:1px solid ${P.chipEdge}; background:${P.chip}; backdrop-filter:blur(4px); padding:4px 9px; }
  .cl { font-size:9px; letter-spacing:.14em; text-transform:uppercase; color:${P.sub}; font-weight:600; line-height:1.2; }
  .cv { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-weight:700; font-size:14px; line-height:1.25; }
  .cs { font-size:9px; color:${P.sub}; line-height:1.2; }
  .box { margin-top:12px; border-radius:12px; border:1px solid ${P.panelEdge}; background:${P.panel}; padding:12px; }
  .row { display:flex; align-items:center; justify-content:space-between; gap:12px; }
  .row + .row, .row + .blk, .blk + .row, .blk + .blk { margin-top:12px; }
  .lb { font-size:14px; color:${P.text}; }
  .hint { font-size:12px; color:${P.sub}; }
  .seg { display:flex; gap:4px; border:1px solid ${P.panelEdge}; border-radius:12px; padding:4px; margin-top:8px; }
  .seg button { flex:1; padding:6px 0; border-radius:8px; border:0; background:transparent; color:${P.sub}; font:inherit; font-size:13px; font-weight:500; cursor:pointer; }
  .seg button.sel { background:${P.line}; color:${P.text}; }
  .seg.dis { opacity:.5; pointer-events:none; }
  .btn { white-space:nowrap; flex-shrink:0; padding:8px 12px; border-radius:12px; font:inherit; font-size:12px; font-weight:600; cursor:pointer; border:1px solid ${P.panelEdge}; background:${P.surf}; color:${P.sub}; }
  .btn.go { background:${C.heat}1f; border-color:${C.heat}55; color:${C.heat}; }
  .btn.warn { background:${C.fault}18; border-color:${C.fault}60; color:#f87171; }
  .step { display:flex; align-items:center; gap:8px; }
  .step button { width:32px; height:32px; border-radius:8px; border:1px solid ${P.line}; background:${P.surf}; color:${P.text}; font-size:16px; font-weight:700; cursor:pointer; }
  .step .v { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:14px; color:${P.text}; min-width:56px; text-align:center; }
  .reason { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:12px; color:${P.sub}; margin-top:6px; }
  .fault { margin-top:12px; border-radius:12px; border:1px solid ${C.fault}66; background:${C.fault}1a; color:#fca5a5; padding:8px 12px; font-size:12px; font-weight:600; }
  .cop { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; }
  .copv { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:30px; font-weight:700; line-height:1; }
  .stats { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-top:10px; }
  .stat { border:1px solid ${P.panelEdge}; border-radius:8px; padding:6px 4px; text-align:center; background:${P.surf}; }
  .stat .v { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:13px; color:${P.text}; }
  .stat .l { font-size:11px; color:${P.sub}; }
  .det { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; color:${P.sub}; margin-top:8px; }
  .click { cursor:pointer; }
  @container (max-width: 400px) {
    .chip { padding:2px 6px; border-radius:6px; }
    .cv { font-size:11px; }
    .cl, .cs { font-size:8px; letter-spacing:.08em; }
    .scene { padding:4px 4px 2px; }
    .copv { font-size:26px; }
  }
`;

class SiBase extends HTMLElement {
  setConfig(config) {
    if (!config.device) throw new Error("Set `device:` to the ESPHome device prefix, e.g. si_heat_pump_6194e0");
    this._cfg = config;
    this._ui = { confirmOff: false };
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => this._click(e));
    }
    this._sig = null;
    this._render();
  }
  set hass(h) {
    this._hass = h;
    const s = this._signature();
    if (s !== this._sig) { this._sig = s; this._render(); }
  }
  _id(key) { return this._cfg.entities?.[key] ?? this.constructor.ENT[key].replace("@", this._cfg.device); }
  _s(key) { return this._hass?.states?.[this._id(key)]; }
  _st(key) { return this._s(key)?.state; }
  _n(key) { const v = Number(this._st(key)); return this._st(key) == null || this._st(key) === "" || !Number.isFinite(v) ? null : v; }
  _b(key) { const s = this._st(key); return s === "on" ? true : s === "off" ? false : null; }
  _txt(key) { const s = this._st(key); return s == null || s === "unknown" || s === "unavailable" ? null : s; }
  _pal() { return this._hass?.themes?.darkMode === false ? PAL.light : PAL.dark; }
  _call(d, s, data) { return this._hass.callService(d, s, data); }
  _more(key) { this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._id(key) }, bubbles: true, composed: true })); }
  _signature() { return this.constructor.SIG.map((k) => this._st(k)).join("|") + (this._hass?.themes?.darkMode ? "d" : "l") + JSON.stringify(this._ui); }
  getCardSize() { return 8; }
}

// ═══════════════════════════════════════════════════════════════
// Pool heat pump
// ═══════════════════════════════════════════════════════════════
class SiHeatpumpCard extends SiBase {
  static ENT = {
    inlet: "sensor.@_water_inlet", outlet: "sensor.@_water_outlet", air: "sensor.@_ambient_air",
    power: "sensor.@_heat_pump_input_power", fan: "sensor.@_fan_stage", faults: "sensor.@_fault_codes",
    reason: "sensor.@_stage_reason", mode: "select.@_power_mode", control: "select.@_control_mode",
    setpoint: "number.@_heating_setpoint", on: "switch.@_heat_pump_power",
    cop: "sensor.@_hourly_cop", rise: "sensor.@_hourly_pool_rise", heat: "sensor.@_hourly_heat_delivered",
    elec: "sensor.@_hourly_energy_used", detail: "sensor.@_hourly_cop_detail",
  };
  static SIG = ["inlet", "outlet", "air", "fan", "faults", "reason", "mode", "control", "setpoint", "on", "cop", "detail", "rise", "heat", "elec"];
  static getStubConfig() { return { device: "si_heat_pump_6194e0" }; }
  _signature() {
    const w = this._n("power");
    return super._signature() + "|" + (w === null ? "x" : Math.round(w / 50)) + "|" + this._st("power");
  }

  _click(e) {
    const el = e.target.closest("[data-act]");
    if (!el || !this._hass) return;
    const a = el.dataset.act, v = el.dataset.v;
    if (a === "power") {
      if (this._b("on")) {
        if (!this._ui.confirmOff) {
          this._ui.confirmOff = true; this._render();
          clearTimeout(this._t); this._t = setTimeout(() => { this._ui.confirmOff = false; this._render(); }, 4000);
          return;
        }
        this._ui.confirmOff = false;
        this._call("switch", "turn_off", { entity_id: this._id("on") });
      } else this._call("switch", "turn_on", { entity_id: this._id("on") });
      this._render();
    } else if (a === "control") this._call("select", "select_option", { entity_id: this._id("control"), option: v });
    else if (a === "mode") this._call("select", "select_option", { entity_id: this._id("mode"), option: v });
    else if (a === "sp") {
      const s = this._s("setpoint"); if (!s) return;
      const at = s.attributes ?? {}, step = at.step ?? 1;
      const nv = Math.min(at.max ?? 40, Math.max(at.min ?? 18, Number(s.state) + Number(v) * step));
      this._call("number", "set_value", { entity_id: this._id("setpoint"), value: nv });
    } else if (a === "more") this._more(v);
  }

  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal();
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}</style><ha-card><div class="hint">Loading…</div></ha-card>`; return; }
    const offline = this._st("power") === "unavailable" || this._st("power") == null;
    const inlet = this._n("inlet"), outlet = this._n("outlet"), air = this._n("air"), watts = this._n("power");
    const setpoint = this._n("setpoint"), on = this._b("on"), mode = this._txt("mode"), control = this._txt("control");
    const fan = this._txt("fan"), reason = this._txt("reason");
    const faultsRaw = this._txt("faults");
    const faults = faultsRaw && faultsRaw !== "None" ? faultsRaw.split(/\s+/) : [];
    const running = !offline && (watts ?? 0) > 250;
    const fault = faults.length > 0;
    const col = fault ? C.fault : running ? C.heat : C.muted;
    const stageName = mode === "Smart (Normal)" ? "Smart" : mode;
    const headline = offline ? "Offline" : on === false ? "Switched off" : running ? (stageName ?? "Running") : "Standing by";
    const sub = offline ? "No power to the heat pump"
      : running && watts !== null ? `${(watts / 1000).toFixed(2)} kW from the house`
      : setpoint !== null && inlet !== null && inlet >= setpoint ? `Pool at setpoint (${setpoint}°)` : "Compressor idle";

    // ── scene ──
    const W = 440, H = 210, G = 176, paused = offline;
    const IN = "M 104 160 L 128 160 L 128 142 L 160 142", OUT = "M 300 142 L 330 142 L 330 192 L 46 192 L 46 172";
    const spin = !running ? null : fan === "High" ? 0.7 : fan === "Mid" ? 1.2 : fan === "Low" ? 2.2 : 1.4;
    const airWaves = running ? [78, 96, 114].map((yy, i) =>
      `<path d="M 306 ${yy} q 10 -5 20 0 t 20 0" fill="none" stroke="${C.air}" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0"><animate attributeName="stroke-opacity" values="0;.7;0" dur="2.4s" begin="${i * 0.8}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0; 18 0" dur="2.4s" begin="${i * 0.8}s" repeatCount="indefinite"/></path>`).join("") : "";
    const fins = Array.from({ length: 16 }, (_, i) => 170 + i * 8).map((x) => `<line x1="${x}" y1="156" x2="${x}" y2="168"/>`).join("");
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pool heat pump ${esc(headline)}">
      <defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${C.water}" stop-opacity="${running ? 0.34 : 0.2}"/><stop offset="100%" stop-color="#2563eb" stop-opacity="${running ? 0.42 : 0.28}"/></linearGradient></defs>
      <line x1="0" y1="${G}" x2="${W}" y2="${G}" stroke="${P.line}" stroke-width="1.5"/>
      <path d="M 14 ${G} L 16 200 Q 17 206 24 206 L 104 206 Q 111 206 112 200 L 114 ${G} Z" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.3"/>
      <path d="M 15 ${G + 4} L 16.5 200 Q 17.5 205 24 205 L 104 205 Q 110.5 205 111.5 200 L 113 ${G + 4} Z" fill="url(#w)"/>
      <path d="M 16 ${G + 4} q 8 -3 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="${C.water}" stroke-opacity=".6" stroke-width="1.2">${running
        ? `<animateTransform attributeName="transform" type="translate" values="0 0; -16 0; 0 0" dur="4s" repeatCount="indefinite"/>` : ""}</path>
      ${running ? `<circle cx="46" cy="186" r="9" fill="${C.heat}" fill-opacity=".25" style="filter:blur(3px)"><animate attributeName="fill-opacity" values=".15;.35;.15" dur="2.4s" repeatCount="indefinite"/></circle>` : ""}
      ${pipe(IN, C.water, running, paused, { dur: 2.2 }, P)}
      ${pipe(OUT, C.heat, running, paused, { dur: 4.2, dots: 4 }, P)}
      ${airWaves}
      ${hpBox(160, 52, 140, G - 52, { cx: 230, cy: 108, r: 38 }, spin, running, fault || running || on === true, fault ? C.fault : running ? C.on : C.idle, fault, P)}
      <g stroke="${P.dim}" stroke-width="1" stroke-linecap="round">${fins}</g>
    </svg>`;
    const chips =
      chip("left:4px;top:4px", "Pool in", fmtC(inlet), C.water) +
      chip("right:4px;top:4px", "Back to pool", fmtC(outlet), running ? C.heat : C.muted,
        running && inlet !== null && outlet !== null ? [{ t: `+${(outlet - inlet).toFixed(1)}°`, c: C.heat }] : []) +
      chip("right:4px;bottom:22%", "Heat pump", running && watts !== null ? `${(watts / 1000).toFixed(2)} kW` : "—", running ? C.heat : C.muted,
        [{ t: headline, c: fault ? "#f87171" : running ? C.heat : P.sub }]) +
      chip("left:4px;top:34%", running && fan && fan !== "Off" ? "Air at coil" : "Air", fmtC(air), C.air);

    // ── COP ──
    const cop = this._n("cop"), rise = this._n("rise"), heat = this._n("heat"), elec = this._n("elec"), detail = this._txt("detail");
    const hour = detail?.match(/^(\d\d:\d\d-\d\d:\d\d)/)?.[1];
    const copCol = cop === null ? C.muted : cop >= 5 ? "#22c55e" : cop >= 3.5 ? C.heat : C.fault;

    // ── controls ──
    const MODES = [["Solar", "Solar"], ["Manual", "Manual"], ["Smart (hold temp)", "Hold temp"]];
    const STAGES = [["Super Silence", "Super silent"], ["Silence", "Silent"], ["Turbo", "Turbo"]];
    const seg = (act, opts, cur, dis) => `<div class="seg ${dis ? "dis" : ""}">${opts.map(([v, l]) =>
      `<button class="${cur === v ? "sel" : ""}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`).join("")}</div>`;
    const can = !offline;

    this.shadowRoot.innerHTML = `<style>${STYLE(P)}</style><ha-card>
      <div class="hd">
        <div class="ic" style="background:${col}1a;color:${col}"><ha-icon icon="mdi:heat-pump"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(this._cfg.name ?? "Pool heat pump")}</div><div class="hl" style="color:${col}">${esc(headline)}</div><div class="sb">${esc(sub)}</div></div>
        ${setpoint !== null ? `<div class="sp"><div class="kick">Setpoint</div><div class="v">${setpoint}°C</div></div>` : ""}
      </div>
      <div class="scene" style="background:${running ? "#f973160d" : P.surf};border-color:${running ? "#f9731633" : P.panelEdge}">${svg}${chips}</div>
      ${fault ? `<div class="fault">⚠ ${esc(faults.join(" · "))}</div>` : ""}
      <div class="box">
        <div class="cop">
          <div class="click" data-act="more" data-v="cop"><div class="copv" style="color:${copCol}">${cop !== null ? cop.toFixed(2) : "—"}</div>
            <div class="hint" style="margin-top:4px">COP · ${hour ?? (cop !== null ? "last clean hour" : "waiting for a clean hour")}</div></div>
          <div class="hint" style="text-align:right;max-width:55%">Heat into the pool ÷ electricity in, from the pool's rise over a full hour</div>
        </div>
        <div class="stats">
          <div class="stat"><div class="v">${rise !== null ? `${rise >= 0 ? "+" : ""}${rise.toFixed(2)}°/h` : "—"}</div><div class="l">pool rise</div></div>
          <div class="stat"><div class="v">${heat !== null ? `${heat.toFixed(1)} kWh` : "—"}</div><div class="l">heat in</div></div>
          <div class="stat"><div class="v">${elec !== null ? `${elec.toFixed(2)} kWh` : "—"}</div><div class="l">electricity</div></div>
        </div>
        ${detail ? `<div class="det">${esc(detail)}</div>` : ""}
      </div>
      ${this._cfg.controls === false ? "" : `<div class="box" style="${can ? "" : "opacity:.6"}">
        <div class="row">
          <div><div class="lb">Heat pump</div><div class="hint">Soft off — anti-freeze and defrost keep working</div></div>
          <button class="btn ${on ? (this._ui.confirmOff ? "warn" : "") : "go"}" data-act="power" ${!can || on === null ? "disabled" : ""}>${on ? (this._ui.confirmOff ? "Tap to confirm" : "Turn off") : "Turn on"}</button>
        </div>
        <div class="blk"><div class="lb">Who sets the stage</div>${seg("control", MODES, control, !can)}
          ${reason && control !== "Manual" ? `<div class="reason">${esc(reason)}</div>` : ""}</div>
        <div class="blk"><div class="lb">Stage ${mode ? `<span class="hint">· ${esc(mode)}</span>` : ""}</div>${seg("mode", STAGES, mode, !can || control !== "Manual")}</div>
        <div class="row">
          <div class="lb">Pool setpoint</div>
          <div class="step"><button data-act="sp" data-v="-1" ${!can || setpoint === null ? "disabled" : ""}>−</button><span class="v">${setpoint !== null ? `${setpoint}°C` : "—"}</span><button data-act="sp" data-v="1" ${!can || setpoint === null ? "disabled" : ""}>+</button></div>
        </div>
      </div>`}
    </ha-card>`;
  }
}

// ═══════════════════════════════════════════════════════════════
// Solar geyser + ITS heat pump
// ═══════════════════════════════════════════════════════════════
class SiGeyserCard extends SiBase {
  static ENT = {
    tank: "sensor.@_tank_temperature", out: "sensor.@_out_temperature", outside: "sensor.@_outside_air",
    setpoint: "number.@_setpoint", on: "switch.@_heat_pump_power", running: "binary_sensor.@_running",
  };
  static SIG = ["tank", "out", "outside", "setpoint", "on", "running"];
  _signature() { return super._signature() + "|" + this._hass?.states?.["sun.sun"]?.state; }
  static getStubConfig() { return { device: "si_geyser_6194e0" }; }

  _click(e) {
    const el = e.target.closest("[data-act]");
    if (!el || !this._hass) return;
    const a = el.dataset.act, v = el.dataset.v;
    if (a === "power") this._call("switch", this._b("on") ? "turn_off" : "turn_on", { entity_id: this._id("on") });
    else if (a === "sp") {
      const s = this._s("setpoint"); if (!s) return;
      const at = s.attributes ?? {}, step = at.step ?? 1;
      const nv = Math.min(at.max ?? 75, Math.max(at.min ?? 30, Number(s.state) + Number(v) * step));
      this._call("number", "set_value", { entity_id: this._id("setpoint"), value: nv });
    } else if (a === "more") this._more(v);
  }

  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal();
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}</style><ha-card><div class="hint">Loading…</div></ha-card>`; return; }
    const offline = this._st("tank") === "unavailable" || this._st("tank") == null;
    const tank = this._n("tank"), out = this._n("out"), outside = this._n("outside"), setpoint = this._n("setpoint");
    const on = this._b("on");
    const running = this._b("running") === true;     // no register for this yet — moves only when it exists
    const hpOn = !offline && on === true && running;
    const atTemp = !offline && !hpOn && tank !== null && setpoint !== null && tank >= setpoint;
    // After sunset the tank is just holding heat — no sun, no "solar has it".
    const night = this._hass.states["sun.sun"] ? this._hass.states["sun.sun"].state === "below_horizon" : (new Date().getHours() < 6 || new Date().getHours() >= 19);
    const solar = atTemp && !night;
    const tankCol = tank === null ? C.off : tank >= 55 ? C.hot : tank >= 45 ? C.heat : tank >= 35 ? C.sun : C.water;
    const headline = offline ? "Offline" : on === false ? "Heat pump off" : hpOn ? "Heating" : solar ? "Solar has it" : atTemp ? "At temperature" : "Standing by";
    const sub = offline ? "No data from the geyser"
      : on === false ? "Solar only — the heat pump won't top up"
      : atTemp ? `Tank above target (${Math.round(setpoint)}°C)` : setpoint !== null ? `Heat pump tops up below ${Math.round(setpoint)}°C` : "";
    const col = offline ? C.muted : hpOn ? C.heat : solar ? C.sun : on === false ? C.muted : C.on;
    const sky = night
      ? `<g opacity=".85"><circle cx="226" cy="30" r="11" fill="#e4e4e7" fill-opacity=".85"/><circle cx="231" cy="26" r="10" fill="${P.surf}"/>${[[196, 18], [252, 44], [268, 16], [182, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${P.edge}" fill-opacity=".7"/>`).join("")}</g>`
      : `<g opacity="${solar ? 1 : 0.35}"><circle cx="226" cy="30" r="22" fill="url(#s)">${solar && !offline ? `<animate attributeName="r" values="19;24;19" dur="4s" repeatCount="indefinite"/>` : ""}</circle><circle cx="226" cy="30" r="8" fill="${C.sun}"/></g>`;

    // ── scene ──
    const W = 440, H = 262, G = 216, paused = offline;
    const T = { x: 40, y: 70, w: 230, h: 34 }, CO = { x: 52, y: 118, w: 206, h: 78 };
    const HPB = { x: 316, y: 134, w: 104, h: G - 134 };
    const tubes = Array.from({ length: 13 }, (_, i) => CO.x + 10 + i * 15.5);
    const coilY = T.y + T.h / 2;
    let coil = `M ${T.x + 24} ${coilY}`;
    for (let x = T.x + 24, up = true; x < T.x + T.w - 34; x += 12, up = !up) coil += ` q 6 ${up ? -10 : 10} 12 0`;
    const COLD = `M ${T.x + T.w - 14} ${T.y + T.h} L ${T.x + T.w - 14} ${T.y + T.h + 7} L 340 ${T.y + T.h + 7} L 340 ${HPB.y}`;
    const HOT = `M 396 ${HPB.y} L 396 ${T.y + 11} L ${T.x + T.w} ${T.y + 11}`;
    const risers = [T.x + 40, T.x + 115, T.x + 190].map((x) => `M ${x} ${CO.y + 4} L ${x} ${T.y + T.h - 2}`);
    const tubeSvg = tubes.map((x, i) => `<rect x="${x - 4.5}" y="${CO.y + 6}" width="9" height="${CO.h - 10}" rx="4.5" fill="none" stroke="${P.dim}" stroke-width="1"/>
      <line x1="${x}" y1="${CO.y + 10}" x2="${x}" y2="${CO.y + CO.h - 8}" stroke="${solar ? C.heat : C.off}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="${solar ? 0.9 : 0.6}"/>
      ${solar && !paused ? `<rect x="${x - 3.5}" y="${CO.y + 8}" width="7" height="14" rx="3.5" fill="#fff" fill-opacity="0"><animate attributeName="fill-opacity" values="0;.35;0" dur="3.2s" begin="${(i * 0.21).toFixed(2)}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0; 0 ${CO.h - 26}" dur="3.2s" begin="${(i * 0.21).toFixed(2)}s" repeatCount="indefinite"/></rect>` : ""}`).join("");
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Solar geyser, tank ${tank === null ? "unknown" : Math.round(tank) + " degrees"}">
      <defs>
        <linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tankCol}" stop-opacity=".8"/><stop offset="100%" stop-color="${tankCol}" stop-opacity=".3"/></linearGradient>
        <linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${solar ? C.heat : "#3f3f46"}" stop-opacity="${solar ? 0.5 : 0.35}"/><stop offset="100%" stop-color="${solar ? C.sun : "#27272a"}" stop-opacity="${solar ? 0.2 : 0.3}"/></linearGradient>
        <radialGradient id="s"><stop offset="0%" stop-color="${C.sun}" stop-opacity=".9"/><stop offset="60%" stop-color="${C.sun}" stop-opacity=".25"/><stop offset="100%" stop-color="${C.sun}" stop-opacity="0"/></radialGradient>
      </defs>
      ${sky}
      <line x1="0" y1="${G}" x2="${W}" y2="${G}" stroke="${P.line}" stroke-width="1.5"/>
      <g stroke="${P.dim}" stroke-width="1.5" stroke-linecap="round"><line x1="${CO.x + 14}" y1="${CO.y + CO.h}" x2="${CO.x + 8}" y2="${G}"/><line x1="${CO.x + CO.w - 14}" y1="${CO.y + CO.h}" x2="${CO.x + CO.w - 8}" y2="${G}"/></g>
      <rect x="${CO.x}" y="${CO.y}" width="${CO.w}" height="${CO.h}" rx="4" fill="url(#c)" stroke="${P.edge}" stroke-width="1.4"/>
      <rect x="${CO.x - 2}" y="${CO.y - 3}" width="${CO.w + 4}" height="8" rx="3" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.2"/>
      ${tubeSvg}
      ${risers.map((d) => pipe(d, C.heat, solar, paused, { dur: 1.6, dots: 2, width: 5 }, P)).join("")}
      <rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="${T.h / 2}" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.5"/>
      <rect x="${T.x + 3}" y="${T.y + 3}" width="${T.w - 6}" height="${T.h - 6}" rx="${(T.h - 6) / 2}" fill="url(#t)"/>
      <ellipse cx="${T.x + T.h / 2}" cy="${T.y + T.h / 2}" rx="6" ry="${T.h / 2 - 2}" fill="none" stroke="${P.line}" stroke-width="1"/>
      <path d="${coil}" fill="none" stroke="${hpOn ? C.heat : C.muted}" stroke-width="2" stroke-linecap="round" stroke-opacity="${hpOn ? 0.95 : 0.55}" style="${hpOn ? `filter:drop-shadow(0 0 3px ${C.heat})` : ""}"/>
      ${hpOn && !paused ? `<circle r="2.2" fill="#fff" style="filter:drop-shadow(0 0 3px ${C.heat})"><animateMotion dur="3.6s" repeatCount="indefinite" path="${coil}"/></circle>` : ""}
      <line x1="${T.x + 26}" y1="${T.y + 7}" x2="${T.x + T.w - 26}" y2="${T.y + 7}" stroke="#fff" stroke-opacity=".12" stroke-width="3" stroke-linecap="round"/>
      <g stroke="${P.dim}" stroke-width="1.4" stroke-linecap="round"><line x1="${T.x + 20}" y1="${T.y + T.h}" x2="${T.x + 20}" y2="${CO.y - 3}"/><line x1="${T.x + T.w - 20}" y1="${T.y + T.h}" x2="${T.x + T.w - 20}" y2="${CO.y - 3}"/></g>
      ${pipe(COLD, C.water, hpOn, paused, { dur: 3 }, P)}
      ${pipe(HOT, C.heat, hpOn, paused, { dur: 3.4 }, P)}
      ${hpBox(HPB.x, HPB.y, HPB.w, HPB.h, { cx: 368, cy: 176, r: 27 }, hpOn && !paused ? 1.6 : null, hpOn, hpOn || on === true, hpOn ? C.on : C.idle, false, P)}
    </svg>`;
    const chips =
      chip("left:4px;top:4px", "Tank", fmtC(tank), tankCol, setpoint !== null ? [{ t: `target ${Math.round(setpoint)}°C` }] : []) +
      chip("right:4px;top:4px", "Heat pump", offline ? "Offline" : on === null ? "—" : !on ? "Off" : hpOn ? "Heating" : "Standby", hpOn ? C.heat : C.muted,
        on && !hpOn && atTemp ? [{ t: "tank above target" }] : []) +
      chip("left:4px;bottom:4px", "Out", fmtC(out), "#a1a1aa", solar ? [{ t: "solar has it covered", c: C.sun }] : []) +
      chip("right:4px;bottom:4px", "Outside", fmtC(outside), C.air);

    const can = !offline;
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}</style><ha-card>
      <div class="hd">
        <div class="ic" style="background:${col}1a;color:${col}"><ha-icon icon="mdi:water-boiler"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(this._cfg.name ?? "Geyser")}</div><div class="hl" style="color:${col}">${esc(headline)}</div><div class="sb">${esc(sub)}</div></div>
        ${tank !== null ? `<div class="sp click" data-act="more" data-v="tank"><div class="kick">Tank</div><div class="v" style="color:${tankCol}">${Math.round(tank)}°C</div></div>` : ""}
      </div>
      <div class="scene" style="background:${hpOn ? "#f973160d" : solar ? "#fbbf240a" : P.surf};border-color:${hpOn ? "#f9731633" : solar ? "#fbbf2433" : P.panelEdge}">${svg}${chips}</div>
      ${this._cfg.controls === false ? "" : `<div class="box" style="${can ? "" : "opacity:.6"}">
        <div class="row">
          <div><div class="lb">Heat pump</div><div class="hint">Off = the sun does it all</div></div>
          <button class="btn ${on ? "" : "go"}" data-act="power" ${!can || on === null ? "disabled" : ""}>${on ? "Turn off" : "Turn on"}</button>
        </div>
        <div class="row">
          <div><div class="lb">Target</div><div class="hint">The heat pump tops up below this</div></div>
          <div class="step"><button data-act="sp" data-v="-1" ${!can || setpoint === null ? "disabled" : ""}>−</button><span class="v">${setpoint !== null ? `${Math.round(setpoint)}°C` : "—"}</span><button data-act="sp" data-v="1" ${!can || setpoint === null ? "disabled" : ""}>+</button></div>
        </div>
      </div>`}
    </ha-card>`;
  }
}


// ═══════════════════════════════════════════════════════════════
// Shared row renderer for the generic SI cards
// ═══════════════════════════════════════════════════════════════
const EXTRA_STYLE = (P) => `
  .rows .r { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:34px; }
  .rows .r + .r { border-top:1px solid ${P.panelEdge}; }
  .rn { font-size:14px; color:${P.text}; cursor:pointer; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .rn small { display:block; font-size:11px; color:${P.sub}; white-space:normal; }
  .rv { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:13px; color:${P.text}; text-align:right; flex-shrink:0; max-width:60%; }
  .rv.txt { font-family:inherit; font-size:12px; color:${P.sub}; white-space:normal; }
  .pill { padding:5px 12px; border-radius:999px; font:inherit; font-size:12px; font-weight:600; cursor:pointer; border:1px solid ${P.line}; background:${P.surf}; color:${P.sub}; white-space:nowrap; }
  .pill.on { color:#fff; }
  .pill.tm { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; color:${P.text}; }
  .pill:disabled { opacity:.45; cursor:default; }
  .pills { display:flex; gap:4px; flex-wrap:wrap; justify-content:flex-end; }
  .sel2 { font:inherit; font-size:12px; padding:5px 8px; border-radius:8px; border:1px solid ${P.line}; background:${P.surf}; color:${P.text}; }
  .div { height:1px; background:${P.line}; margin:6px 0; }
  .sh { font-size:10px; letter-spacing:.12em; text-transform:uppercase; color:${P.sub}; font-weight:600; margin:10px 0 2px; }
  .alert { margin-top:10px; border-radius:12px; padding:8px 12px; font-size:12px; font-weight:600; display:flex; align-items:center; justify-content:space-between; gap:8px; }
  .score { position:relative; height:10px; border-radius:999px; overflow:hidden; display:flex; gap:2px; }
  .score i { flex:1; opacity:.28; }
  .score i.lit { opacity:1; }
  .mk { position:absolute; top:-3px; width:4px; height:16px; border-radius:2px; background:${P.text}; box-shadow:0 0 0 2px ${P.panel}; }
  .bar { height:6px; border-radius:999px; background:${P.track}; overflow:hidden; }
  .bar b { display:block; height:100%; border-radius:999px; transition:width .6s ease; }
  .tiles { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .tile { border:1px solid ${P.panelEdge}; background:${P.surf}; border-radius:12px; padding:10px; cursor:pointer; }
  .tile .tv { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:20px; font-weight:700; line-height:1.1; }
  .tile .tl { font-size:11px; color:${P.sub}; display:flex; align-items:center; gap:4px; }
  .tile .tl ha-icon { --mdc-icon-size:14px; }
  .tile .ts { font-size:11px; color:${P.sub}; margin-top:2px; }
  .ld { display:grid; grid-template-columns:28px 1fr auto; align-items:center; gap:8px; padding:6px 0; cursor:pointer; }
  .ld + .ld { border-top:1px solid ${P.panelEdge}; }
  .ld .li { width:28px; height:28px; border-radius:8px; display:flex; align-items:center; justify-content:center; }
  .ld .li ha-icon { --mdc-icon-size:16px; }
  .ld .ln { font-size:13px; color:${P.text}; }
  .ld .ln small { color:${P.sub}; font-size:11px; margin-left:4px; }
  .ld .lw { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:13px; text-align:right; min-width:64px; }
  .ld .bar { margin-top:4px; height:4px; }
  .gbtns { display:grid; gap:8px; padding:8px 0; }
  .gbtn { display:flex; flex-direction:column; align-items:center; gap:4px; padding:12px 4px; border-radius:12px; border:1px solid ${P.line}; background:${P.surf}; color:${P.text}; font:inherit; font-size:12px; font-weight:600; cursor:pointer; transition:all .2s; }
  .gbtn ha-icon { --mdc-icon-size:24px; }
  .gbtn:disabled { opacity:.4; cursor:default; }
  .foot { font-size:12px; color:${P.sub}; margin-top:10px; line-height:1.4; }
`;

const TIERS = [[0, 3, "#ef4444", "Critical"], [4, 7, "#f97316", "Cautious"], [8, 11, "#eab308", "Moderate"], [12, 15, "#84cc16", "Comfortable"], [16, 20, "#22c55e", "Excellent"]];
const tierFor = (v) => TIERS.find(([a, b]) => v >= a && v <= b + 0.999) ?? TIERS[0];
const kw = (w) => (w === null ? "—" : Math.abs(w) >= 1000 ? `${(w / 1000).toFixed(2)} kW` : `${Math.round(w)} W`);

class SiGeneric extends HTMLElement {
  setConfig(config) {
    this._cfg = config;
    this._ui = {};
    if (this._unsubs) { this.disconnectedCallback(); }
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => this._click(e));
      this.shadowRoot.addEventListener("change", (e) => this._change(e));
    }
    this._ids = this._collect(config);
    this._sig = null;
    this._render();
  }
  _collect(c) {
    const ids = new Set();
    const walk = (o) => {
      if (!o || typeof o !== "object") return;
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v) && k !== "type" && k !== "icon" && k !== "link") ids.add(v);
        else if (typeof v === "object") walk(v);
      }
    };
    walk(c);
    return [...ids];
  }
  _templates() {
    const out = [];
    const walk = (o) => { if (!o || typeof o !== "object") return; if (typeof o.template === "string") out.push(o.template); for (const v of Object.values(o)) if (typeof v === "object") walk(v); };
    walk(this._cfg);
    return [...new Set(out)];
  }
  _subscribe() {
    if (this._unsubs || !this._hass?.connection) return;
    this._tplv = this._tplv ?? {};
    this._unsubs = this._templates().map((t) => this._hass.connection.subscribeMessage((msg) => {
      if (msg && "result" in msg) { this._tplv[t] = String(msg.result); this._render(); }
    }, { type: "render_template", template: t }));
  }
  connectedCallback() { if (this._hass) this._subscribe(); }
  disconnectedCallback() {
    for (const u of this._unsubs ?? []) Promise.resolve(u).then((f) => typeof f === "function" && f()).catch(() => {});
    this._unsubs = null;
  }
  _armed(key) { return this._ui.arm === key; }
  _arm(key) {
    this._ui.arm = key; this._render();
    clearTimeout(this._armT); this._armT = setTimeout(() => { this._ui.arm = null; this._render(); }, 4000);
  }
  set hass(h) {
    this._hass = h;
    this._subscribe();
    const sig = this._ids.map((i) => { const s = h.states[i]; return s ? `${s.state}~${s.attributes?.temperature ?? ""}~${s.attributes?.remaining ?? ""}~${s.last_changed ?? ""}` : "x"; }).join("|")
      + (h.themes?.darkMode ? "d" : "l") + JSON.stringify(this._ui);
    if (sig !== this._sig) { this._sig = sig; this._render(); }
  }
  getCardSize() { return 6; }
  _pal() { return this._hass?.themes?.darkMode === false ? PAL.light : PAL.dark; }
  _s(id) { return id ? this._hass?.states?.[id] : undefined; }
  _n(id) { const s = this._s(id); const v = Number(s?.state); return !s || s.state === "" || !Number.isFinite(v) ? null : v; }
  _off(id) { const s = this._s(id); return !s || s.state === "unavailable"; }
  _more(id) { this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true })); }
  _nav(path) { history.pushState(null, "", path); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
  _call(d, s, data) { return this._hass.callService(d, s, data); }

  _click(e) {
    const el = e.target.closest("[data-act]");
    if (!el || !this._hass) return;
    const a = el.dataset.act, id = el.dataset.id, v = el.dataset.v;
    const dom = id?.split(".")[0];
    if (a === "more") this._more(id);
    else if (a === "nav") this._nav(v);
    else if (a === "toggle") {
      const svc = ["switch", "light", "fan", "input_boolean", "automation"].includes(dom) ? dom : "homeassistant";
      this._call(svc, "toggle", { entity_id: id });
    } else if (a === "opt") this._call(dom, "select_option", { entity_id: id, option: v });
    else if (a === "step") {
      const s = this._s(id), at = s.attributes ?? {};
      const step = Number(at.step ?? 1);
      const nv = Math.min(Number(at.max ?? 100), Math.max(Number(at.min ?? 0), Number(s.state) + Number(v) * step));
      this._call(dom, "set_value", { entity_id: id, value: Math.round(nv * 1000) / 1000 });
    } else if (a === "svc" || a === "svc2") {
      if (a === "svc2" && !this._armed(el.dataset.id)) { this._arm(el.dataset.id); return; }
      const m = /^svc:([^:]+):(.*)$/.exec(el.dataset.id);
      if (!m) return;
      const [dom2, svc] = m[1].split(".");
      this._ui.arm = null;
      this._call(dom2, svc, JSON.parse(m[2]));
      this._ui.sent = el.dataset.id; this._render();
      clearTimeout(this._sentT); this._sentT = setTimeout(() => { this._ui.sent = null; this._render(); }, 2500);
    } else if (a === "press" || a === "press2") {
      if (a === "press2" && !this._armed(id)) { this._arm(id); return; }
      this._ui.arm = null;
      if (dom === "script") this._call("script", "turn_on", { entity_id: id });
      else this._call(dom === "input_button" ? "input_button" : "button", "press", { entity_id: id });
      this._ui.sent = id; this._render();
      clearTimeout(this._sentT); this._sentT = setTimeout(() => { this._ui.sent = null; this._render(); }, 2500);
    }
    else if (a === "hvac") this._call("climate", "set_hvac_mode", { entity_id: id, hvac_mode: v });
    else if (a === "tgt") {
      const s = this._s(id), at = s.attributes ?? {};
      const t = Math.min(at.max_temp ?? 35, Math.max(at.min_temp ?? 5, Number(at.temperature ?? 20) + Number(v) * (at.target_temp_step || 0.5)));
      this._call("climate", "set_temperature", { entity_id: id, temperature: t });
    }
  }
  _change(e) {
    const el = e.target;
    if (el.dataset?.act === "optsel") this._call(el.dataset.id.split(".")[0], "select_option", { entity_id: el.dataset.id, option: el.value });
  }

  /** One control/reading row, by the entity's domain. */
  _row(r, color, P) {
    if (r.type === "divider") return `<div class="div"></div>`;
    if (r.type === "section") return `<div class="sh">${esc(r.text)}</div>`;
    if (r.type === "score") return this._scoreRow(r, P);
    if (r.template) {
      const v = this._tplv?.[r.template];
      return `<div class="r"><span class="rn">${esc(r.name ?? "")}${r.hint ? `<small>${esc(r.hint)}</small>` : ""}</span><span class="rv ${String(v ?? "").length > 18 ? "txt" : ""}" ${r.color ? `style="color:${r.color}"` : ""}>${esc(v ?? "…")}</span></div>`;
    }
    if (r.type === "slot") {
      const en = this._s(r.enable), on = en?.state === "on";
      const t = (id) => { const st = this._s(id); if (!st) return "—"; const m = /^(\d\d):(\d\d)/.exec(st.state); return m ? `${m[1]}:${m[2]}` : st.state; };
      return `<div class="r"><span class="rn" style="color:${on ? P.text : P.sub}">${esc(r.name ?? "Slot")}</span>
        <span class="pills"><button class="pill tm" data-act="more" data-id="${esc(r.start)}" style="${on ? "" : "opacity:.5"}">${esc(t(r.start))}</button><span style="color:${P.sub};align-self:center">–</span><button class="pill tm" data-act="more" data-id="${esc(r.end)}" style="${on ? "" : "opacity:.5"}">${esc(t(r.end))}</button>
        <button class="pill ${on ? "on" : ""}" style="${on ? `background:${color};border-color:${color}` : ""}" data-act="toggle" data-id="${esc(r.enable)}">${on ? "On" : "Off"}</button></span></div>`;
    }
    if (r.type === "buttons") {
      return `<div class="gbtns" style="grid-template-columns:repeat(${r.columns ?? 3},1fr)">${(r.buttons ?? []).map((b) => {
        const key = b.entity ?? `svc:${b.action}:${JSON.stringify(b.data ?? {})}`;
        const st = b.entity ? this._s(b.entity) : null, dead = b.entity ? (!st || st.state === "unavailable") : false;
        const armed = this._armed(key), sent = this._ui.sent === key;
        const act = b.action ? (r.confirm === true ? "svc2" : "svc") : (r.confirm === false ? "press" : "press2");
        return `<button class="gbtn ${armed ? "armed" : ""}" style="${armed ? `border-color:${color};color:${color};background:${color}14` : sent ? `border-color:${C.on};color:${C.on}` : ""}" ${dead ? "disabled" : ""}
          data-act="${act}" data-id="${esc(key)}"><ha-icon icon="${esc(b.icon ?? "mdi:gesture-tap")}"></ha-icon><span>${esc(armed ? "Tap again" : sent ? "Sent" : (b.name ?? ""))}</span></button>`;
      }).join("")}</div>`;
    }
    const id = r.entity, s = this._s(id), dom = id?.split(".")[0];
    const at = s?.attributes ?? {};
    const name = r.name ?? at.friendly_name ?? id;
    const hint = r.hint ? `<small>${esc(r.hint)}</small>` : "";
    const nm = `<span class="rn" data-act="more" data-id="${esc(id)}">${esc(name)}${hint}</span>`;
    const wrap = (right) => `<div class="r">${nm}${right}</div>`;
    if (!s) return wrap(`<span class="rv txt">not in HA</span>`);
    if (s.state === "unavailable") return wrap(`<span class="rv txt">${esc(r.offline ?? "offline")}</span>`);
    if (["switch", "light", "fan", "input_boolean", "automation"].includes(dom)) {
      const on = s.state === "on";
      return wrap(`<button class="pill ${on ? "on" : ""}" style="${on ? `background:${color};border-color:${color}` : ""}" data-act="toggle" data-id="${esc(id)}">${on ? (r.on_text ?? "On") : (r.off_text ?? "Off")}</button>`);
    }
    if (dom === "select" || dom === "input_select") {
      const opts = at.options ?? [];
      if (opts.length <= 4 && opts.join("").length <= 30 && !r.dropdown) {
        return wrap(`<div class="pills">${opts.map((o) => `<button class="pill ${s.state === o ? "on" : ""}" style="${s.state === o ? `background:${color};border-color:${color}` : ""}" data-act="opt" data-id="${esc(id)}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`);
      }
      return wrap(`<select class="sel2" data-act="optsel" data-id="${esc(id)}">${opts.map((o) => `<option ${s.state === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`);
    }
    if ((dom === "number" || dom === "input_number") && !r.display) {
      const u = at.unit_of_measurement ?? "";
      const v = Number(s.state);
      return wrap(`<div class="step"><button data-act="step" data-id="${esc(id)}" data-v="-1">−</button><span class="v">${Number.isFinite(v) ? (Math.round(v * 10) / 10) : "—"}${esc(u)}</span><button data-act="step" data-id="${esc(id)}" data-v="1">+</button></div>`);
    }
    if (dom === "button" || dom === "input_button") return wrap(`<button class="pill" data-act="press" data-id="${esc(id)}">${esc(r.press_text ?? "Press")}</button>`);
    if (dom === "binary_sensor") {
      const on = s.state === "on", bad = r.problem ?? ["problem", "safety", "moisture"].includes(at.device_class);
      const c = on ? (bad ? C.fault : color) : P.sub;
      return wrap(`<span class="rv" style="color:${c}">${esc(on ? (r.on_text ?? "Yes") : (r.off_text ?? "No"))}</span>`);
    }
    if (dom === "climate") {
      const modes = (at.hvac_modes ?? []).filter((m) => ["off", "heat", "cool", "auto", "heat_cool"].includes(m));
      const lbl = { off: "Off", heat: "Heat", cool: "Cool", auto: "Auto", heat_cool: "Auto" };
      return `<div class="r">${nm}<div class="pills">${modes.map((m) => `<button class="pill ${s.state === m ? "on" : ""}" style="${s.state === m ? `background:${m === "off" ? P.dim : color};border-color:${m === "off" ? P.dim : color}` : ""}" data-act="hvac" data-id="${esc(id)}" data-v="${m}">${lbl[m]}</button>`).join("")}</div></div>
        <div class="r"><span class="rn" data-act="more" data-id="${esc(id)}">Target<small>${at.current_temperature != null ? `${at.current_temperature}° now` : ""}</small></span><div class="step"><button data-act="tgt" data-id="${esc(id)}" data-v="-1">−</button><span class="v">${at.temperature ?? "—"}°</span><button data-act="tgt" data-id="${esc(id)}" data-v="1">+</button></div></div>`;
    }
    if (dom === "timer") {
      const rem = at.remaining ?? "";
      return wrap(`<span class="rv">${s.state === "active" ? esc(rem.replace(/^0:/, "")) + " left" : s.state === "paused" ? "paused" : "idle"}</span>`);
    }
    // sensors and anything else: the value
    let v = s.state;
    if (at.device_class === "timestamp" || /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)) {
      const d = new Date(v);
      if (!isNaN(d)) {
        const today = new Date(); const same = d.toDateString() === today.toDateString();
        const tmr = new Date(today.getTime() + 86400000).toDateString() === d.toDateString();
        v = `${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}${same ? " today" : tmr ? " tomorrow" : " " + d.toLocaleDateString([], { weekday: "short", day: "numeric" })}`;
        return wrap(`<span class="rv">${esc(v)}</span>`);
      }
    }
    const num = Number(v);
    if (r.format === "mmss" && Number.isFinite(num)) v = `${Math.floor(num / 60)}:${String(Math.round(num % 60)).padStart(2, "0")}`;
    else if (Number.isFinite(num) && v !== "") { const unit = r.unit ?? at.unit_of_measurement; v = `${Math.round(num * (r.decimals != null ? 10 ** r.decimals : 10)) / (r.decimals != null ? 10 ** r.decimals : 10)}${unit ? ` ${unit}` : ""}`; }
    const long = String(v).length > 18;
    if (r.show_time && s.last_changed) {
      const d = new Date(s.last_changed), today = new Date();
      const when = d.toDateString() === today.toDateString()
        ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString([], { weekday: "short" }) + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return wrap(`<span class="rv">${esc(v)} <span style="color:${P.sub};font-size:11px">· ${esc(when)}</span></span>`);
    }
    return wrap(`<span class="rv ${long ? "txt" : ""}">${esc(v)}</span>`);
  }
  _scoreRow(r, P) {
    const v = this._n(r.entity), max = r.max ?? 20;
    const t = v === null ? null : tierFor(v);
    const segs = TIERS.map(([a, b, c]) => `<i style="background:${c}" class="${v !== null && v >= a ? "lit" : ""}"></i>`).join("");
    return `<div class="blk" style="margin:6px 0 8px">
      <div class="row"><span class="rn" data-act="more" data-id="${esc(r.entity)}">${esc(r.name ?? "ECM")}</span>
        <span class="rv"><b style="color:${t ? t[2] : P.sub}">${v === null ? "—" : Math.round(v)}</b><span style="color:${P.sub}"> /${max} · ${t ? t[3] : "no data"}</span></span></div>
      <div class="score" style="margin-top:8px">${segs}${v !== null ? `<span class="mk" style="left:calc(${Math.min(100, (v / max) * 100)}% - 2px)"></span>` : ""}</div></div>`;
  }
}

// ── si-energy-card: PV / load / battery / grid + the SI Surplus Scale ──
class SiEnergyCard extends SiGeneric {
  static getStubConfig() { return { pv: "sensor.pv_power", load: "sensor.load_power", battery: "sensor.battery_power", grid: "sensor.grid_power" }; }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const pv = this._n(c.pv), load = this._n(c.load), bat = this._n(c.battery), grid = this._n(c.grid), soc = this._n(c.soc);
    const peak = (this._n(c.peak_kw) ?? 8) * 1000;
    // Sunsynk convention: battery + = discharging, grid + = importing
    const tile = (id, icon, label, val, sub, color, frac) => `<div class="tile" data-act="more" data-id="${esc(id)}">
      <div class="tl"><ha-icon icon="${icon}" style="color:${color}"></ha-icon>${esc(label)}</div>
      <div class="tv" style="color:${color}">${esc(val)}</div><div class="ts">${esc(sub)}</div>
      <div class="bar" style="margin-top:6px"><b style="width:${Math.max(0, Math.min(100, frac * 100))}%;background:${color}"></b></div></div>`;
    const batCol = bat === null ? P.sub : bat < -50 ? C.on : bat > 50 ? C.idle : P.sub;
    const gridCol = grid === null ? P.sub : grid > 50 ? C.fault : grid < -50 ? C.on : P.sub;
    const score = this._n(c.score);
    const t = score === null ? null : tierFor(score);
    const gv = this._n(c.grid_voltage);
    const gridUp = gv === null ? null : gv >= 200 && gv <= 260;
    const tte = this._s(c.time_to_empty)?.state, ttf = this._s(c.time_to_full)?.state;
    const okT = (x) => x != null && !["unknown", "unavailable", "none", "None", ""].includes(x);
    const batSub = bat === null ? "—" : bat < -50 ? (okT(ttf) ? `charging · full in ${ttf}h` : "charging") : bat > 50 ? (okT(tte) ? `discharging · ${tte}h to ${c.reserve_label ?? "20%"}` : "discharging") : "idle";
    const fc = this._s(c.forecast);
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card>
      <div class="hd">
        <div class="ic" style="background:${(t?.[2] ?? C.muted)}1a;color:${t?.[2] ?? C.muted}"><ha-icon icon="mdi:solar-power-variant"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? "Energy")}</div>
          <div class="hl" style="color:${t?.[2] ?? P.sub}">${t ? `${t[3]} · ${Math.round(score)}/20` : "No ECM score"}</div>
          <div class="sb">${pv !== null && pv > 50 ? `Solar ${kw(pv)} · house ${kw(load)}` : `House ${kw(load)} · no solar`}</div></div>
        ${soc !== null ? `<div class="sp click" data-act="more" data-id="${esc(c.soc)}"><div class="kick">Battery</div><div class="v">${Math.round(soc)}%</div></div>` : ""}
      </div>
      <div class="box">${this._scoreRow({ entity: c.score, name: "SI Surplus Scale" }, P)}
        ${c.tier ? `<div class="hint">Every SI device holds its own threshold on this score and decides for itself.</div>` : ""}</div>
      <div class="tiles" style="margin-top:12px">
        ${tile(c.pv, "mdi:solar-power", "Solar", kw(pv), pv !== null && pv > 50 ? `${Math.round((pv / peak) * 100)}% of peak` : "not producing", C.sun, (pv ?? 0) / peak)}
        ${tile(c.load, "mdi:home-lightning-bolt", "House", kw(load), "using now", C.water, (load ?? 0) / peak)}
        ${tile(c.battery, "mdi:battery", "Battery", kw(bat === null ? null : Math.abs(bat)), batSub, batCol, Math.abs(bat ?? 0) / 5000)}
        ${tile(c.grid, gridUp === false ? "mdi:transmission-tower-off" : "mdi:transmission-tower", gridUp === false ? "Grid DOWN" : "Grid", kw(grid === null ? null : Math.abs(grid)), gridUp === false ? "load-shedding / outage" : grid === null ? "—" : grid > 50 ? "importing" : grid < -50 ? "exporting" : "connected · idle", gridUp === false ? C.fault : gridCol, Math.abs(grid ?? 0) / 5000)}
      </div>
      ${fc && okT(fc.state) ? `<div class="foot click" data-act="more" data-id="${esc(c.forecast)}">🔮 Tomorrow: ${esc(fc.state)}${Number.isFinite(Number(fc.state)) ? esc(` ${fc.attributes?.unit_of_measurement ?? "kWh"} forecast`) : ""}</div>` : ""}
    </ha-card>`;
  }
}

// ── si-loads-card: who is using power right now ──
class SiLoadsCard extends SiGeneric {
  static getStubConfig() { return { total: "sensor.load_power", loads: [] }; }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const total = this._n(c.total);
    const rows = (c.loads ?? []).map((l) => {
      const off = this._off(l.entity);
      const w = off ? null : this._n(l.entity);
      return { ...l, off, w: w === null ? null : Math.max(0, w) };
    });
    const known = rows.reduce((a, r) => a + (r.w ?? 0), 0);
    if (total !== null && c.base_load !== false) rows.push({ name: "Everything else", icon: "mdi:home-outline", color: C.muted, w: Math.max(0, total - known), base: true });
    const live = rows.filter((r) => !r.off).sort((a, b) => (b.w ?? 0) - (a.w ?? 0));
    const dead = rows.filter((r) => r.off);
    const max = Math.max(total ?? 0, ...live.map((r) => r.w ?? 0), 1);
    const active = live.filter((r) => !r.base && (r.w ?? 0) >= (r.on_above ?? 25)).length;
    const line = (r) => {
      const col = r.color ?? C.heat;
      const on = !r.off && (r.w ?? 0) >= (r.on_above ?? 25);
      const subS = r.sub ? this._s(r.sub) : null;
      const sub = subS && subS.state !== "unavailable" ? ` <small>${esc(Math.round(Number(subS.state)))}${esc(subS.attributes?.unit_of_measurement ?? "")}</small>` : "";
      return `<div class="ld" ${r.entity ? `data-act="more" data-id="${esc(r.entity)}"` : ""}>
        <div class="li" style="background:${on || r.base ? col : P.dim}1f;color:${on || r.base ? col : P.sub}"><ha-icon icon="${esc(r.icon ?? "mdi:flash")}"></ha-icon></div>
        <div><div class="ln">${esc(r.name)}${sub}</div><div class="bar"><b style="width:${r.off ? 0 : ((r.w ?? 0) / max) * 100}%;background:${col}"></b></div></div>
        <div class="lw" style="color:${r.off ? P.sub : on || r.base ? P.text : P.sub}">${r.off ? esc(r.offline ?? "offline") : kw(r.w)}</div></div>`;
    };
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card>
      <div class="hd">
        <div class="ic" style="background:${C.water}1a;color:${C.water}"><ha-icon icon="mdi:flash"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? "Power users")}</div>
          <div class="hl">${kw(total)}</div><div class="sb">${active} load${active === 1 ? "" : "s"} running</div></div>
      </div>
      <div class="box" style="padding:6px 12px">${live.map(line).join("")}${dead.length ? `<div class="sh">Off at the DB / offline</div>${dead.map(line).join("")}` : ""}</div>
    </ha-card>`;
  }
}

// ── si-panel-card: any load — header, alerts, then rows of controls ──
class SiPanelCard extends SiGeneric {
  static getStubConfig() { return { name: "Load", icon: "mdi:flash", state: "switch.x", rows: [] }; }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const color = c.color ?? C.heat;
    const stS = this._s(c.state);
    const offline = c.state ? (!stS || stS.state === "unavailable") : false;
    const w = this._n(c.power);
    const running = c.running_above != null ? (w ?? 0) >= c.running_above : stS ? ["on", "heat", "active", "open"].includes(stS.state) : (w ?? 0) > 25;
    const col = offline ? C.muted : running ? color : P.sub;
    let headline = offline ? (c.offline_text ?? "Offline") : running ? (c.on_text ?? "On") : (c.off_text ?? "Off");
    let headCol = col;
    if (!c.state && !c.power && !c.headline_entity) { headline = c.headline ?? ""; headCol = color; }
    else if (c.headline && !c.state && !c.power) headline = c.headline;
    if (c.headline_entity) {
      const hs = this._s(c.headline_entity);
      const hn = Number(hs?.state), unit = hs?.attributes?.unit_of_measurement;
      if (hs && hs.state !== "unavailable") { headline = Number.isFinite(hn) && hs.state !== "" ? `${Math.round(hn * 10) / 10}${unit ? ` ${unit}` : ""}${c.headline_suffix ?? ""}` : (c.headline_text?.[hs.state] ?? hs.state.replace(/_/g, " ").replace(/^./, (m) => m.toUpperCase())); headCol = c.headline_colors?.[hs.state] ?? color; }
      else { headline = c.offline_text ?? "Offline"; headCol = C.muted; }
    }
    if (c.bands && !offline && w !== null) {
      const b = c.bands.find((x) => w > (x.above ?? -Infinity));
      if (b && (w > 0 || b.above == null)) { headline = b.text; headCol = b.color ?? col; }
    }
    const subParts = [];
    if (c.status) { const s = this._s(c.status); if (s && s.state !== "unavailable" && s.state !== "unknown") subParts.push(s.state); }
    if (c.power && !offline) subParts.push(kw(w));
    if (c.energy) { const e = this._n(c.energy); if (e !== null) subParts.push(`${e.toFixed(e < 10 ? 2 : 1)} kWh ${c.energy_label ?? "today"}`); }
    const big = c.temperature ? this._n(c.temperature) : null;
    const headIcon = c.headline_entity ? (c.headline_icons?.[this._s(c.headline_entity)?.state] ?? c.icon) : c.icon;
    const alerts = (c.alerts ?? []).filter((a) => this._s(a.entity)?.state === (a.state ?? "on")).map((a) => {
      const ac = a.color ?? C.fault;
      return `<div class="alert" style="background:${ac}1a;border:1px solid ${ac}55;color:${ac}">${esc(a.text)}${a.button ? `<button class="pill" data-act="press" data-id="${esc(a.button)}">${esc(a.button_text ?? "Reset")}</button>` : ""}</div>`;
    }).join("");
    const groups = c.groups ?? [{ rows: c.rows ?? [] }];
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card>
      <div class="hd">
        <div class="ic click" data-act="more" data-id="${esc(c.state ?? c.power ?? "")}" style="background:${headCol}1a;color:${headCol}"><ha-icon icon="${esc(headIcon ?? "mdi:flash")}"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? "")}</div><div class="hl" style="color:${headCol}">${esc(headline)}</div><div class="sb">${esc(subParts.join(" · "))}</div></div>
        ${big !== null ? `<div class="sp click" data-act="more" data-id="${esc(c.temperature)}"><div class="kick">${esc(c.temperature_label ?? "Temp")}</div><div class="v">${big.toFixed(1)}°C</div></div>` : ""}
        ${c.link ? `<button class="btn" data-act="nav" data-v="${esc(c.link)}" title="Schedules"><ha-icon icon="mdi:calendar-clock" style="--mdc-icon-size:18px"></ha-icon></button>` : ""}
      </div>
      ${alerts}
      ${groups.map((g) => `<div class="box rows" style="padding:4px 12px">${g.title ? `<div class="sh">${esc(g.title)}</div>` : ""}${(g.rows ?? []).map((r) => this._row(r, color, P)).join("")}</div>`).join("")}
      ${c.footer ? `<div class="foot">${esc(this._tplv?.[c.footer.template] ?? "")}</div>` : ""}
    </ha-card>`;
  }
}


// ── si-lights-card: rooms of tap tiles that glow when on ──
class SiLightsCard extends SiGeneric {
  static getStubConfig() { return { rooms: [] }; }
  _click(e) {
    const el = e.target.closest("[data-act]");
    if (!el || !this._hass) return;
    const a = el.dataset.act, id = el.dataset.id;
    if (a === "lt") {
      const d = id.split(".")[0];
      this._call(["light", "switch", "fan", "input_boolean", "automation"].includes(d) ? d : "homeassistant", "toggle", { entity_id: id });
    } else if (a === "room") {
      const r = this._cfg.rooms[Number(el.dataset.v)];
      const ids = r.lights.map((l) => l.entity).filter((i) => this._s(i) && this._s(i).state !== "unavailable");
      const anyOn = ids.some((i) => this._s(i).state === "on");
      this._call("homeassistant", anyOn ? "turn_off" : "turn_on", { entity_id: ids });
    } else if (a === "all") {
      const sc = el.dataset.v === "on" ? this._cfg.all_on : this._cfg.all_off;
      if (sc) this._call("script", "turn_on", { entity_id: sc });
      else {
        const ids = this._cfg.rooms.flatMap((r) => r.lights.map((l) => l.entity));
        this._call("homeassistant", el.dataset.v === "on" ? "turn_on" : "turn_off", { entity_id: ids });
      }
    } else if (a === "more") this._more(id);
  }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const AMB = "#fbbf24";
    const all = c.rooms.flatMap((r) => r.lights);
    const live = all.filter((l) => this._s(l.entity) && this._s(l.entity).state !== "unavailable");
    const on = live.filter((l) => this._s(l.entity).state === "on").length;
    const tile = (l) => {
      const st = this._s(l.entity), dead = !st || st.state === "unavailable", isOn = st?.state === "on";
      const name = l.name ?? st?.attributes?.friendly_name ?? l.entity;
      return `<button class="lt ${isOn ? "on" : ""}" ${dead ? "disabled" : ""} data-act="lt" data-id="${esc(l.entity)}"
        style="${isOn ? `background:${AMB}1f;border-color:${AMB}66;box-shadow:0 0 18px ${AMB}26` : ""}">
        <ha-icon icon="${esc(l.icon ?? st?.attributes?.icon ?? "mdi:lightbulb")}" style="color:${isOn ? AMB : P.sub}${isOn ? `;filter:drop-shadow(0 0 6px ${AMB})` : ""}"></ha-icon>
        <span class="ltn">${esc(name)}</span><span class="lts">${dead ? "offline" : isOn ? "On" : "Off"}</span></button>`;
    };
    const auto = (a) => {
      const st = this._s(a.entity); if (!st) return "";
      const isOn = st.state === "on";
      return `<div class="r"><span class="rn" data-act="more" data-id="${esc(a.entity)}"><ha-icon icon="mdi:motion-sensor" style="--mdc-icon-size:14px;color:${P.sub}"></ha-icon> ${esc(a.name ?? "Motion")}</span>
        <button class="pill ${isOn ? "on" : ""}" style="${isOn ? `background:${C.on};border-color:${C.on}` : ""}" data-act="lt" data-id="${esc(a.entity)}">${isOn ? "Auto" : "Off"}</button></div>`;
    };
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}
      .lgrid { display:grid; grid-template-columns:repeat(auto-fill,minmax(104px,1fr)); gap:8px; margin-top:8px; }
      .lt { display:flex; flex-direction:column; align-items:flex-start; gap:2px; padding:10px; border-radius:12px; border:1px solid ${P.line}; background:${P.surf}; font:inherit; cursor:pointer; text-align:left; transition:all .25s; min-height:78px; }
      .lt ha-icon { --mdc-icon-size:22px; margin-bottom:4px; transition:all .25s; }
      .lt:disabled { opacity:.4; cursor:default; }
      .ltn { font-size:13px; font-weight:600; color:${P.text}; line-height:1.2; }
      .lts { font-size:11px; color:${P.sub}; }
      .room + .room { margin-top:14px; }
      .rh { display:flex; align-items:center; justify-content:space-between; }
      .rh .t { font-size:13px; font-weight:700; color:${P.text}; }
      .rh .t small { font-weight:500; color:${P.sub}; margin-left:6px; }
    </style><ha-card>
      <div class="hd">
        <div class="ic" style="background:${on ? AMB : P.dim}1f;color:${on ? AMB : P.sub}"><ha-icon icon="mdi:lightbulb-group"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? "Lights")}</div><div class="hl" style="color:${on ? AMB : P.sub}">${on} of ${live.length} on</div>
          <div class="sb">${live.length < all.length ? `${all.length - live.length} offline` : "tap a light to switch it"}</div></div>
        <button class="btn" data-act="all" data-v="off">All off</button>
        <button class="btn go" data-act="all" data-v="on" style="background:${AMB}1f;border-color:${AMB}55;color:${AMB}">All on</button>
      </div>
      <div class="box">
        ${c.rooms.map((r, i) => {
          const rl = r.lights.filter((l) => this._s(l.entity)?.state === "on").length;
          return `<div class="room"><div class="rh"><span class="t">${esc(r.name)}<small>${rl ? `${rl} on` : "all off"}</small></span>
            <button class="pill ${rl ? "on" : ""}" style="${rl ? `background:${AMB};border-color:${AMB};color:#18181b` : ""}" data-act="room" data-v="${i}">${rl ? "Turn off" : "Turn on"}</button></div>
            <div class="lgrid">${r.lights.map(tile).join("")}</div>
            ${(r.automations ?? []).length ? `<div class="rows" style="margin-top:6px">${r.automations.map(auto).join("")}</div>` : ""}</div>`;
        }).join("")}
      </div>
    </ha-card>`;
  }
}


// ── si-water-card: the SI Water tank scene (port of the app's WaterFlow) ──
const W_FLOW_MIN = 0.5, W_STEPS = [0.35, 0.5, 0.7, 1, 1.4, 2, 2.5];
const wSpeed = (rate) => { if (rate === null || isNaN(rate)) return 1; if (rate <= 0) return W_STEPS[0]; const raw = rate / 15; return W_STEPS.reduce((b, s) => Math.abs(Math.log(s / raw)) < Math.abs(Math.log(b / raw)) ? s : b); };
const fmtL = (v) => (v === null || v === undefined || isNaN(v) ? "—" : `${Math.round(v).toLocaleString()} L`);
const fmtRate = (v) => (v === null || isNaN(v) ? "—" : `${v.toFixed(1)} L/min`);
class SiWaterCard extends SiGeneric {
  static getStubConfig() { return { level: "sensor.tank_level" }; }
  _signature2() { return ""; }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const WATER = "#22d3ee", DEEP = "#2563eb";
    const lvl = this._n(c.level), vol = this._n(c.volume), inR = this._n(c.inflow), outR = this._n(c.outflow);
    const inT = this._n(c.inflow_today), outT = this._n(c.outflow_today);
    const pumpOn = this._s(c.pump)?.state === "on", valveOn = this._s(c.valve)?.state === "on";
    const offline = this._off(c.level);
    const paused = offline;
    const filling = (inR ?? 0) >= W_FLOW_MIN, draining = (outR ?? 0) >= W_FLOW_MIN;
    const lowTank = this._s(c.low_tank)?.state === "on";
    const lowPct = this._n(c.low_level);
    const status = c.status ? this._s(c.status)?.state : null;
    const pct = lvl === null ? null : Math.max(0, Math.min(100, lvl));
    const EMPTY = 204, FULL = 74, T = { x1: 112, x2: 256, top: 70, bottom: 206 }, CX = 184, G = 214, BH = 39, TAP = 372, SP = 394, VX = 300;
    const surf = pct === null ? EMPTY : EMPTY - (pct / 100) * (EMPTY - FULL);
    const moving = (filling || draining) && !paused;
    const inS = wSpeed(inR), outS = wSpeed(outR);
    const SHAPE = `M ${T.x1} ${T.top} Q ${CX} 40 ${T.x2} ${T.top} L ${T.x2} ${T.bottom - 6} Q ${T.x2} ${T.bottom} ${T.x2 - 6} ${T.bottom} L ${T.x1 + 6} ${T.bottom} Q ${T.x1} ${T.bottom} ${T.x1} ${T.bottom - 6} Z`;
    const pipeW = (d, act, dur, dots) => {
      let o = `<path d="${d}" fill="none" stroke="${P.track}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (act) { o += `<path d="${d}" fill="none" stroke="${WATER}" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
        if (!paused) for (let i = 0; i < dots; i++) o += `<circle r="2.6" fill="${WATER}" style="filter:drop-shadow(0 0 3px ${WATER})"><animateMotion dur="${dur.toFixed(2)}s" begin="${(i * (dur / dots) - dur).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`; }
      return o;
    };
    const stream = (x, y1, y2, act, drops, dur) => {
      if (!act || y2 <= y1 + 2) return "";
      const d = `M ${x} ${y1} L ${x} ${y2}`;
      let o = `<path d="${d}" stroke="${WATER}" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>`;
      if (!paused) for (let i = 0; i < drops; i++) o += `<ellipse rx="1.6" ry="2.6" fill="${WATER}"><animateMotion dur="${dur.toFixed(2)}s" begin="${(i * (dur / drops) - dur).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></ellipse>`;
      return o;
    };
    const ledC = (st) => ({ on: C.on, fault: C.fault, warn: C.idle, off: C.off })[st];
    const bhState = pumpOn ? "on" : "off";
    const lowY = lowPct !== null && lowPct > 0 && lowPct < 100 ? EMPTY - (lowPct / 100) * (EMPTY - FULL) : null;
    const lvlCol = pct === null ? P.sub : pct < 20 ? "#f87171" : pct < 40 ? "#fbbf24" : P.text;
    const svg = `<svg viewBox="0 0 440 300" role="img" aria-label="Water tank ${pct !== null ? Math.round(pct) + "% full" : "level unknown"}">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${WATER}" stop-opacity=".34"/><stop offset="100%" stop-color="${DEEP}" stop-opacity=".46"/></linearGradient><clipPath id="tc"><path d="${SHAPE}"/></clipPath></defs>
      <rect x="0" y="${G}" width="440" height="${300 - G}" fill="${P.line}" fill-opacity=".25"/>
      <line x1="6" y1="${G}" x2="434" y2="${G}" stroke="${P.line}" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="${BH - 9}" y="252" width="18" height="48" fill="${WATER}" fill-opacity=".18"/>
      <line x1="${BH - 9}" y1="252" x2="${BH + 9}" y2="252" stroke="${WATER}" stroke-opacity=".6" stroke-width="1.2"/>
      <g stroke="${P.dim}" stroke-width="1.5"><line x1="${BH - 11}" y1="206" x2="${BH - 11}" y2="300"/><line x1="${BH + 11}" y1="206" x2="${BH + 11}" y2="300"/></g>
      ${pipeW(`M ${BH} 264 L ${BH} 50 L 138 50 L 138 62`, pumpOn, 4.2 / inS, 5)}
      ${c.valve ? pipeW("M 436 50 L 230 50 L 230 62", valveOn, 3.2 / inS, 4) : ""}
      <rect x="${BH - 6}" y="262" width="12" height="28" rx="3" fill="${P.surf}" stroke="${pumpOn ? WATER : C.muted}" stroke-width="1.4"/>
      <g stroke="${pumpOn ? WATER : C.muted}" stroke-width="1.2" stroke-linecap="round"><path d="M ${BH} 284 L ${BH} 280 M ${BH} 284 L ${BH + 3.5} 286 M ${BH} 284 L ${BH - 3.5} 286"/>${pumpOn && !paused ? `<animateTransform attributeName="transform" type="rotate" from="0 ${BH} 284" to="360 ${BH} 284" dur="${(0.8 / inS).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</g>
      <rect x="${BH - 16}" y="200" width="32" height="14" rx="2" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.4"/>
      ${led(BH + 9, 207, ledC(bhState), pumpOn, false)}
      <rect x="${T.x1 - 10}" y="${T.bottom}" width="${T.x2 - T.x1 + 20}" height="${G - T.bottom}" rx="1.5" fill="${P.dim}"/>
      <path d="${SHAPE}" fill="${P.surf}" fill-opacity=".55"/>
      <g clip-path="url(#tc)">
        <rect x="${T.x1}" y="${surf}" width="${T.x2 - T.x1}" height="${T.bottom - surf}" fill="url(#wg)"/>
        ${pct !== null && pct > 0 ? `<path d="M ${T.x1 - 8} ${surf} q 8 -3 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="${WATER}" stroke-width="1.4" stroke-linecap="round" stroke-opacity="${moving ? 0.9 : 0.5}">${moving ? `<animateTransform attributeName="transform" type="translate" values="0 0; 8 0.5; 0 0" dur="2.6s" repeatCount="indefinite"/>` : ""}</path>` : ""}
        <g stroke="${P.dim}" stroke-width=".8" stroke-opacity=".45">${[92, 114, 136, 158, 180].map((y) => `<line x1="${T.x1}" y1="${y}" x2="${T.x2}" y2="${y}"/>`).join("")}</g>
        ${lowY !== null ? `<line x1="${T.x1}" y1="${lowY}" x2="${T.x2}" y2="${lowY}" stroke="${lowTank ? C.fault : C.idle}" stroke-opacity=".8" stroke-width="1" stroke-dasharray="4 3"/><text x="${T.x1 + 5}" y="${lowY - 3}" font-size="8" letter-spacing=".08em" fill="${lowTank ? C.fault : C.idle}">LOW</text>` : ""}
      </g>
      <path d="${SHAPE}" fill="none" stroke-width="1.6" stroke-linejoin="round" stroke="${lowTank ? C.fault : P.edge}"/>
      <rect x="${CX - 11}" y="38" width="20" height="6" rx="2" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.2"/>
      <text x="${CX}" y="142" text-anchor="middle" font-family="ui-monospace,monospace" font-size="30" font-weight="800" fill="${lvlCol}">${pct !== null ? Math.round(pct) + "%" : "—"}</text>
      <text x="${CX}" y="161" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" font-weight="600" fill="${P.text}" fill-opacity=".8">${esc(fmtL(vol))}</text>
      ${status && status !== "Idle" ? `<text x="${CX}" y="94" text-anchor="middle" font-size="8.5" font-weight="600" letter-spacing=".08em" fill="${WATER}">${esc(status.toUpperCase())}</text>` : ""}
      ${stream(138, 64, surf - 1, pumpOn && filling, 3, 0.7 / inS)}
      ${c.valve ? stream(230, 64, surf - 1, valveOn && filling, 3, 0.7 / inS) : ""}
      ${c.valve ? `<rect x="${VX - 11}" y="43" width="22" height="14" rx="3" fill="${P.surf}" stroke="${valveOn ? WATER : P.edge}" stroke-width="1.4"/>${led(VX + 12, 33, valveOn ? C.on : C.off, valveOn, false)}` : ""}
      ${pipeW(`M ${T.x2} 196 L ${TAP} 196 L ${TAP} 156`, draining, 2.4 / outS, 4)}
      <rect x="${TAP - 3}" y="196" width="6" height="${G - 196}" fill="${P.dim}"/>
      <rect x="${TAP - 7}" y="142" width="14" height="16" rx="3" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.4"/>
      <line x1="${TAP - 9}" y1="136" x2="${TAP + 9}" y2="136" stroke="${draining ? WATER : P.edge}" stroke-width="3" stroke-linecap="round" ${draining ? `transform="rotate(90 ${TAP} 138)"` : ""}/>
      <path d="M ${TAP + 7} 148 L ${SP - 5} 148 Q ${SP} 148 ${SP} 153 L ${SP} 158" fill="none" stroke="${P.edge}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      ${stream(SP, 161, G - 2, draining, 4, 0.55 / outS)}
      <ellipse cx="${SP}" cy="${G}" rx="12" ry="2.4" fill="${WATER}" fill-opacity="${draining ? 0.35 : 0}"/>
    </svg>`;
    const chips =
      chip("left:4px;top:4px", "Borehole", pumpOn ? fmtRate(inR) : this._s(c.pump) ? "Off" : "—", pumpOn ? WATER : C.muted, pumpOn ? [{ t: "Pumping", c: WATER }] : []) +
      (c.valve ? chip("right:4px;top:4px", "Municipal", valveOn ? fmtRate(inR) : "Closed", valveOn ? WATER : C.muted) : "") +
      chip("left:27%;top:76%", "Today", `${fmtL(inT)} in`, "#34d399", [{ t: `${fmtL(outT)} out`, c: "#fb923c" }]) +
      chip("right:4px;top:76%", "Outflow", draining ? fmtRate(outR) : outR === null ? "—" : "Idle", draining ? "#fb923c" : C.muted, [{ t: draining ? "Tank going down" : "No draw", c: draining ? "#fb923c" : P.sub }]);
    const headline = offline ? "Offline" : lowTank ? "Low water" : filling ? "Filling" : draining ? "Water going out" : `${pct !== null ? Math.round(pct) : "—"}% full`;
    const col = offline ? C.muted : lowTank ? C.fault : filling || draining ? WATER : P.text;
    const groups = c.groups ?? [];
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card>
      <div class="hd">
        <div class="ic click" data-act="more" data-id="${esc(c.level)}" style="background:${WATER}1a;color:${WATER}"><ha-icon icon="mdi:water"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? "Water tank")}</div><div class="hl" style="color:${col}">${esc(headline)}</div>
          <div class="sb">${esc(`${fmtL(vol)}${c.capacity && this._n(c.capacity) !== null ? ` of ${fmtL(this._n(c.capacity))}` : ""}`)}</div></div>
      </div>
      ${lowTank ? `<div class="alert" style="background:${C.fault}1a;border:1px solid ${C.fault}55;color:${C.fault}">Tank is below the low-water level</div>` : ""}
      <div class="scene" style="background:${P.surf};border-color:${P.panelEdge}">${svg}${chips}</div>
      ${groups.map((g) => `<div class="box rows" style="padding:4px 12px">${g.title ? `<div class="sh">${esc(g.title)}</div>` : ""}${(g.rows ?? []).map((r) => this._row(r, WATER, P)).join("")}</div>`).join("")}
    </ha-card>`;
  }
}


// ── si-flow-card: the SI app's live energy flow (port of EnergyFlow) ──
const F_MIN = 15;
const fmtPow = (w) => { if (w === null || isNaN(w)) return "—"; const a = Math.abs(w); return a >= 1000 ? `${(a / 1000).toFixed(a >= 10000 ? 1 : 2)} kW` : `${Math.round(a)} W`; };
const flowDur = (w) => { const a = Math.abs(w); return a >= 5000 ? 1.6 : a >= 2500 ? 2.1 : a >= 1200 ? 2.7 : a >= 600 ? 3.4 : a >= 250 ? 4.2 : a >= 80 ? 5.2 : 6.2; };
const revCubic = (d) => { const n = (d.match(/-?[\d.]+/g) ?? []).map(Number); return n.length !== 8 ? d : `M ${n[6]} ${n[7]} C ${n[4]} ${n[5]}, ${n[2]} ${n[3]}, ${n[0]} ${n[1]}`; };
const ECM_COL = { Critical: "#ef4444", Cautious: "#f97316", Moderate: "#f59e0b", Comfortable: "#22c55e", Excellent: "#10b981" };
class SiFlowCard extends SiGeneric {
  static getStubConfig() { return { pv: "sensor.pv_power", grid: "sensor.grid_power", battery: "sensor.battery_power", soc: "sensor.battery_soc", load: "sensor.load_power" }; }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const SOLAR = "#f59e0b", IMP = "#ef4444", EXP = "#10b981", LOAD = P === PAL.light ? "#71717a" : "#a1a1aa", NONESS = "#fb923c";
    const pv = this._n(c.pv), grid = this._n(c.grid), bat = this._n(c.battery), soc = this._n(c.soc), load = this._n(c.load);
    const gv = this._n(c.grid_voltage), score = this._n(c.score);
    const tier = score !== null ? tierFor(score)[3] : this._s(c.tier)?.state;   // same tiers as the energy card
    const non = c.noness ? this._n(c.noness) : null;
    const live = !this._off(c.pv) || !this._off(c.soc);
    const gridState = gv === null ? (this._off(c.grid) ? "unknown" : "on") : gv >= 180 ? "on" : "off";
    const pvA = pv !== null && pv > F_MIN, gridDown = gridState === "off";
    const imp = !gridDown && grid !== null && grid > F_MIN, exp = !gridDown && grid !== null && grid < -F_MIN;
    const dis = bat !== null && bat > F_MIN, chg = bat !== null && bat < -F_MIN, loadA = load !== null && load > F_MIN;
    const socF = soc !== null ? Math.max(0, Math.min(100, soc)) / 100 : 0;
    const battCol = soc === null ? C.off : soc >= 50 ? "#10b981" : soc >= 20 ? "#f59e0b" : "#ef4444";
    const hasBranch = non !== null, nonA = non !== null && non > 50;
    const loads = c.noness_loads ?? ["geyser", "pool"];
    const outdoor = ["ev", "pool", "heater"].filter((l) => loads.includes(l));
    const SLOT = 72, slotX = (i) => 452 + i * SLOT;
    const VBW = hasBranch ? 500 + Math.max(0, outdoor.length - 1) * SLOT : 440;
    const flow = (d, color, w, active, rev) => {
      const path = rev ? revCubic(d) : d, dur = flowDur(w);
      let o = `<path d="${d}" fill="none" stroke="${P.track}" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>`;
      if (active) { o += `<path d="${path}" fill="none" stroke="${color}" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/>`;
        if (live) for (let i = 0; i < 3; i++) o += `<circle r="3.2" fill="${color}" style="filter:drop-shadow(0 0 3px ${color})"><animateMotion dur="${dur}s" begin="${(i * (dur / 3) - dur).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></circle>`; }
      return o;
    };
    const pyl = gridState === "on" ? "#34d399" : P.dim;
    const pylon = `<g fill="none" stroke="${pyl}" stroke-width="${gridState === "on" ? 1.8 : 1.5}" stroke-linecap="round" opacity="${gridDown ? 0.45 : 1}" ${gridState === "on" ? `style="filter:drop-shadow(0 0 4px #34d39966)"` : ""}>
      <path d="M 48 300 L 62 118"/><path d="M 84 300 L 70 118"/><path d="M 62 118 L 66 102 L 70 118"/><path d="M 34 132 L 98 132"/>
      <path d="M 46 132 L 63 152 M 86 132 L 69 152"/><path d="M 40 132 L 40 142 M 92 132 L 92 142"/>
      <path d="M 59 155 L 72 192 M 73 155 L 60 192" stroke-width="1.2"/><path d="M 57 196 L 75 240 M 75 196 L 57 240" stroke-width="1.2"/><path d="M 54 244 L 79 292 M 79 244 L 54 292" stroke-width="1.2"/>
      <path d="M 40 142 C 26 150, 12 152, 0 150" stroke-width="1.2" opacity=".7" ${gridDown ? `stroke-dasharray="3 4"` : ""}/></g>
      ${gridDown ? `<line x1="28" y1="108" x2="104" y2="290" stroke="#f87171" stroke-width="3" stroke-linecap="round"/>` : ""}`;
    const pool = (cx) => `<ellipse cx="${cx}" cy="296" rx="34" ry="9" fill="#22d3ee" fill-opacity="${nonA ? 0.28 : 0.1}" stroke="#22d3ee" stroke-opacity="${nonA ? 0.8 : 0.4}" stroke-width="1.5"/><path d="M ${cx - 20} 296 q 5 -4 10 0 q 5 4 10 0 q 5 -4 10 0 q 5 4 10 0" fill="none" stroke="#22d3ee" stroke-width="1.3" stroke-linecap="round" stroke-opacity="${nonA ? 0.9 : 0.35}"/>`;
    const hp = (cx) => `<rect x="${cx - 24}" y="262" width="48" height="36" rx="3" fill="${NONESS}" fill-opacity="${nonA ? 0.14 : 0.04}" stroke="${P.edge}" stroke-width="1.5"/><circle cx="${cx - 6}" cy="280" r="12" fill="none" stroke="${P.edge}" stroke-width="1.3"/><path d="M ${cx - 6} 270 q 6 6 0 10 q -6 4 0 10 M ${cx - 16} 280 q 6 -6 10 0 q 4 6 10 0" fill="none" stroke="${NONESS}" stroke-width="1.3" stroke-opacity="${nonA ? 0.9 : 0.35}"/>`;
    const svg = `<svg viewBox="0 0 ${VBW} 340" role="img" aria-label="Live energy flow">
      <line x1="16" y1="300" x2="${VBW - 16}" y2="300" stroke="${P.line}" stroke-width="1.5" stroke-linecap="round"/>
      ${pylon}
      <rect x="254" y="148" width="162" height="152" rx="3" fill="${P.surf}" fill-opacity=".3" stroke="${P.dim}" stroke-width="1.5"/>
      <path d="M 238 148 L 330 84 L 426 148" fill="none" stroke="${P.edge}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 288 300 L 288 240 Q 288 234 294 234 L 312 234 Q 318 234 318 240 L 318 300" fill="none" stroke="${P.dim}" stroke-width="1.5"/>
      <rect x="348" y="188" width="34" height="34" rx="4" fill="${SOLAR}" fill-opacity="${loadA ? 0.4 : 0.06}" stroke="${P.edge}" stroke-width="1.5"/>
      <path d="M 365 188 L 365 222 M 348 205 L 382 205" stroke="${P.dim}" stroke-width="1"/>
      <g transform="translate(249 140) rotate(-34.8)">${[0, 30, 60].map((x) => `<rect x="${x}" y="-21" width="26" height="18" rx="2" fill="${SOLAR}" fill-opacity="${pvA ? 0.3 : 0.1}" stroke="${SOLAR}" stroke-opacity="${pvA ? 0.9 : 0.45}" stroke-width="1.3"/>`).join("")}</g>
      <rect x="140" y="228" width="20" height="6" rx="2" fill="none" stroke="${P.edge}" stroke-width="1.5"/>
      <rect x="118" y="234" width="64" height="66" rx="6" fill="${P.surf}" fill-opacity=".3" stroke="${P.edge}" stroke-width="1.5"/>
      ${soc !== null ? `<rect x="124" y="${240 + 54 * (1 - socF)}" width="52" height="${54 * socF}" rx="2" fill="${battCol}" fill-opacity=".22"/><line x1="124" x2="176" y1="${240 + 54 * (1 - socF)}" y2="${240 + 54 * (1 - socF)}" stroke="${battCol}" stroke-width="1.5" stroke-opacity=".8"/>` : ""}
      <text x="150" y="272" text-anchor="middle" font-family="ui-monospace,monospace" font-size="15" font-weight="700" fill="${battCol}">${soc !== null ? Math.round(soc) + "%" : "—"}</text>
      ${flow("M 280 112 C 276 132, 266 152, 258 172", SOLAR, pv ?? 0, pvA, false)}
      ${flow("M 96 132 C 152 142, 196 172, 230 198", imp ? IMP : EXP, grid ?? 0, imp || exp, exp)}
      ${flow("M 168 236 C 200 244, 222 254, 248 250", dis ? IMP : EXP, bat ?? 0, dis || chg, chg)}
      ${flow("M 282 202 C 305 199, 326 200, 346 204", LOAD, load ?? 0, loadA, false)}
      ${hasBranch ? flow("M 278 250 C 330 288, 380 296, 420 293", NONESS, non, nonA, false) : ""}
      ${hasBranch ? `${loads.includes("geyser") ? `<rect x="332" y="250" width="32" height="46" rx="9" fill="${NONESS}" fill-opacity="${nonA ? 0.16 : 0.04}" stroke="${P.edge}" stroke-width="1.5"/><path d="M 340 276 q 4 -7 8 0 q 4 7 8 0" fill="none" stroke="${NONESS}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="${nonA ? 0.95 : 0.35}"/>` : ""}
        ${outdoor.map((l, i) => l === "heater" ? hp(slotX(i)) : l === "pool" ? pool(slotX(i)) : "").join("")}
        <text x="400" y="320" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" font-weight="700" fill="${nonA ? NONESS : "#71717a"}">${esc(fmtPow(non))}</text>
        <text x="400" y="331" text-anchor="middle" font-size="8" fill="#71717a" letter-spacing=".1em">NON-ESSENTIAL</text>` : ""}
      <rect x="230" y="170" width="52" height="78" rx="8" fill="${P.surf}" stroke="${P.edge}" stroke-width="1.5"/>
      <text x="256" y="196" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="800" fill="${SOLAR}" letter-spacing=".08em">SI</text>
      <g stroke="${P.dim}" stroke-width="1.2" stroke-linecap="round"><line x1="240" y1="210" x2="272" y2="210"/><line x1="240" y1="218" x2="272" y2="218"/><line x1="240" y1="226" x2="272" y2="226"/></g>
      <circle cx="256" cy="238" r="3" fill="${live ? "#10b981" : C.off}" ${live ? `style="filter:drop-shadow(0 0 3px #10b981)"` : ""}/>
    </svg>`;
    const tte = this._s(c.time_to_empty)?.state, ttf = this._s(c.time_to_full)?.state;
    const okT = (x) => x != null && !["unknown", "unavailable", "none", "None", ""].includes(x);
    const battTime = dis && okT(tte) ? `${tte}h to ${c.reserve_label ?? "20%"}` : chg && okT(ttf) ? `full in ${ttf}h` : null;
    const pvT = this._n(c.pv_today), loadT = this._n(c.load_today);
    const tcol = ECM_COL[tier] ?? C.muted;
    const chips =
      chip("left:4px;top:4px", "Grid", gridDown ? "0 W" : fmtPow(grid), gridDown || imp ? IMP : exp ? EXP : C.muted,
        [gridDown ? { t: "Grid down", c: "#f87171" } : { t: imp ? "Importing" : exp ? "Exporting" : "Idle" }, ...(gv !== null && !gridDown ? [{ t: `${gv.toFixed(0)} V` }] : [])]) +
      chip("right:4px;top:4px", "Solar PV", fmtPow(pv), pvA ? SOLAR : C.muted, pvT !== null ? [{ t: `${pvT.toFixed(1)} kWh today` }] : []) +
      chip("left:4px;bottom:4px", "Battery", fmtPow(bat), dis ? IMP : chg ? EXP : C.muted, [{ t: dis ? "Discharging" : chg ? "Charging" : "Idle" }, ...(battTime ? [{ t: battTime }] : [])]) +
      chip(hasBranch ? "right:4px;top:42%" : "right:4px;bottom:4px", "Load", fmtPow(load), loadA ? P.text : C.muted,
        [...(hasBranch && load !== null ? [{ t: `Essential ${fmtPow(Math.max(0, load - Math.max(0, non ?? 0)))}` }] : []), ...(loadT !== null ? [{ t: `${loadT.toFixed(1)} kWh today` }] : [])]) +
      (c.score ? `<div class="chip" style="left:50%;top:4px;transform:translateX(-50%);text-align:center;background:color-mix(in srgb, ${tcol} 10%, ${P.chip});border-color:${tcol}45">
        <div class="cl">ECM</div><div class="cv" style="color:${tcol}">${score !== null ? Math.round(score) : "—"}<span style="color:${P.sub};font-weight:400"> / 20</span></div>
        <div class="cs" style="color:${tcol};font-weight:600">${esc(tier ?? "—")}</div>
        <div style="position:relative;height:3px;width:72px;border-radius:999px;background:${P.track};overflow:hidden;margin-top:4px"><div style="position:absolute;inset:0 auto 0 0;width:${score !== null ? Math.max(0, Math.min(100, (score / 20) * 100)) : 0}%;background:linear-gradient(to right,#ef4444 0%,#f97316 25%,#f59e0b 50%,#22c55e 75%,#10b981 100%)"></div></div></div>` : "");
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card>
      ${c.title === false ? "" : `<div class="hd"><div class="ic" style="background:${SOLAR}1a;color:${SOLAR}"><ha-icon icon="mdi:solar-power-variant"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? "Energy flow")}</div><div class="hl" style="color:${gridDown ? C.fault : P.text}">${gridDown ? "Grid down — on battery" : pvA ? `Solar ${fmtPow(pv)}` : `House ${fmtPow(load)}`}</div>
        <div class="sb">${esc(soc !== null ? `Battery ${Math.round(soc)}%${battTime ? ` · ${battTime}` : ""}` : "")}</div></div></div>`}
      <div class="scene" style="background:${P.surf};border-color:${P.panelEdge};padding-bottom:48px">${svg}${chips}</div>
    </ha-card>`;
  }
}


// ── si-climate-card: an aircon (or any climate entity) in the SI style ──
// Setpoint taps are held for a moment and sent once: an IR aircon (SmartIR)
// gets one command per change, and a burst of them restarts the compressor
// delay every time. IR is one-way, so the card shows what was last SENT.
const CLIM = {
  cool: { c: "#38bdf8", t: "Cooling", i: "mdi:snowflake" },
  heat: { c: "#fb923c", t: "Heating", i: "mdi:fire" },
  heat_cool: { c: "#a78bfa", t: "Auto", i: "mdi:autorenew" },
  auto: { c: "#a78bfa", t: "Auto", i: "mdi:autorenew" },
  dry: { c: "#2dd4bf", t: "Drying", i: "mdi:water-percent" },
  fan_only: { c: "#a1a1aa", t: "Fan only", i: "mdi:fan" },
  off: { c: "#52525b", t: "Off", i: "mdi:power" },
};
const MODE_LBL = { off: "Off", cool: "Cool", heat: "Heat", fan_only: "Fan", dry: "Dry", heat_cool: "Auto", auto: "Auto" };
const cap = (s) => String(s).replace(/_/g, " ").replace(/^./, (m) => m.toUpperCase());
// The SI Server's sleep program text: "auto;21:00 cool 21;22:30 cool 22;00:00 fan Medium;06:00 off"
function parsePlan(txt) {
  const parts = String(txt ?? "").split(";").map((x) => x.trim()).filter(Boolean);
  let auto = false;
  if (parts[0] === "auto" || parts[0] === "manual") auto = parts.shift() === "auto";
  return { auto, stages: parts.map((f) => {
    const [at = "", mode = "", ...rest] = f.split(/\s+/);
    return { at, mode: mode === "fan_only" ? "fan" : mode, temp: rest.find((r) => /^\d+(\.\d+)?$/.test(r)) ?? "", fan: rest.find((r) => !/^\d+(\.\d+)?$/.test(r)) ?? "" };
  }) };
}
const stageTxt = (s) => `${s.mode === "fan" ? "Fan" : cap(s.mode)}${s.temp && s.mode !== "fan" && s.mode !== "off" ? ` ${s.temp}°` : ""}${s.fan && s.mode !== "off" ? ` · ${s.fan}` : ""}`;
const toMin = (t) => { const m = /^(\d\d):(\d\d)$/.exec(t); return m ? +m[1] * 60 + +m[2] : -1; };
function nextStage(stages) {
  if (stages.length < 2) return null;
  const d = new Date(), n = d.getHours() * 60 + d.getMinutes(), st = toMin(stages[0].at);
  const rel = (t) => (t - st + 1440) % 1440;
  return stages.slice(1).find((s) => rel(toMin(s.at)) > rel(n)) ?? null;
}
class SiClimateCard extends SiGeneric {
  static getStubConfig() { return { entity: "climate.aircon" }; }
  set hass(h) {
    this._hass = h;
    const s = h.states[this._cfg.entity], a = s?.attributes ?? {};
    const sl = this._cfg.sleep ? h.states[this._cfg.sleep] : null, pl = this._cfg.sleep_plan ? h.states[this._cfg.sleep_plan] : null;
    const sig = [s?.state, a.temperature, a.fan_mode, a.swing_mode, a.current_temperature, a.current_humidity,
      sl?.state, pl?.state, Math.floor(Date.now() / 60000), h.themes?.darkMode ? "d" : "l", JSON.stringify(this._ui)].join("|");
    if (sig !== this._sig) { this._sig = sig; this._render(); }
  }
  _click(e) {
    const el = e.target.closest("[data-act]");
    if (!el || !this._hass) return;
    const id = this._cfg.entity, a = el.dataset.act, v = el.dataset.v;
    if (a === "more") return this._more(id);
    if (a === "mode") {
      // switching the aircon off by hand ends a running sleep program, like the SI app
      if (v === "off" && this._cfg.sleep && this._s(this._cfg.sleep)?.state === "on") this._call("switch", "turn_off", { entity_id: this._cfg.sleep });
      return this._call("climate", "set_hvac_mode", { entity_id: id, hvac_mode: v });
    }
    if (a === "fan") return this._call("climate", "set_fan_mode", { entity_id: id, fan_mode: v });
    if (a === "swing") return this._call("climate", "set_swing_mode", { entity_id: id, swing_mode: v });
    if (a === "sleep") return this._call("switch", this._s(this._cfg.sleep)?.state === "on" ? "turn_off" : "turn_on", { entity_id: this._cfg.sleep });
    if (a === "plan") return this._more(this._cfg.sleep_plan);
    if (a === "set") {
      const at = this._s(id)?.attributes ?? {}, step = at.target_temp_step || 1;
      const cur = this._ui.pend ?? Number(at.temperature ?? 22);
      this._ui.pend = Math.min(at.max_temp ?? 30, Math.max(at.min_temp ?? 16, cur + Number(v) * step));
      this._render();
      clearTimeout(this._setT);
      this._setT = setTimeout(() => {
        const t = this._ui.pend; this._ui.pend = null;
        this._call("climate", "set_temperature", { entity_id: id, temperature: t });
      }, 1200);
    }
  }
  _render() {
    if (!this.shadowRoot || !this._cfg) return;
    const P = this._pal(), c = this._cfg;
    if (!this._hass) { this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}</style><ha-card></ha-card>`; return; }
    const s = this._s(c.entity), at = s?.attributes ?? {};
    const dead = !s || s.state === "unavailable";
    const mode = dead ? "off" : s.state;
    const m = CLIM[mode] ?? CLIM.off, on = !dead && mode !== "off";
    const col = dead ? C.muted : m.c;
    const tgt = this._ui.pend ?? at.temperature;
    const room = at.current_temperature, hum = at.current_humidity;
    const showTgt = ["cool", "heat", "heat_cool", "auto", "dry"].includes(mode);
    const headline = dead ? "Offline" : !on ? "Off" : showTgt && tgt != null ? `${m.t} to ${tgt}°` : m.t;
    const sub = [room != null ? `Room ${Number(room).toFixed(1)}°` : null, hum != null ? `${Math.round(hum)} % humidity` : null,
      on && at.fan_mode ? `Fan ${cap(at.fan_mode)}` : null].filter(Boolean).join(" · ");
    const modes = (at.hvac_modes ?? []).filter((x) => MODE_LBL[x]);
    const fans = at.fan_modes ?? [];
    const swings = at.swing_modes ?? [];
    const seg = (act, list, cur, color, lbl) => `<div class="seg ${dead ? "dis" : ""}">${list.map((x) => {
      const sel = x === cur;
      return `<button class="${sel ? "sel" : ""}" style="${sel ? `background:${color}26;color:${color}` : ""}" data-act="${act}" data-v="${esc(x)}">${esc(lbl(x))}</button>`;
    }).join("")}</div>`;
    const pending = this._ui.pend != null;
    this.shadowRoot.innerHTML = `<style>${STYLE(P)}${EXTRA_STYLE(P)}
      .dial { display:flex; align-items:center; justify-content:center; gap:22px; padding:6px 0 2px; }
      .dial button { width:48px; height:48px; border-radius:14px; border:1px solid ${P.line}; background:${P.surf}; color:${P.text}; font-size:24px; font-weight:600; cursor:pointer; }
      .dial button:disabled { opacity:.35; cursor:default; }
      .tv { text-align:center; min-width:120px; }
      .tv .n { font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:46px; font-weight:700; line-height:1; transition:color .3s; }
      .tv .n small { font-size:22px; }
      .tv .l { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:${P.sub}; margin-top:4px; font-weight:600; }
      .glab { font-size:10px; letter-spacing:.12em; text-transform:uppercase; color:${P.sub}; font-weight:600; margin-top:12px; }
      .ic.live ha-icon { animation:${mode === "fan_only" ? "spin 2.4s linear infinite" : "pulse 2.4s ease-in-out infinite"}; }
      @keyframes spin { to { transform:rotate(360deg); } }
      @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.55; } }
      .note { font-size:11px; color:${P.sub}; margin-top:10px; text-align:center; }
      .slp { display:flex; align-items:center; gap:8px; border:1px solid ${P.panelEdge}; border-radius:12px; padding:10px 12px; margin-top:8px; }
      .slt { flex:1; min-width:0; }
      .sln { font-size:14px; font-weight:600; }
      .sln small { font-weight:400; color:${P.sub}; font-size:12px; }
      .sls { font-size:12px; color:${P.sub}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .slb { border:0; background:transparent; color:${P.sub}; cursor:pointer; padding:4px; }
      .slb ha-icon { --mdc-icon-size:18px; }
      .slg { display:flex; align-items:center; gap:4px; padding:6px 12px; border-radius:999px; border:1px solid ${P.line}; background:${P.surf}; color:${P.text}; font:inherit; font-size:12px; font-weight:600; cursor:pointer; }
      .slg ha-icon { --mdc-icon-size:14px; }
    </style><ha-card>
      <div class="hd">
        <div class="ic click ${on ? "live" : ""}" data-act="more" style="background:${col}1f;color:${col};${on ? `box-shadow:0 0 18px ${col}33` : ""}"><ha-icon icon="${esc(c.icon ?? m.i)}"></ha-icon></div>
        <div class="ttl"><div class="kick">${esc(c.name ?? at.friendly_name ?? "Aircon")}</div><div class="hl" style="color:${on ? col : P.sub}">${esc(headline)}</div><div class="sb">${esc(sub)}</div></div>
        ${room != null ? `<div class="sp click" data-act="more"><div class="kick">Room</div><div class="v">${Number(room).toFixed(1)}°C</div></div>` : ""}
      </div>
      <div class="box" style="${on ? `border-color:${col}44;background:linear-gradient(180deg,${col}10,${P.panel})` : ""}">
        <div class="dial">
          <button data-act="set" data-v="-1" ${dead || !showTgt ? "disabled" : ""} aria-label="Colder">−</button>
          <div class="tv"><div class="n" style="color:${on && showTgt ? col : P.sub}">${tgt ?? "—"}<small>°</small></div>
            <div class="l">${pending ? "sending…" : showTgt ? "set to" : on ? m.t : "off"}</div></div>
          <button data-act="set" data-v="1" ${dead || !showTgt ? "disabled" : ""} aria-label="Warmer">+</button>
        </div>
        ${modes.length ? `<div class="glab">Mode</div>${seg("mode", modes, mode, col === C.muted ? P.sub : (CLIM[mode]?.c ?? col), (x) => MODE_LBL[x])}` : ""}
        ${fans.length ? `<div class="glab">Fan</div>${seg("fan", fans, at.fan_mode, on ? col : P.sub, cap)}` : ""}
        ${swings.length > 1 ? `<div class="glab">Swing</div>${seg("swing", swings, at.swing_mode, on ? col : P.sub, (x) => (x === "stop" || x === "off" ? "Fixed" : cap(x)))}` : ""}
        ${(() => {
          const sl = this._s(c.sleep);
          if (!c.sleep || !sl || sl.state === "unavailable") return "";
          const on = sl.state === "on", SLP = "#818cf8";
          const plan = parsePlan(this._s(c.sleep_plan)?.state);
          const nx = on ? nextStage(plan.stages) : null;
          const line = on ? (nx ? `Next: ${nx.at} ${stageTxt(nx)}` : "Last stage done")
            : plan.stages.map((x) => `${x.at} ${stageTxt(x)}`).join(" → ");
          return `<div class="glab">Sleep</div>
            <div class="slp" style="${on ? `border-color:${SLP}66;background:${SLP}14` : ""}">
              <div class="slt"><div class="sln" style="color:${on ? SLP : P.text}">${on ? "Sleep is on" : "Sleep program"}${!on && plan.auto ? ` <small>· starts ${esc(plan.stages[0]?.at ?? "")}</small>` : ""}</div>
                <div class="sls">${esc(line)}</div></div>
              ${c.sleep_plan ? `<button class="slb" data-act="plan" title="Edit the program (or in the SI app)"><ha-icon icon="mdi:cog-outline"></ha-icon></button>` : ""}
              <button class="slg" data-act="sleep" style="${on ? `background:${SLP};border-color:${SLP};color:#fff` : ""}"><ha-icon icon="mdi:weather-night"></ha-icon>${on ? "On" : "Start"}</button>
            </div>`;
        })()}
        ${c.note !== false ? `<div class="note">${esc(c.note ?? "Shows what was last sent — the aircon can't report back.")}</div>` : ""}
      </div>
    </ha-card>`;
  }
}

if (!customElements.get("si-heatpump-card")) customElements.define("si-heatpump-card", SiHeatpumpCard);
if (!customElements.get("si-geyser-card")) customElements.define("si-geyser-card", SiGeyserCard);
if (!customElements.get("si-energy-card")) customElements.define("si-energy-card", SiEnergyCard);
if (!customElements.get("si-loads-card")) customElements.define("si-loads-card", SiLoadsCard);
if (!customElements.get("si-panel-card")) customElements.define("si-panel-card", SiPanelCard);
if (!customElements.get("si-lights-card")) customElements.define("si-lights-card", SiLightsCard);
if (!customElements.get("si-water-card")) customElements.define("si-water-card", SiWaterCard);
if (!customElements.get("si-flow-card")) customElements.define("si-flow-card", SiFlowCard);
if (!customElements.get("si-climate-card")) customElements.define("si-climate-card", SiClimateCard);
window.customCards = window.customCards || [];
window.customCards.push(
  { type: "si-heatpump-card", name: "SI Heat Pump", description: "Solaire Intelligence pool heat pump — live scene, COP and controls" },
  { type: "si-geyser-card", name: "SI Geyser", description: "Solaire Intelligence solar geyser + heat pump — live scene and controls" },
  { type: "si-energy-card", name: "SI Energy", description: "Solar, house, battery, grid and the SI Surplus Scale" },
  { type: "si-loads-card", name: "SI Power users", description: "Every load's live watts, ranked, with what's left over" },
  { type: "si-flow-card", name: "SI Energy flow", description: "The SI app's live energy flow — pylon, house, inverter, battery, ECM" },
  { type: "si-water-card", name: "SI Water", description: "The SI Water tank scene — borehole, tank level, outflow" },
  { type: "si-lights-card", name: "SI Lights", description: "Rooms of tap tiles that glow when on" },
  { type: "si-climate-card", name: "SI Climate", description: "An aircon in the SI style — setpoint, mode, fan and swing" },
  { type: "si-panel-card", name: "SI Panel", description: "Any load in the SI style — header, alerts and rows of controls" },
);
