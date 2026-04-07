import { useState, useEffect, useRef } from "react";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const STORAGE_KEY = "jeanlucs_v2";

const seed = {
  profile: { name: "Jean-Luc", goalWeight: 175, startWeight: 210, startDate: "2025-01-01" },
  weight: [
    { date: "2025-01-01", value: 210 },
    { date: "2025-01-15", value: 208.2 },
    { date: "2025-02-01", value: 205.8 },
    { date: "2025-02-15", value: 203.4 },
    { date: "2025-03-01", value: 201.1 },
    { date: "2025-03-15", value: 199.6 },
    { date: "2025-04-01", value: 197.8 },
    { date: "2025-04-07", value: 196.4 },
  ],
  nutrition: [
    { date: "2025-04-01", calories: 1840, protein: 145, carbs: 182, fat: 57 },
    { date: "2025-04-02", calories: 2080, protein: 160, carbs: 208, fat: 64 },
    { date: "2025-04-03", calories: 1760, protein: 136, carbs: 170, fat: 53 },
    { date: "2025-04-04", calories: 1910, protein: 150, carbs: 190, fat: 59 },
    { date: "2025-04-05", calories: 2020, protein: 158, carbs: 202, fat: 62 },
    { date: "2025-04-06", calories: 1680, protein: 132, carbs: 162, fat: 51 },
    { date: "2025-04-07", calories: 1790, protein: 142, carbs: 178, fat: 55 },
  ],
  workouts: [
    { date: "2025-04-01", type: "Strength", duration: 55, calories: 385, heartRate: 142, notes: "Upper body" },
    { date: "2025-04-02", type: "Outdoor Walk", duration: 42, calories: 210, heartRate: 118, notes: "Evening walk" },
    { date: "2025-04-04", type: "Strength", duration: 62, calories: 430, heartRate: 148, notes: "Leg day" },
    { date: "2025-04-05", type: "HIIT", duration: 28, calories: 350, heartRate: 168, notes: "Tabata" },
    { date: "2025-04-07", type: "Strength", duration: 50, calories: 360, heartRate: 144, notes: "Push day" },
  ],
  sleep: [
    { date: "2025-04-01", hours: 7.5, deep: 1.8, rem: 2.1, awake: 0.3 },
    { date: "2025-04-02", hours: 6.8, deep: 1.4, rem: 1.8, awake: 0.5 },
    { date: "2025-04-03", hours: 8.2, deep: 2.3, rem: 2.5, awake: 0.2 },
    { date: "2025-04-04", hours: 7.1, deep: 1.6, rem: 2.0, awake: 0.4 },
    { date: "2025-04-05", hours: 7.9, deep: 2.0, rem: 2.2, awake: 0.3 },
    { date: "2025-04-06", hours: 6.4, deep: 1.2, rem: 1.6, awake: 0.6 },
    { date: "2025-04-07", hours: 8.0, deep: 2.1, rem: 2.3, awake: 0.2 },
  ],
  measurements: [
    { date: "2025-01-01", chest: 44, waist: 38, hips: 42, arms: 15.0, thighs: 26 },
    { date: "2025-02-01", chest: 43.5, waist: 37, hips: 41.5, arms: 15.2, thighs: 25.5 },
    { date: "2025-03-01", chest: 43, waist: 36, hips: 41, arms: 15.4, thighs: 25 },
    { date: "2025-04-07", chest: 42.5, waist: 35, hips: 40.5, arms: 15.6, thighs: 24.5 },
  ],
};

const ACCENT = "#007AFF";
const GREEN = "#34C759";
const RED = "#FF3B30";
const ORANGE = "#FF9500";
const PURPLE = "#5856D6";
const GRAY = "#8E8E93";
const BG = "#F2F2F7";
const CARD = "#FFFFFF";

const fmt = {
  date: d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  weekday: d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" }),
  full: d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
};

function useData() {
  const [data, setData] = useState(() => {
    try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : seed; }
    catch { return seed; }
  });
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);
  return [data, setData];
}

const Tip = ({ active, payload, label, suffix = "" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(255,255,255,0.97)", border: "1px solid #E5E5EA", borderRadius: 12, padding: "8px 12px", fontSize: 13, boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}>
      <div style={{ color: GRAY, fontSize: 11, marginBottom: 3 }}>{label}</div>
      {payload.map((p, i) => <div key={i} style={{ fontWeight: 700, color: p.color || "#1C1C1E" }}>{p.name}: {p.value}{suffix}</div>)}
    </div>
  );
};

