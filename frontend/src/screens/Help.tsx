// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataTable } from "@/blocks";

const { Button, Input, Label, Switch, Tabs, Empty } = UI;

const { Search, Check, FileText, ArrowLeft, AlertCircle, CheckCircle } = Icons;

const PRODUCT = "Project-whether";

const TOPICS = [
  {
    id: "search",
    title: "Find a city",
    body: "Type at least two letters in the search box on the Weather screen and press Enter. Every match shows its region and country, so Springfield, Illinois is never mistaken for Springfield, Missouri. If the provider finds nothing, you get a short 'no matching city' note instead of weather for the wrong place.",
    tag: "Search",
  },
  {
    id: "units",
    title: "Switch between °C and °F",
    body: "One toggle sits beside the city name. It changes the current temperature, feels-like, the 5-day highs and lows and all 24 hourly values at the same moment. On a first visit the unit follows your browser locale: °F for a United States locale, °C everywhere else.",
    tag: "Units",
  },
  {
    id: "favorites",
    title: "Save and reopen a city",
    body: "Choose Save city on the current weather card to add it to Favorites. Saving the same place twice does not create a second entry. Pick a favorite to load its current weather and both forecasts, or remove one to drop it from the list for good.",
    tag: "Favorites",
  },
  {
    id: "location",
    title: "Local weather when you open the app",
    body: "On load the browser asks once whether Project-whether may use your location. Allow it and your local conditions appear straight away. Decline it, or use a browser without geolocation, and the app simply waits for a search or a favorite. No error, nothing blocked.",
    tag: "Location",
  },
  {
    id: "storage",
    title: "Where your favorites and unit live",
    body: "Both are kept in this browser's local storage and nowhere else. There is no account and no sync, so a second laptop or a private window starts with an empty favorites list. Clearing site data for this app clears them too.",
    tag: "Storage",
  },
];

const ENV_LINES = ["# backend/.env", "OPENWEATHERMAP_API_KEY=<your-openweathermap-api-key>"];

const RUN_STEPS = [
  {
    id: 1,
    text: "Copy the example env file and paste your provider key into it.",
    cmd: "cp .env.example backend/.env",
  },
  {
    id: 2,
    text: "Install the backend dependencies and start the API.",
    cmd: "pip install -r requirements.txt && uvicorn app.main:app --reload",
  },
  {
    id: 3,
    text: "In another terminal, install the frontend dependencies and start the app.",
    cmd: "cd frontend && npm install && npm run dev",
  },
];

const ENDPOINT_COLUMNS = [
  { key: "path", label: "Endpoint" },
  { key: "purpose", label: "What it does" },
  { key: "params", label: "Query" },
  { key: "returns", label: "Returns" },
];

const ENDPOINT_ROWS = [
  {
    id: "geocode",
    path: "GET /api/geocode",
    purpose: "City search by name",
    params: "q, limit",
    returns: "name, state, country, lat, lon",
  },
  {
    id: "weather",
    path: "GET /api/weather",
    purpose: "Current conditions",
    params: "lat, lon, units",
    returns: "temp, feels_like, humidity, wind, condition",
  },
  {
    id: "forecast",
    path: "GET /api/forecast",
    purpose: "5-day and 24-hour forecast",
    params: "lat, lon, units",
    returns: "daily high and low, hourly temps, icons",
  },
  {
    id: "health",
    path: "GET /health",
    purpose: "Service and key check",
    params: "none",
    returns: "status, provider reachable",
  },
];

const TABS = [
  { key: "using", label: "Using the app" },
  { key: "setup", label: "Setup and keys" },
];