function Ring({ pct, size = 80, stroke = 8, color = ACCENT, label, sublabel }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * Math.min(pct / 100, 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F2F2F7" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.8s ease" }} />
        <text x={size / 2} y={size / 2 + 1} textAnchor="middle" dominantBaseline="middle"
          style={{ transform: "rotate(90deg)", transformOrigin: `${size / 2}px ${size / 2}px`, fontSize: 16, fontWeight: 700, fill: "#1C1C1E" }}>
          {Math.round(pct)}%
        </text>
      </svg>
      {label && <div style={{ fontSize: 12, fontWeight: 600, color: "#1C1C1E", textAlign: "center" }}>{label}</div>}
      {sublabel && <div style={{ fontSize: 11, color: GRAY, textAlign: "center" }}>{sublabel}</div>}
    </div>
  );
}

function Card({ children, style = {} }) {
  return <div style={{ background: CARD, borderRadius: 16, padding: "16px", boxShadow: "0 1px 0 rgba(0,0,0,0.05), 0 2px 12px rgba(0,0,0,0.04)", ...style }}>{children}</div>;
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: 13, fontWeight: 600, color: GRAY, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>{children}</div>;
}

function Delta({ value, suffix = "" }) {
  if (value === null || value === undefined) return null;
  const v = parseFloat(value);
  const color = v < 0 ? GREEN : v > 0 ? RED : GRAY;
  const icon = v < 0 ? "↓" : v > 0 ? "↑" : "—";
  return <span style={{ fontSize: 12, fontWeight: 600, color, background: color + "18", padding: "2px 7px", borderRadius: 20 }}>{icon} {Math.abs(v)}{suffix}</span>;
}