export default function Screen() {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState("using");
  const [query, setQuery] = React.useState("");
  const [unit, setUnit] = React.useState("C");
  const [health, setHealth] = React.useState("idle");
  const [checks, setChecks] = React.useState(0);
  const [copied, setCopied] = React.useState(false);
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ink = brand.primaryColor;
  const muted = brand.neutralColor + "C9";
  const line = brand.neutralColor + "26";
  const soft = brand.neutralColor + "0F";

  const q = query.trim().toLowerCase();
  const topics = q
    ? TOPICS.filter((t) => (t.title + " " + t.body + " " + t.tag).toLowerCase().includes(q))
    : TOPICS;

  const celsius = { temp: 7, feels: 4 };
  const show = (c) => (unit === "C" ? c : Math.round((c * 9) / 5 + 32));

  function runCheck() {
    setHealth("checking");
    const t = setTimeout(() => {
      setHealth(checks === 0 ? "error" : "ok");
      setChecks((c) => c + 1);
    }, 900);
    timers.current.push(t);
  }

  function copyEnv() {
    const text = ENV_LINES.join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    const t = setTimeout(() => setCopied(false), 2000);
    timers.current.push(t);
  }

  const css =
    ".pw-focus:focus-visible{outline:2px solid " +
    brand.accentColor +
    ";outline-offset:2px;border-radius:" +
    brand.radius +
    "}" +
    "@keyframes pwIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
    ".pw-in{animation:pwIn 200ms cubic-bezier(0.4,0,0.2,1) both}" +
    "@media (prefers-reduced-motion: reduce){.pw-in{animation:none}}";

  const cardStyle = {
    backgroundColor: "#fff",
    border: "1px solid " + line,
    borderRadius: brand.radius,
  };

  return (
    <div
      className="min-h-full w-full"
      style={{ backgroundColor: brand.backgroundColor, fontFamily: brand.fontBody, color: ink }}
    >
      <style>{css}</style>
      <div className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[62ch]">
            <h1
              className="font-extrabold tracking-tight"
              style={{ fontSize: "18px", fontFamily: brand.fontHeading }}
            >
              Help and setup
            </h1>
            <p className="mt-2" style={{ fontSize: "14px", lineHeight: 1.6, color: muted }}>
              How to search a city, switch units, keep favorites and allow local weather, plus the
              steps to run {PRODUCT} with your own provider key.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span style={{ fontSize: "12px", color: muted }}>Docs updated 4 Dec 2026</span>
            <Button
              variant="secondary"
              className="pw-focus min-h-[44px]"
              onClick={() => navigate("home")}
              style={{ borderRadius: "999px" }}
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to weather
            </Button>
          </div>
        </header>

        <div className="mt-6">
          <Tabs tabs={TABS} active={tab} onChange={setTab} />
        </div>

        {tab === "using" ? (
          <section
            key="using"
            aria-label="Using the app"
            className="pw-in mt-6 grid gap-4 lg:grid-cols-3"
          >
            <div className="lg:col-span-2" style={cardStyle}>
              <div className="p-4" style={{ borderBottom: "1px solid " + line }}>
                <h2
                  className="font-bold"
                  style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                >
                  The short tour
                </h2>
                <div className="mt-3 max-w-md">
                  <Label htmlFor="topic-search" style={{ fontSize: "12px", color: muted }}>
                    Search help topics
                  </Label>
                  <div className="relative mt-1">
                    <Search
                      size={14}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: muted }}
                    />
                    <Input
                      id="topic-search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="favorites, °F, location"
                      className="pw-focus pl-9"
                      style={{ fontSize: "14px", minHeight: "44px", borderRadius: brand.radius }}
                    />
                  </div>
                </div>
              </div>

              {topics.length === 0 ? (
                <div className="p-4">
                  <Empty
                    title={'Nothing here matches "' + query.trim() + '"'}
                    description="Try a word from the app itself, such as favorites, units or location. The setup steps and the endpoint list live on the Setup and keys tab."
                    action={
                      <Button
                        variant="secondary"
                        className="pw-focus min-h-[44px]"
                        onClick={() => setQuery("")}
                        style={{ borderRadius: "999px" }}
                      >
                        Clear search
                      </Button>
                    }
                  />
                </div>
              ) : (
                <ul className="list-none">
                  {topics.map((t, i) => (
                    <li
                      key={t.id}
                      className="pw-in p-4"
                      style={{
                        borderTop: i === 0 ? "none" : "1px solid " + line,
                        animationDelay: i * 30 + "ms",
                      }}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className="font-bold"
                          style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                        >
                          {t.title}
                        </h3>
                        <span
                          style={{
                            fontSize: "10px",
                            letterSpacing: "0.04em",
                            color: ink,
                            backgroundColor: soft,
                            borderRadius: "999px",
                            padding: "2px 10px",
                          }}
                        >
                          {t.tag}
                        </span>
                      </div>
                      <p
                        className="mt-2 max-w-[72ch]"
                        style={{ fontSize: "14px", lineHeight: 1.6, color: muted }}
                      >
                        {t.body}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-4">
              <div style={{ ...cardStyle, borderColor: brand.accentColor }}>
                <div className="p-4">
                  <h2
                    className="font-bold"
                    style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                  >
                    Try the unit toggle
                  </h2>
                  <p className="mt-1" style={{ fontSize: "12px", color: muted }}>
                    The same control you get on the Weather screen.
                  </p>

                  <div
                    role="group"
                    aria-label="Temperature unit"
                    className="mt-3 inline-flex p-1"
                    style={{ backgroundColor: soft, borderRadius: "999px" }}
                  >
                    {["C", "F"].map((u) => (
                      <button
                        key={u}
                        type="button"
                        aria-pressed={unit === u}
                        onClick={() => setUnit(u)}
                        className="pw-focus px-4 font-bold"
                        style={{
                          minHeight: "36px",
                          minWidth: "64px",
                          fontSize: "14px",
                          borderRadius: "999px",
                          backgroundColor: unit === u ? brand.accentColor : "transparent",
                          color: ink,
                          transition: "background-color 150ms cubic-bezier(0.4,0,0.2,1)",
                        }}
                      >
                        °{u}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span
                      className="font-extrabold"
                      style={{ fontSize: "18px", fontVariantNumeric: "tabular-nums" }}
                    >
                      {show(celsius.temp)}°{unit}
                    </span>
                    <span style={{ fontSize: "12px", color: muted }}>
                      Zürich, Zurich, CH at 09:40
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3" style={{ fontSize: "12px" }}>
                    <div>
                      <dt style={{ color: muted }}>Feels like</dt>
                      <dd className="font-bold" style={{ fontVariantNumeric: "tabular-nums" }}>
                        {show(celsius.feels)}°{unit}
                      </dd>
                    </div>
                    <div>
                      <dt style={{ color: muted }}>Condition</dt>
                      <dd className="font-bold">Light rain</dd>
                    </div>
                    <div>
                      <dt style={{ color: muted }}>Humidity</dt>
                      <dd className="font-bold" style={{ fontVariantNumeric: "tabular-nums" }}>
                        82%
                      </dd>
                    </div>
                    <div>
                      <dt style={{ color: muted }}>Wind</dt>
                      <dd className="font-bold" style={{ fontVariantNumeric: "tabular-nums" }}>
                        14 km/h
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3" style={{ fontSize: "12px", color: muted }}>
                    Switching here only changes this example. Your real preference is set on the
                    Weather screen.
                  </p>
                </div>
              </div>

              <div style={cardStyle}>
                <div className="p-4">
                  <h2
                    className="font-bold"
                    style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                  >
                    Kept in this browser
                  </h2>
                  <ul
                    className="mt-3 space-y-2 list-none"
                    style={{ fontSize: "14px", color: muted }}
                  >
                    {["Favorite cities", "Chosen unit, °C or °F", "Nothing else, no account"].map(
                      (item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check
                            size={14}
                            aria-hidden="true"
                            className="mt-1 shrink-0"
                            style={{ color: ink }}
                          />
                          <span>{item}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section key="setup" aria-label="Setup and keys" className="pw-in mt-6 space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2" style={cardStyle}>
                <div className="p-4 sm:p-6">
                  <h2
                    className="font-bold"
                    style={{ fontSize: "16px", fontFamily: brand.fontHeading }}
                  >
                    Add your weather provider key
                  </h2>
                  <p
                    className="mt-2 max-w-[70ch]"
                    style={{ fontSize: "14px", lineHeight: 1.6, color: muted }}
                  >
                    {PRODUCT} reads geocoding, current weather and forecasts through one provider
                    account. The key is read by the server only, so the browser never sees it. Paste
                    yours in place of the placeholder below.
                  </p>

                  <div className="relative mt-4">
                    <pre
                      className="overflow-x-auto p-4"
                      style={{
                        backgroundColor: brand.primaryColor,
                        color: brand.backgroundColor,
                        borderRadius: brand.radius,
                        fontSize: "14px",
                        lineHeight: 1.6,
                      }}
                    >
                      <code>
                        {ENV_LINES.map((l) => (
                          <span
                            key={l}
                            className="block"
                            style={{ opacity: l.startsWith("#") ? 0.6 : 1 }}
                          >
                            {l}
                          </span>
                        ))}
                      </code>
                    </pre>
                    <Button
                      variant="secondary"
                      onClick={copyEnv}
                      className="pw-focus absolute right-3 top-3 min-h-[36px]"
                      style={{ borderRadius: "999px", fontSize: "12px" }}
                    >
                      {copied ? (
                        <Check size={14} aria-hidden="true" />
                      ) : (
                        <FileText size={14} aria-hidden="true" />
                      )}
                      {copied ? "Copied" : "Copy env block"}
                    </Button>
                  </div>

                  <p
                    className="mt-3 flex items-start gap-2"
                    style={{ fontSize: "12px", color: muted }}
                  >
                    <AlertCircle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                    Keep backend/.env out of version control. If the key is missing the server stops
                    with a configuration error rather than calling the provider without one.
                  </p>

                  <h3
                    className="mt-6 font-bold"
                    style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                  >
                    Then run it
                  </h3>
                  <ol className="mt-3 space-y-3 list-none">
                    {RUN_STEPS.map((s) => (
                      <li key={s.id} className="flex gap-3" style={{ fontSize: "14px" }}>
                        <span
                          aria-hidden="true"
                          className="flex h-6 w-6 shrink-0 items-center justify-center font-bold"
                          style={{ backgroundColor: soft, borderRadius: "999px", fontSize: "12px" }}
                        >
                          {s.id}
                        </span>
                        <span>
                          <span style={{ color: muted }}>{s.text}</span>
                          <code
                            className="mt-1 block w-fit px-2 py-1"
                            style={{ backgroundColor: soft, borderRadius: "4px", fontSize: "14px" }}
                          >
                            {s.cmd}
                          </code>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div style={cardStyle}>
                <div className="p-4">
                  <h2
                    className="font-bold"
                    style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                  >
                    Check the backend
                  </h2>
                  <p className="mt-1" style={{ fontSize: "12px", color: muted }}>
                    Calls GET /health and reports whether a provider key is configured.
                  </p>

                  <div className="mt-4" aria-live="polite">
                    {health === "idle" && (
                      <p style={{ fontSize: "14px", color: muted }}>
                        Not checked yet in this session.
                      </p>
                    )}
                    {health === "checking" && (
                      <div aria-busy="true" className="space-y-2">
                        <div
                          className="h-4 w-2/3 animate-pulse"
                          style={{ backgroundColor: soft, borderRadius: "4px" }}
                        />
                        <div
                          className="h-4 w-full animate-pulse"
                          style={{ backgroundColor: soft, borderRadius: "4px" }}
                        />
                        <p style={{ fontSize: "12px", color: muted }}>Asking the server…</p>
                      </div>
                    )}
                    {health === "error" && (
                      <div
                        className="pw-in p-3"
                        style={{
                          border: "1px solid " + line,
                          borderLeft: "3px solid " + brand.accentColor,
                          borderRadius: brand.radius,
                        }}
                      >
                        <p
                          className="flex items-center gap-2 font-bold"
                          style={{ fontSize: "14px" }}
                        >
                          <AlertCircle size={14} aria-hidden="true" /> No provider key configured
                        </p>
                        <p
                          className="mt-2"
                          style={{ fontSize: "12px", lineHeight: 1.6, color: muted }}
                        >
                          The server answered, but OPENWEATHERMAP_API_KEY is unset, so geocoding,
                          weather and forecast all return 503. Add the key to backend/.env, restart,
                          then check again.
                        </p>
                      </div>
                    )}
                    {health === "ok" && (
                      <div
                        className="pw-in p-3"
                        style={{
                          border: "1px solid " + line,
                          borderLeft: "3px solid " + brand.primaryColor,
                          borderRadius: brand.radius,
                        }}
                      >
                        <p
                          className="flex items-center gap-2 font-bold"
                          style={{ fontSize: "14px" }}
                        >
                          <CheckCircle size={14} aria-hidden="true" /> Key accepted
                        </p>
                        <p
                          className="mt-2"
                          style={{ fontSize: "12px", lineHeight: 1.6, color: muted }}
                        >
                          Geocode, weather and forecast each replied in under 400 ms. Checked at
                          09:41.
                        </p>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={runCheck}
                    disabled={health === "checking"}
                    className="pw-focus mt-4 w-full min-h-[44px] font-bold"
                    style={{
                      backgroundColor: health === "checking" ? soft : brand.primaryColor,
                      color: health === "checking" ? muted : brand.backgroundColor,
                      borderRadius: "999px",
                      fontSize: "14px",
                      transition: "background-color 150ms cubic-bezier(0.4,0,0.2,1)",
                    }}
                  >
                    {health === "checking"
                      ? "Checking…"
                      : health === "idle"
                        ? "Run health check"
                        : "Check again"}
                  </Button>
                </div>
              </div>
            </div>

            <div style={cardStyle}>
              <div className="p-4" style={{ borderBottom: "1px solid " + line }}>
                <h2
                  className="font-bold"
                  style={{ fontSize: "15px", fontFamily: brand.fontHeading }}
                >
                  Endpoints the app calls
                </h2>
                <p className="mt-1" style={{ fontSize: "12px", color: muted }}>
                  The browser only ever talks to these. Each one proxies the provider and strips the
                  key from anything it returns.
                </p>
              </div>
              <div className="p-4" style={{ fontVariantNumeric: "tabular-nums" }}>
                <DataTable
                  columns={ENDPOINT_COLUMNS}
                  rows={ENDPOINT_ROWS}
                  searchKeys={["path", "purpose"]}
                  pageSize={8}
                  state="ready"
                  emptyText="No endpoint matches that name."
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