function WorkoutIcon({ type }) {
  const map = { "Strength": "🏋️", "Outdoor Walk": "🚶", "HIIT": "⚡", "Cardio": "🏃", "Yoga": "🧘", "Cycling": "🚴", "Other": "💪" };
  const colors = { "Strength": ACCENT, "Outdoor Walk": GREEN, "HIIT": ORANGE, "Cardio": GREEN, "Yoga": PURPLE, "Cycling": ORANGE, "Other": GRAY };
  return (
    <div style={{ width: 44, height: 44, borderRadius: 12, background: (colors[type] || GRAY) + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
      {map[type] || "💪"}
    </div>
  );
}

// ── TABS ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "home", icon: "⊙", label: "Today" },
  { id: "weight", icon: "⚖", label: "Weight" },
  { id: "nutrition", icon: "🥗", label: "Nutrition" },
  { id: "workouts", icon: "🏋", label: "Workouts" },
  { id: "sleep", icon: "🌙", label: "Sleep" },
  { id: "log", icon: "+", label: "Log" },
];

// ── LOG MODAL ─────────────────────────────────────────────────────────────────
function LogModal({ onClose, onSave }) {
  const [type, setType] = useState("weight");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [fields, setFields] = useState({});
  const [saved, setSaved] = useState(false);

  const f = (k, v) => setFields(p => ({ ...p, [k]: v }));

  function handleSave() {
    onSave({ type, date, fields });
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 800);
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 999, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }} onClick={onClose} />
      <div style={{ position: "relative", background: "#fff", borderRadius: "24px 24px 0 0", padding: "24px 20px 40px", display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ width: 36, height: 4, background: "#E5E5EA", borderRadius: 2, margin: "0 auto -8px" }} />
        <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>Log Entry</div>

        {/* Type selector */}
        <div style={{ display: "flex", background: BG, borderRadius: 12, padding: 3, gap: 3 }}>
          {["weight", "nutrition", "workout", "sleep"].map(t => (
            <button key={t} onClick={() => { setType(t); setFields({}); }} style={{
              flex: 1, padding: "8px 4px", borderRadius: 9, border: "none",
              background: type === t ? "#fff" : "transparent",
              color: type === t ? "#1C1C1E" : GRAY,
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              boxShadow: type === t ? "0 1px 4px rgba(0,0,0,0.12)" : "none",
              textTransform: "capitalize",
            }}>{t}</button>
          ))}
        </div>

        <input type="date" value={date} onChange={e => setDate(e.target.value)}
          style={{ width: "100%", padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 15, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />

        {type === "weight" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input type="number" placeholder="Weight (lbs) e.g. 195.5" value={fields.weight || ""}
              onChange={e => f("weight", e.target.value)}
              style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 15, fontFamily: "inherit", outline: "none" }} />
          </div>
        )}
        {type === "nutrition" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[["calories", "Calories (kcal)"], ["protein", "Protein (g)"], ["carbs", "Carbs (g)"], ["fat", "Fat (g)"]].map(([k, pl]) => (
              <input key={k} type="number" placeholder={pl} value={fields[k] || ""}
                onChange={e => f(k, e.target.value)}
                style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 14, fontFamily: "inherit", outline: "none" }} />
            ))}
          </div>
        )}
        {type === "workout" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <select value={fields.wtype || "Strength"} onChange={e => f("wtype", e.target.value)}
              style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 15, fontFamily: "inherit", background: "#fff", outline: "none" }}>
              {["Strength", "Cardio", "Outdoor Walk", "HIIT", "Yoga", "Cycling", "Other"].map(t => <option key={t}>{t}</option>)}
            </select>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <input type="number" placeholder="Duration (min)" value={fields.duration || ""} onChange={e => f("duration", e.target.value)}
                style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 14, fontFamily: "inherit", outline: "none" }} />
              <input type="number" placeholder="Calories burned" value={fields.calories || ""} onChange={e => f("calories", e.target.value)}
                style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 14, fontFamily: "inherit", outline: "none" }} />
            </div>
            <input type="text" placeholder="Notes (optional)" value={fields.notes || ""} onChange={e => f("notes", e.target.value)}
              style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 14, fontFamily: "inherit", outline: "none" }} />
          </div>
        )}
        {type === "sleep" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[["hours", "Total hours"], ["deep", "Deep sleep (hrs)"], ["rem", "REM (hrs)"], ["awake", "Awake (hrs)"]].map(([k, pl]) => (
              <input key={k} type="number" placeholder={pl} value={fields[k] || ""} step="0.1"
                onChange={e => f(k, e.target.value)}
                style={{ padding: "12px 14px", border: "1.5px solid #E5E5EA", borderRadius: 12, fontSize: 14, fontFamily: "inherit", outline: "none" }} />
            ))}
          </div>
        )}

        <button onClick={handleSave} style={{
          background: saved ? GREEN : ACCENT, color: "#fff", border: "none", borderRadius: 14,
          padding: "16px", fontSize: 16, fontWeight: 700, cursor: "pointer", transition: "background 0.3s",
          letterSpacing: "-0.01em",
        }}>
          {saved ? "✓ Saved!" : "Save to Health"}
        </button>
      </div>
    </div>
  );
}

// ── HOME ──────────────────────────────────────────────────────────────────────
function HomeTab({ data }) {
  const latest = data.weight[data.weight.length - 1];
  const prev = data.weight[data.weight.length - 2];
  const totalLost = (data.profile.startWeight - latest.value).toFixed(1);
  const toGoal = (latest.value - data.profile.goalWeight).toFixed(1);
  const pct = Math.min(100, ((data.profile.startWeight - latest.value) / (data.profile.startWeight - data.profile.goalWeight) * 100));
  const delta = (latest.value - prev.value).toFixed(1);
  const todaySleep = data.sleep[data.sleep.length - 1];
  const todayNutrition = data.nutrition[data.nutrition.length - 1];
  const recentWorkout = data.workouts[data.workouts.length - 1];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Hero greeting */}
      <div style={{ padding: "8px 0 4px" }}>
        <div style={{ fontSize: 13, color: GRAY, fontWeight: 500 }}>{greeting}</div>
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.04em", color: "#1C1C1E" }}>Jean-Luc 👋</div>
      </div>

      {/* Journey ring + stats */}
      <Card>
        <SectionLabel>Journey Progress</SectionLabel>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Ring pct={pct} size={90} stroke={9} color={GREEN} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, color: GRAY, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>Current</div>
                <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.03em" }}>{latest.value} <span style={{ fontSize: 14, fontWeight: 500, color: GRAY }}>lbs</span></div>
              </div>
              <Delta value={delta} suffix=" lbs" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div style={{ background: GREEN + "12", borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ fontSize: 10, color: GREEN, fontWeight: 700, textTransform: "uppercase" }}>Lost</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: GREEN, letterSpacing: "-0.02em" }}>{totalLost}</div>
                <div style={{ fontSize: 10, color: GREEN }}>lbs</div>
              </div>
              <div style={{ background: ACCENT + "12", borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ fontSize: 10, color: ACCENT, fontWeight: 700, textTransform: "uppercase" }}>To go</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: ACCENT, letterSpacing: "-0.02em" }}>{toGoal}</div>
                <div style={{ fontSize: 10, color: ACCENT }}>lbs</div>
              </div>
            </div>
          </div>
        </div>
        {/* Progress bar */}
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: GRAY, marginBottom: 6 }}>
            <span>Start: {data.profile.startWeight} lbs</span>
            <span>Goal: {data.profile.goalWeight} lbs</span>
          </div>
          <div style={{ background: BG, borderRadius: 100, height: 6 }}>
            <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${GREEN}, #30D158)`, borderRadius: 100, transition: "width 1.2s ease" }} />
          </div>
        </div>
      </Card>

      {/* Mini weight chart */}
      <Card>
        <SectionLabel>Weight This Month</SectionLabel>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={data.weight} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <defs>
              <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={GREEN} stopOpacity={0.2} />
                <stop offset="100%" stopColor={GREEN} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: GRAY }} tickFormatter={fmt.date} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: GRAY }} domain={["dataMin - 2", "dataMax + 2"]} />
            <Tooltip content={<Tip suffix=" lbs" />} />
            <ReferenceLine y={data.profile.goalWeight} stroke={RED} strokeDasharray="4 4" />
            <Area type="monotone" dataKey="value" name="Weight" stroke={GREEN} strokeWidth={2.5} fill="url(#wg)" dot={false} activeDot={{ r: 5, fill: GREEN }} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Today's stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        <Card style={{ padding: 12, textAlign: "center" }}>
          <div style={{ fontSize: 22 }}>🔥</div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", color: ORANGE }}>{todayNutrition?.calories || "—"}</div>
          <div style={{ fontSize: 10, color: GRAY, fontWeight: 600, textTransform: "uppercase" }}>kcal</div>
        </Card>
        <Card style={{ padding: 12, textAlign: "center" }}>
          <div style={{ fontSize: 22 }}>🌙</div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", color: PURPLE }}>{todaySleep?.hours || "—"}</div>
          <div style={{ fontSize: 10, color: GRAY, fontWeight: 600, textTransform: "uppercase" }}>hrs sleep</div>
        </Card>
        <Card style={{ padding: 12, textAlign: "center" }}>
          <div style={{ fontSize: 22 }}>💪</div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", color: ACCENT }}>{recentWorkout?.duration || "—"}</div>
          <div style={{ fontSize: 10, color: GRAY, fontWeight: 600, textTransform: "uppercase" }}>min</div>
        </Card>
      </div>

      {/* Last workout */}
      {recentWorkout && (
        <Card>
          <SectionLabel>Last Workout</SectionLabel>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <WorkoutIcon type={recentWorkout.type} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{recentWorkout.type}</div>
              <div style={{ fontSize: 13, color: GRAY }}>{recentWorkout.notes}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{recentWorkout.duration}m</div>
              <div style={{ fontSize: 12, color: GRAY }}>{recentWorkout.calories} kcal</div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// ── WEIGHT TAB ────────────────────────────────────────────────────────────────
function WeightTab({ data }) {
  const w = data.weight;
  const latest = w[w.length - 1];
  const prev = w[w.length - 2];
  const totalLost = (data.profile.startWeight - latest.value).toFixed(1);
  const pct = Math.min(100, ((data.profile.startWeight - latest.value) / (data.profile.startWeight - data.profile.goalWeight) * 100)).toFixed(1);
  const delta = (latest.value - prev.value).toFixed(1);
  const weeklyAvg = (w.slice(-4).reduce((s, x) => s + x.value, 0) / Math.min(4, w.length)).toFixed(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em" }}>Weight</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[
          { label: "Current", value: latest.value, unit: "lbs", color: "#1C1C1E", delta },
          { label: "Total Lost", value: totalLost, unit: "lbs", color: GREEN },
          { label: "Weekly Avg", value: weeklyAvg, unit: "lbs", color: ACCENT },
          { label: "Progress", value: pct, unit: "%", color: PURPLE },
        ].map(({ label, value, unit, color, delta: d }) => (
          <Card key={label} style={{ padding: "14px 16px" }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: GRAY, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color, letterSpacing: "-0.03em" }}>{value}<span style={{ fontSize: 14, fontWeight: 500, color: GRAY, marginLeft: 3 }}>{unit}</span></div>
            {d !== undefined && <div style={{ marginTop: 4 }}><Delta value={d} suffix=" lbs" /></div>}
          </Card>
        ))}
      </div>

      <Card>
        <SectionLabel>Full History</SectionLabel>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={w} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
            <defs>
              <linearGradient id="wg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={GREEN} stopOpacity={0.25} />
                <stop offset="100%" stopColor={GREEN} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: GRAY }} tickFormatter={fmt.date} />
            <YAxis tick={{ fontSize: 10, fill: GRAY }} domain={[data.profile.goalWeight - 4, data.profile.startWeight + 2]} />
            <Tooltip content={<Tip suffix=" lbs" />} />
            <ReferenceLine y={data.profile.goalWeight} stroke={RED} strokeDasharray="5 5" label={{ value: `Goal ${data.profile.goalWeight}`, position: "insideTopRight", fontSize: 10, fill: RED }} />
            <Area type="monotone" dataKey="value" name="Weight" stroke={GREEN} strokeWidth={2.5} fill="url(#wg2)" dot={{ r: 3, fill: GREEN, strokeWidth: 0 }} activeDot={{ r: 6 }} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "14px 16px 0" }}><SectionLabel>Log</SectionLabel></div>
        {[...w].reverse().map((entry, i, arr) => {
          const chg = i < arr.length - 1 ? (entry.value - arr[i + 1].value).toFixed(1) : null;
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderTop: i > 0 ? "1px solid #F2F2F7" : "1px solid #F2F2F7" }}>
              <div style={{ fontSize: 14, color: GRAY }}>{fmt.full(entry.date)}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {chg !== null && <Delta value={chg} suffix="" />}
                <div style={{ fontSize: 16, fontWeight: 700 }}>{entry.value} lbs</div>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// ── NUTRITION TAB ─────────────────────────────────────────────────────────────
function NutritionTab({ data }) {
  const n = data.nutrition;
  const avg = k => Math.round(n.reduce((s, x) => s + x[k], 0) / n.length);
  const todayN = n[n.length - 1];
  const goalCal = 1800;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em" }}>Nutrition</div>

      {/* Today's macros rings */}
      <Card>
        <SectionLabel>Today's Macros</SectionLabel>
        <div style={{ display: "flex", justifyContent: "space-around", padding: "8px 0" }}>
          <Ring pct={(todayN.calories / goalCal) * 100} color={ORANGE} label={`${todayN.calories}`} sublabel="kcal" />
          <Ring pct={(todayN.protein / 160) * 100} color={GREEN} label={`${todayN.protein}g`} sublabel="protein" />
          <Ring pct={(todayN.carbs / 200) * 100} color={ACCENT} label={`${todayN.carbs}g`} sublabel="carbs" />
          <Ring pct={(todayN.fat / 65) * 100} color={RED} label={`${todayN.fat}g`} sublabel="fat" />
        </div>
      </Card>

      <Card>
        <SectionLabel>Calories — 7 Days</SectionLabel>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={n} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: GRAY }} tickFormatter={fmt.weekday} />
            <YAxis tick={{ fontSize: 10, fill: GRAY }} domain={[1200, 2400]} />
            <Tooltip content={<Tip suffix=" kcal" />} />
            <ReferenceLine y={goalCal} stroke={ACCENT} strokeDasharray="4 4" />
            <Bar dataKey="calories" name="Calories" fill={ORANGE} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <SectionLabel>Macros — 7 Days</SectionLabel>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={n} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: GRAY }} tickFormatter={fmt.weekday} />
            <YAxis tick={{ fontSize: 10, fill: GRAY }} />
            <Tooltip content={<Tip suffix="g" />} />
            <Bar dataKey="protein" name="Protein" fill={GREEN} stackId="m" />
            <Bar dataKey="carbs" name="Carbs" fill={ACCENT} stackId="m" />
            <Bar dataKey="fat" name="Fat" fill={RED} radius={[5, 5, 0, 0]} stackId="m" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
        {[["Avg Cal", avg("calories"), "kcal", ORANGE], ["Avg Pro", avg("protein"), "g", GREEN], ["Avg Carb", avg("carbs"), "g", ACCENT], ["Avg Fat", avg("fat"), "g", RED]].map(([l, v, u, c]) => (
          <Card key={l} style={{ padding: "10px 8px", textAlign: "center" }}>
            <div style={{ fontSize: 10, color: GRAY, fontWeight: 600, textTransform: "uppercase", marginBottom: 2 }}>{l}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: c, letterSpacing: "-0.02em" }}>{v}</div>
            <div style={{ fontSize: 10, color: GRAY }}>{u}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── WORKOUTS TAB ──────────────────────────────────────────────────────────────
function WorkoutsTab({ data }) {
  const w = data.workouts;
  const totalMin = w.reduce((s, x) => s + x.duration, 0);
  const totalCal = w.reduce((s, x) => s + x.calories, 0);
  const avgHR = Math.round(w.reduce((s, x) => s + (x.heartRate || 140), 0) / w.length);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em" }}>Workouts</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[["Sessions", w.length, "", ACCENT], ["Total Time", Math.round(totalMin / 60) + "h " + (totalMin % 60) + "m", "", GREEN], ["Calories", totalCal, "kcal", ORANGE]].map(([l, v, u, c]) => (
          <Card key={l} style={{ padding: "12px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 10, color: GRAY, fontWeight: 600, textTransform: "uppercase" }}>{l}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: c, letterSpacing: "-0.02em", marginTop: 2 }}>{v}</div>
            {u && <div style={{ fontSize: 10, color: GRAY }}>{u}</div>}
          </Card>
        ))}
      </div>

      <Card>
        <SectionLabel>Duration by Session</SectionLabel>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={w} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: GRAY }} tickFormatter={fmt.date} />
            <YAxis tick={{ fontSize: 10, fill: GRAY }} />
            <Tooltip content={<Tip suffix=" min" />} />
            <Bar dataKey="duration" name="Duration" fill={ACCENT} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[...w].reverse().map((wo, i) => (
          <Card key={i} style={{ padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <WorkoutIcon type={wo.type} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{wo.type}</div>
                <div style={{ fontSize: 12, color: GRAY }}>{wo.notes} · {fmt.date(wo.date)}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{wo.duration}<span style={{ fontSize: 12, color: GRAY, fontWeight: 400 }}>m</span></div>
                <div style={{ fontSize: 12, color: ORANGE }}>{wo.calories} kcal</div>
                {wo.heartRate && <div style={{ fontSize: 11, color: RED }}>❤️ {wo.heartRate}</div>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── SLEEP TAB ─────────────────────────────────────────────────────────────────
function SleepTab({ data }) {
  const s = data.sleep;
  const avg = k => (s.reduce((sum, x) => sum + x[k], 0) / s.length).toFixed(1);
  const todayS = s[s.length - 1];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.04em" }}>Sleep</div>

      {/* Tonight's breakdown */}
      <Card>
        <SectionLabel>Last Night</SectionLabel>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-0.04em", color: PURPLE }}>{todayS.hours}</div>
            <div style={{ fontSize: 13, color: GRAY }}>hours</div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            {[["Deep", todayS.deep, PURPLE], ["REM", todayS.rem, ACCENT], ["Awake", todayS.awake, ORANGE]].map(([l, v, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ fontSize: 11, color: GRAY, width: 40 }}>{l}</div>
                <div style={{ flex: 1, background: BG, borderRadius: 100, height: 6 }}>
                  <div style={{ width: `${(v / todayS.hours) * 100}%`, height: "100%", background: c, borderRadius: 100 }} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: c, width: 30 }}>{v}h</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <SectionLabel>Sleep — 7 Days</SectionLabel>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={s} margin={{ top: 4, right: 4, bottom: 0, left: -28 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F2F2F7" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: GRAY }} tickFormatter={fmt.weekday} />
            <YAxis tick={{ fontSize: 10, fill: GRAY }} domain={[0, 10]} />
            <Tooltip content={<Tip suffix=" hrs" />} />
            <ReferenceLine y={8} stroke={GREEN} strokeDasharray="4 4" />
            <Bar dataKey="deep" name="Deep" fill={PURPLE} stackId="s" />
            <Bar dataKey="rem" name="REM" fill={ACCENT} stackId="s" />
            <Bar dataKey="awake" name="Awake" fill={ORANGE} stackId="s" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[["Avg Total", avg("hours"), "hrs", PURPLE], ["Avg Deep", avg("deep"), "hrs", ACCENT], ["Avg REM", avg("rem"), "hrs", GREEN]].map(([l, v, u, c]) => (
          <Card key={l} style={{ padding: "12px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 10, color: GRAY, fontWeight: 600, textTransform: "uppercase" }}>{l}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: c, letterSpacing: "-0.02em" }}>{v}</div>
            <div style={{ fontSize: 10, color: GRAY }}>{u}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useData();
  const [tab, setTab] = useState("home");
  const [showLog, setShowLog] = useState(false);

  function handleSave({ type, date, fields }) {
    setData(prev => {
      const next = { ...prev };
      if (type === "weight" && fields.weight) {
        next.weight = [...prev.weight, { date, value: parseFloat(fields.weight) }].sort((a, b) => a.date.localeCompare(b.date));
      } else if (type === "nutrition" && fields.calories) {
        next.nutrition = [...prev.nutrition, {
          date,
          calories: parseInt(fields.calories) || 0,
          protein: parseInt(fields.protein) || 0,
          carbs: parseInt(fields.carbs) || 0,
          fat: parseInt(fields.fat) || 0,
        }].sort((a, b) => a.date.localeCompare(b.date));
      } else if (type === "workout" && fields.duration) {
        next.workouts = [...prev.workouts, {
          date, type: fields.wtype || "Strength",
          duration: parseInt(fields.duration) || 0,
          calories: parseInt(fields.calories) || 0,
          heartRate: 140,
          notes: fields.notes || "",
        }].sort((a, b) => a.date.localeCompare(b.date));
      } else if (type === "sleep" && fields.hours) {
        next.sleep = [...prev.sleep, {
          date,
          hours: parseFloat(fields.hours) || 0,
          deep: parseFloat(fields.deep) || 0,
          rem: parseFloat(fields.rem) || 0,
          awake: parseFloat(fields.awake) || 0,
        }].sort((a, b) => a.date.localeCompare(b.date));
      }
      return next;
    });
  }

  const tabContent = {
    home: <HomeTab data={data} />,
    weight: <WeightTab data={data} />,
    nutrition: <NutritionTab data={data} />,
    workouts: <WorkoutsTab data={data} />,
    sleep: <SleepTab data={data} />,
  };

  return (
    <div style={{ fontFamily: "-apple-system, 'SF Pro Text', BlinkMacSystemFont, sans-serif", background: BG, minHeight: "100vh", maxWidth: 430, margin: "0 auto", position: "relative" }}>
      {/* Status bar placeholder */}
      <div style={{ height: 44, background: BG }} />

      {/* Scrollable content */}
      <div style={{ padding: "0 16px 100px", overflowY: "auto" }}>
        {tab !== "log" ? tabContent[tab] : null}
      </div>

      {/* Bottom tab bar */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 430,
        background: "rgba(255,255,255,0.92)", backdropFilter: "blur(20px) saturate(180%)",
        borderTop: "1px solid rgba(0,0,0,0.08)",
        display: "flex", alignItems: "flex-start", padding: "8px 0 24px",
        zIndex: 100,
      }}>
        {TABS.map(t => {
          const active = tab === t.id;
          const isLog = t.id === "log";
          return (
            <button key={t.id} onClick={() => { if (isLog) setShowLog(true); else setTab(t.id); }} style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              border: "none", background: "transparent", cursor: "pointer", padding: "4px 0",
            }}>
              {isLog ? (
                <div style={{
                  width: 44, height: 44, borderRadius: 22, background: ACCENT,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 26, color: "#fff", fontWeight: 300, lineHeight: 1,
                  boxShadow: `0 4px 16px ${ACCENT}60`, marginTop: -20,
                }}>+</div>
              ) : (
                <div style={{ fontSize: 20, opacity: active ? 1 : 0.4, transition: "opacity 0.15s" }}>{t.icon}</div>
              )}
              <div style={{ fontSize: 10, fontWeight: 600, color: isLog ? ACCENT : active ? ACCENT : GRAY, transition: "color 0.15s" }}>
                {t.label}
              </div>
              {active && !isLog && <div style={{ width: 4, height: 4, borderRadius: 2, background: ACCENT, marginTop: -1 }} />}
            </button>
          );
        })}
      </div>

      {showLog && <LogModal onClose={() => setShowLog(false)} onSave={handleSave} />}
    </div>
  );
}