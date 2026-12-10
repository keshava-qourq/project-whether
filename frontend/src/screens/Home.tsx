// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";

const {
  Button,
  Input,
  Label,
  Badge,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Separator,
  Tabs,
  Stat,
  Empty,
} = UI;

const { Plus, Search, Check, X, ChevronRight, Home, FileText, Clock, AlertCircle, CheckCircle } =
  Icons;

// Weather, route: home. Current conditions, 24-hour and 5-day forecasts, units, favorites.
const SURFACE = "#ffffff";
const HAIRLINE = "rgba(42,53,71,0.14)";
const MUTED = "rgba(42,53,71,0.66)";
const ON_DARK = "rgba(255,255,255,0.74)";

const CITIES = [
  {
    id: "rotterdam",
    name: "Rotterdam",
    region: "South Holland",
    country: "Netherlands",
    temp: 6,
    feels: 3,
    hum: 84,
    wind: 23,
    gust: 38,
    cond: "Light rain",
    icon: "rain",
    obs: "12:40",
    seed: 0,
  },
  {
    id: "lisbon",
    name: "Lisbon",
    region: "Lisboa",
    country: "Portugal",
    temp: 16,
    feels: 15,
    hum: 62,
    wind: 14,
    gust: 22,
    cond: "Partly cloudy",
    icon: "part",
    obs: "11:40",
    seed: 3,
  },
  {
    id: "portland-or",
    name: "Portland",
    region: "Oregon",
    country: "United States",
    temp: 4,
    feels: 1,
    hum: 88,
    wind: 11,
    gust: 19,
    cond: "Steady drizzle",
    icon: "rain",
    obs: "03:40",
    seed: 1,
  },
  {
    id: "portland-me",
    name: "Portland",
    region: "Maine",
    country: "United States",
    temp: -3,
    feels: -9,
    hum: 71,
    wind: 27,
    gust: 44,
    cond: "Snow showers",
    icon: "snow",
    obs: "06:40",
    seed: 4,
  },
  {
    id: "sapporo",
    name: "Sapporo",
    region: "Hokkaido",
    country: "Japan",
    temp: -5,
    feels: -11,
    hum: 78,
    wind: 19,
    gust: 31,
    cond: "Heavy snow",
    icon: "snow",
    obs: "20:40",
    seed: 4,
  },
  {
    id: "nairobi",
    name: "Nairobi",
    region: "Nairobi County",
    country: "Kenya",
    temp: 24,
    feels: 25,
    hum: 54,
    wind: 12,
    gust: 20,
    cond: "Sunny spells",
    icon: "part",
    obs: "11:15",
    seed: 2,
    stale: true,
  },
  {
    id: "reykjavik",
    name: "Reykjavík",
    region: "Capital Region",
    country: "Iceland",
    temp: -1,
    feels: -7,
    hum: 80,
    wind: 42,
    gust: 67,
    cond: "Blowing sleet",
    icon: "rain",
    obs: "11:40",
    seed: 0,
    fail: true,
  },
  {
    id: "melbourne",
    name: "Melbourne",
    region: "Victoria",
    country: "Australia",
    temp: 27,
    feels: 28,
    hum: 41,
    wind: 18,
    gust: 29,
    cond: "Clear",
    icon: "sun",
    obs: "23:40",
    seed: 2,
  },
];
const BY_ID = {};
CITIES.forEach((c) => {
  BY_ID[c.id] = c;
});

const DAY_LABELS = ["Thu 10 Dec", "Fri 11 Dec", "Sat 12 Dec", "Sun 13 Dec", "Mon 14 Dec"];
const DAY_KINDS = [
  ["rain", "Showers"],
  ["cloud", "Overcast"],
  ["sun", "Clear spells"],
  ["part", "Sun and cloud"],
  ["snow", "Snow"],
];
const DRIFT = [
  [2, -2],
  [1, -4],
  [4, -1],
  [0, -5],
  [3, -3],
];
const makeDays = (c) =>
  DAY_LABELS.map((label, i) => {
    const k = (i + c.seed) % 5;
    return {
      label,
      hi: c.temp + DRIFT[k][0] + (i % 2),
      lo: c.temp + DRIFT[k][1] - (i % 3),
      icon: DAY_KINDS[k][0],
      cond: DAY_KINDS[k][1],
    };
  });
const HOUR_SHAPE = [
  0, 0, -1, -1, -2, -2, -3, -3, -4, -4, -3, -2, -1, 0, 1, 2, 2, 3, 3, 2, 1, 1, 0, -1,
];
const makeHours = (c) =>
  HOUR_SHAPE.map((d, i) => {
    const h = (13 + i) % 24;
    const night = h >= 19 || h < 6;
    const icon = i % 6 === 3 ? "cloud" : night && c.icon === "sun" ? "cloud" : c.icon;
    return { key: i, label: String(h).padStart(2, "0") + ":00", t: c.temp + d, icon };
  });

const toUnit = (c, u) => (u === "F" ? Math.round(c * 1.8 + 32) : Math.round(c));
const windText = (kph, u) => (u === "F" ? Math.round(kph * 0.621) + " mph" : kph + " km/h");

const CLOUD = "M7 18.4h9.5a3.5 3.5 0 0 0 .2-7 5.1 5.1 0 0 0-9.8 1.3A3 3 0 0 0 7 18.4Z";
const Glyph = ({ kind, size = 24, tone = "currentColor" }) => {
  const s = {
    fill: "none",
    stroke: tone,
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ display: "block", flex: "none" }}
    >
      {kind === "sun" && (
        <g {...s}>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
        </g>
      )}
      {kind === "part" && (
        <g {...s}>
          <circle cx="8.6" cy="8" r="2.8" />
          <path d="M8.6 2.3v1.4M2.9 8h1.4M4.6 4 5.6 5M12.6 4l-1 1" />
          <path d={CLOUD} />
        </g>
      )}
      {kind === "cloud" && (
        <g {...s}>
          <path d={CLOUD} />
        </g>
      )}
      {kind === "rain" && (
        <g {...s}>
          <path d={CLOUD} />
          <path d="M9.4 20.2 8.6 22M13 20.2 12.2 22M16.6 20.2 15.8 22" />
        </g>
      )}
      {kind === "snow" && (
        <g {...s}>
          <path d={CLOUD} />
          <path d="M9 21.2h.01M12.8 21.2h.01M16.6 21.2h.01M9 20.4v1.6M12.8 20.4v1.6M16.6 20.4v1.6" />
        </g>
      )}
    </svg>
  );
};

export default function Screen() {
  const navigate = useNavigate();
  const [unit, setUnit] = React.useState("C");
  const [cityId, setCityId] = React.useState("rotterdam");
  const [status, setStatus] = React.useState("ready");
  const [retried, setRetried] = React.useState(false);
  const [fromLocation, setFromLocation] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [search, setSearch] = React.useState({ mode: "idle", term: "", hits: [] });
  const [tab, setTab] = React.useState("hourly");
  const [favorites, setFavorites] = React.useState(["lisbon", "sapporo", "nairobi"]);
  const [pending, setPending] = React.useState(null);
  const [toast, setToast] = React.useState("");

  const city = BY_ID[cityId];
  const days = React.useMemo(() => makeDays(city), [cityId]);
  const hours = React.useMemo(() => makeHours(city), [cityId]);
  const lo = Math.min.apply(
    null,
    hours.map((h) => h.t),
  );
  const hi = Math.max.apply(
    null,
    hours.map((h) => h.t),
  );

  React.useEffect(() => {
    if (status !== "loading") return undefined;
    const t = setTimeout(() => setStatus(city.fail && !retried ? "error" : "ready"), 520);
    return () => clearTimeout(t);
  }, [status, cityId, retried]);

  React.useEffect(() => {
    if (search.mode !== "searching") return undefined;
    const term = search.term.toLowerCase();
    const t = setTimeout(() => {
      const hits = CITIES.filter((c) =>
        (c.name + " " + c.region + " " + c.country).toLowerCase().includes(term),
      );
      setSearch({ mode: hits.length ? "results" : "none", term: search.term, hits });
    }, 450);
    return () => clearTimeout(t);
  }, [search.mode, search.term]);

  const open = (id, geo) => {
    setCityId(id);
    setStatus("loading");
    setRetried(false);
    setFromLocation(!!geo);
    setPending(null);
    setToast("");
  };
  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) {
      setSearch({ mode: "prompt", term: q, hits: [] });
      return;
    }
    setSearch({ mode: "searching", term: q, hits: [] });
  };
  const clearSearch = () => {
    setQuery("");
    setSearch({ mode: "idle", term: "", hits: [] });
  };
  const isFav = favorites.indexOf(cityId) > -1;
  const saveFav = () => {
    if (!isFav) {
      setFavorites(favorites.concat(cityId));
      setToast(city.name + " saved to favorites.");
    }
  };
  const remove = (id) => {
    setFavorites(favorites.filter((f) => f !== id));
    setPending(null);
    setToast(BY_ID[id].name + " removed from favorites.");
  };

  const favItems = favorites.map((id) => {
    const c = BY_ID[id];
    return {
      id,
      title: c.name,
      subtitle: c.region + ", " + c.country,
      meta: toUnit(c.temp, unit) + "°" + unit + ", " + c.cond,
    };
  });

  const card = { background: SURFACE, border: "1px solid " + HAIRLINE, borderRadius: 6 };
  const ghost = {
    background: "transparent",
    color: brand.primaryColor,
    border: "1px solid " + HAIRLINE,
    borderRadius: 6,
    fontSize: 14,
    fontWeight: 700,
  };
  const num = { fontVariantNumeric: "tabular-nums" };

  return (
    <div
      className="wx min-h-full"
      style={{
        background: brand.backgroundColor,
        color: brand.neutralColor,
        fontFamily: brand.fontBody,
      }}
    >
      <style>{`
.wx *:focus-visible{outline:2px solid ${brand.primaryColor};outline-offset:2px;border-radius:6px}
.wx-hero *:focus-visible{outline-color:${brand.accentColor}}
@keyframes wx-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.wx-in{animation:wx-in 200ms cubic-bezier(.4,0,.2,1)}
.wx-sk{animation:wx-pulse 1200ms cubic-bezier(.4,0,.2,1) infinite}
@keyframes wx-pulse{0%,100%{opacity:.45}50%{opacity:.8}}
@media (prefers-reduced-motion:reduce){.wx-in,.wx-sk{animation:none}}
.wx-scroll{scrollbar-width:thin}
`}</style>

      <div className="mx-auto max-w-[1200px] p-4 space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[18px] font-extrabold" style={{ fontFamily: brand.fontHeading }}>
              Weather
            </h1>
            <p className="text-[14px]" style={{ color: MUTED }}>
              Conditions, 24 hours and 5 days for any city. Your favorites and unit stay in this
              browser.
            </p>
          </div>
          <Button
            type="button"
            style={ghost}
            className="h-11 px-4"
            onClick={() => navigate("help")}
          >
            How this works
          </Button>
        </header>

        {/* search + unit + geolocation */}
        <section style={card} className="p-4 flex flex-col lg:flex-row lg:items-end gap-4">
          <form className="flex-1 min-w-0" onSubmit={submit} noValidate>
            <Label
              htmlFor="city-q"
              className="block text-[12px] font-bold mb-1"
              style={{ color: MUTED }}
            >
              Find a city
            </Label>
            <div className="flex gap-2">
              <Input
                id="city-q"
                value={query}
                autoComplete="off"
                placeholder="Lisbon, Portland, Sapporo"
                onChange={(e) => setQuery(e.target.value)}
                aria-describedby="city-q-help"
                className="flex-1 min-w-0 h-11 text-[15px]"
                style={{
                  borderRadius: 6,
                  border: "1px solid " + HAIRLINE,
                  background: SURFACE,
                  color: brand.neutralColor,
                }}
              />
              <Button
                type="submit"
                className="h-11 px-4 font-extrabold text-[14px] inline-flex items-center gap-2"
                style={{
                  background: brand.accentColor,
                  color: brand.primaryColor,
                  borderRadius: 6,
                }}
              >
                <Search size={16} aria-hidden="true" /> Search
              </Button>
            </div>
            <p id="city-q-help" className="mt-1 text-[12px]" style={{ color: MUTED }}>
              Two letters or more. Pick the right place from the matches.
            </p>
          </form>

          <div className="flex flex-wrap items-end gap-4">
            <div>
              <span
                className="block text-[12px] font-bold mb-1"
                style={{ color: MUTED }}
                id="unit-lbl"
              >
                Temperature unit
              </span>
              <div
                role="group"
                aria-labelledby="unit-lbl"
                className="inline-flex rounded-full p-[2px]"
                style={{ border: "1px solid " + HAIRLINE }}
              >
                {["C", "F"].map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={unit === u}
                    onClick={() => setUnit(u)}
                    className="h-9 min-w-[64px] rounded-full px-4 text-[14px] font-bold"
                    style={{
                      transition: "background 150ms cubic-bezier(.4,0,.2,1)",
                      background: unit === u ? brand.primaryColor : "transparent",
                      color: unit === u ? SURFACE : brand.neutralColor,
                    }}
                  >
                    {"°" + u}
                  </button>
                ))}
              </div>
            </div>
            <Button
              type="button"
              onClick={() => open("rotterdam", true)}
              disabled={status === "loading"}
              className="h-11 px-4 inline-flex items-center gap-2 disabled:opacity-50"
              style={ghost}
            >
              <Home size={16} aria-hidden="true" /> Use my location
            </Button>
          </div>
        </section>

        {/* search states */}
        {search.mode === "prompt" && (
          <p
            className="wx-in text-[14px] inline-flex items-center gap-2 p-4"
            style={{ ...card, color: brand.neutralColor }}
          >
            <AlertCircle size={16} aria-hidden="true" /> Enter a city name first. We need at least
            two letters before we look it up.
          </p>
        )}
        {search.mode === "searching" && (
          <div style={card} className="p-4" aria-live="polite">
            <p className="text-[12px] font-bold mb-2" style={{ color: MUTED }}>
              Looking up &ldquo;{search.term}&rdquo;
            </p>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="wx-sk flex items-center gap-4 py-3"
                style={{ borderTop: i ? "1px solid " + HAIRLINE : "none" }}
              >
                <span className="h-4 w-40 rounded-[4px]" style={{ background: HAIRLINE }} />
                <span className="h-4 w-24 rounded-[4px]" style={{ background: HAIRLINE }} />
              </div>
            ))}
          </div>
        )}
        {search.mode === "none" && (
          <div style={card} className="p-4 wx-in">
            <Empty
              title="No matching city found"
              description={
                "OpenWeatherMap has nothing for “" +
                search.term +
                "”. Check the spelling, or try the nearest larger city."
              }
              action={
                <Button type="button" style={ghost} className="h-11 px-4" onClick={clearSearch}>
                  Clear search
                </Button>
              }
            />
          </div>
        )}
        {search.mode === "results" && (
          <section style={card} className="wx-in" aria-live="polite">
            <div className="flex items-center justify-between gap-4 p-4">
              <h2 className="text-[15px] font-extrabold">
                {search.hits.length} places match &ldquo;{search.term}&rdquo;
              </h2>
              <Button
                type="button"
                aria-label="Clear search results"
                onClick={clearSearch}
                className="h-9 w-9 inline-flex items-center justify-center"
                style={ghost}
              >
                <X size={16} aria-hidden="true" />
              </Button>
            </div>
            <ul className="list-none m-0 p-0">
              {search.hits.slice(0, 8).map((c) => (
                <li key={c.id} style={{ borderTop: "1px solid " + HAIRLINE }}>
                  <button
                    type="button"
                    onClick={() => {
                      open(c.id, false);
                      clearSearch();
                    }}
                    className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left"
                    style={{ transition: "background 150ms cubic-bezier(.4,0,.2,1)" }}
                  >
                    <span>
                      <span className="block text-[15px] font-bold">{c.name}</span>
                      <span className="block text-[12px]" style={{ color: MUTED }}>
                        {c.region}, {c.country}
                      </span>
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-4">
            {/* hero */}
            {status === "loading" && (
              <section
                className="wx-sk p-4"
                style={{ background: brand.primaryColor, borderRadius: 6 }}
                aria-live="polite"
              >
                <p className="text-[14px]" style={{ color: ON_DARK }}>
                  Reading the latest observation&hellip;
                </p>
                <div
                  className="mt-4 h-16 w-48 rounded-[6px]"
                  style={{ background: "rgba(255,255,255,0.16)" }}
                />
                <div
                  className="mt-4 h-4 w-64 rounded-[4px]"
                  style={{ background: "rgba(255,255,255,0.16)" }}
                />
              </section>
            )}

            {status === "error" && (
              <section
                className="wx-in p-4"
                style={{ ...card, borderLeft: "4px solid " + brand.primaryColor }}
                role="alert"
              >
                <h2 className="text-[16px] font-extrabold inline-flex items-center gap-2">
                  <AlertCircle size={18} aria-hidden="true" /> No answer for {city.name}
                </h2>
                <p className="mt-2 text-[14px]" style={{ color: MUTED }}>
                  The weather service did not respond in time, so we are showing nothing rather than
                  an old reading. Your search text is still in the box above.
                </p>
                <Button
                  type="button"
                  className="mt-4 h-11 px-4 font-extrabold text-[14px]"
                  style={{
                    background: brand.accentColor,
                    color: brand.primaryColor,
                    borderRadius: 6,
                  }}
                  onClick={() => {
                    setRetried(true);
                    setStatus("loading");
                  }}
                >
                  Try again
                </Button>
              </section>
            )}

            {status === "ready" && (
              <section
                className="wx-hero wx-in p-4"
                style={{ background: brand.primaryColor, color: SURFACE, borderRadius: 6 }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        className="text-[18px] font-extrabold"
                        style={{ fontFamily: brand.fontHeading }}
                      >
                        {city.name}
                      </h2>
                      {fromLocation && (
                        <Badge
                          style={{
                            background: "rgba(255,255,255,0.14)",
                            color: SURFACE,
                            border: "1px solid rgba(255,255,255,0.3)",
                          }}
                        >
                          Your location
                        </Badge>
                      )}
                    </div>
                    <p className="text-[12px]" style={{ color: ON_DARK, ...num }}>
                      {city.region}, {city.country}. Observed {city.obs} local time.
                    </p>
                  </div>
                  {isFav ? (
                    <Badge
                      className="inline-flex items-center gap-2"
                      style={{
                        background: brand.accentColor,
                        color: brand.primaryColor,
                        fontWeight: 700,
                      }}
                    >
                      <Check size={14} aria-hidden="true" /> In favorites
                    </Badge>
                  ) : (
                    <Button
                      type="button"
                      onClick={saveFav}
                      className="h-11 px-4 inline-flex items-center gap-2 text-[14px] font-bold"
                      style={{
                        background: "rgba(255,255,255,0.12)",
                        color: SURFACE,
                        border: "1px solid rgba(255,255,255,0.32)",
                        borderRadius: 6,
                      }}
                    >
                      <Plus size={16} aria-hidden="true" /> Save to favorites
                    </Button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-end gap-4">
                  <p
                    className="leading-none font-extrabold"
                    style={{ fontSize: 64, color: brand.accentColor, ...num }}
                  >
                    {toUnit(city.temp, unit)}
                    <span style={{ fontSize: 24 }}>{"°" + unit}</span>
                  </p>
                  <p className="flex items-center gap-2 pb-2 text-[16px]">
                    <Glyph kind={city.icon} size={28} tone={SURFACE} /> {city.cond}
                  </p>
                </div>

                {city.stale && (
                  <p
                    className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12px]"
                    style={{ background: "rgba(255,255,255,0.1)", color: SURFACE }}
                  >
                    <Clock size={14} aria-hidden="true" /> Showing the {city.obs} reading. The next
                    update has not arrived yet.
                  </p>
                )}
              </section>
            )}

            {status === "ready" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" style={num}>
                <div style={card} className="p-4">
                  <Stat
                    label="Feels like"
                    value={toUnit(city.feels, unit) + "°" + unit}
                    hint={"Wind chill at " + windText(city.wind, unit)}
                  />
                </div>
                <div style={card} className="p-4">
                  <Stat
                    label="Humidity"
                    value={city.hum + "%"}
                    hint={city.hum > 75 ? "Damp air, slow drying" : "Comfortable range"}
                  />
                </div>
                <div style={card} className="p-4">
                  <Stat
                    label="Wind"
                    value={windText(city.wind, unit)}
                    hint={"Gusting " + windText(city.gust, unit)}
                  />
                </div>
              </div>
            )}

            {/* forecasts */}
            <section style={card} className="p-4">
              <h2 className="text-[15px] font-extrabold mb-2">Forecast for {city.name}</h2>
              <Tabs
                tabs={[
                  { key: "hourly", label: "Next 24 hours" },
                  { key: "daily", label: "5 days" },
                ]}
                active={tab}
                onChange={setTab}
              />

              {status === "error" ? (
                <div
                  className="mt-4 p-4"
                  style={{ border: "1px solid " + HAIRLINE, borderRadius: 6 }}
                >
                  <p className="text-[14px]">
                    The forecast did not load either. Both calls go to the same provider.
                  </p>
                  <Button
                    type="button"
                    className="mt-2 h-11 px-4 text-[14px] font-bold"
                    style={ghost}
                    onClick={() => {
                      setRetried(true);
                      setStatus("loading");
                    }}
                  >
                    Reload forecast
                  </Button>
                </div>
              ) : status === "loading" ? (
                <div className="mt-4 flex gap-2 wx-sk" aria-live="polite">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <span
                      key={i}
                      className="h-24 flex-1 rounded-[6px]"
                      style={{ background: HAIRLINE }}
                    />
                  ))}
                </div>
              ) : tab === "hourly" ? (
                <div
                  className="mt-4 wx-scroll wx-in overflow-x-auto pb-2"
                  tabIndex={0}
                  role="group"
                  aria-label="Hourly forecast, scroll sideways for all 24 hours"
                >
                  <ul className="flex gap-2 list-none m-0 p-0" style={num}>
                    {hours.map((h) => (
                      <li
                        key={h.key}
                        className="flex flex-col items-center gap-2 px-2 py-3 min-w-[64px]"
                        style={{ border: "1px solid " + HAIRLINE, borderRadius: 6 }}
                      >
                        <span className="text-[12px]" style={{ color: MUTED }}>
                          {h.label}
                        </span>
                        <Glyph kind={h.icon} size={20} tone={brand.primaryColor} />
                        <span
                          className="w-2 rounded-full"
                          style={{
                            background: brand.primaryColor,
                            opacity: 0.22,
                            height: 8 + ((h.t - lo) / (hi - lo || 1)) * 28,
                          }}
                        />
                        <span className="text-[14px] font-bold">{toUnit(h.t, unit) + "°"}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="mt-4 wx-in">
                  <Table className="w-full text-[14px]" style={num}>
                    <THead>
                      <TR>
                        <TH className="text-left">Day</TH>
                        <TH className="text-left">Conditions</TH>
                        <TH className="text-right">High</TH>
                        <TH className="text-right">Low</TH>
                      </TR>
                    </THead>
                    <TBody>
                      {days.map((d) => (
                        <TR key={d.label}>
                          <TD className="font-bold">{d.label}</TD>
                          <TD>
                            <span className="inline-flex items-center gap-2">
                              <Glyph kind={d.icon} size={20} tone={brand.primaryColor} />
                              {d.cond}
                            </span>
                          </TD>
                          <TD className="text-right font-bold">
                            {toUnit(d.hi, unit) + "°" + unit}
                          </TD>
                          <TD className="text-right" style={{ color: MUTED }}>
                            {toUnit(d.lo, unit) + "°" + unit}
                          </TD>
                        </TR>
                      ))}
                    </TBody>
                  </Table>
                </div>
              )}
            </section>
          </div>

          {/* favorites */}
          <aside className="lg:col-span-4 space-y-4">
            <section style={card} className="p-4">
              <h2 className="text-[15px] font-extrabold">Favorite cities</h2>
              <p className="text-[12px] mb-2" style={{ color: MUTED }}>
                {favorites.length} saved. Pick one to load its weather.
              </p>

              <DataList
                items={favItems}
                layout="rows"
                state={favItems.length ? "ready" : "empty"}
                emptyText="No favorites yet. Open a city and choose Save to favorites to keep it here."
                actions={[{ key: "remove", label: "Remove" }]}
                onAction={(key, item) => {
                  if (key === "remove") setPending(item.id);
                }}
                onItemClick={(item) => open(item.id, false)}
              />

              {pending && (
                <div
                  className="wx-in mt-4 p-4"
                  style={{ border: "1px solid " + HAIRLINE, borderRadius: 6 }}
                  role="alertdialog"
                  aria-label="Confirm removal"
                >
                  <p className="text-[14px]">
                    Remove {BY_ID[pending].name} from favorites? It is only stored in this browser,
                    so it will be gone.
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Button
                      type="button"
                      className="h-11 px-4 text-[14px] font-extrabold"
                      style={{ background: brand.primaryColor, color: SURFACE, borderRadius: 6 }}
                      onClick={() => remove(pending)}
                    >
                      Remove
                    </Button>
                    <Button
                      type="button"
                      className="h-11 px-4 text-[14px] font-bold"
                      style={ghost}
                      onClick={() => setPending(null)}
                    >
                      Keep it
                    </Button>
                  </div>
                </div>
              )}

              {toast && !pending && (
                <p className="wx-in mt-4 inline-flex items-center gap-2 text-[14px]" role="status">
                  <CheckCircle size={16} aria-hidden="true" /> {toast}
                </p>
              )}

              <div className="my-4">
                <Separator />
              </div>
              <p className="text-[12px]" style={{ color: MUTED }}>
                Favorites and your {"°" + unit} choice live in this browser only. They do not follow
                you to another device.
              </p>
              <Button
                type="button"
                className="mt-2 h-11 px-4 text-[14px] font-bold inline-flex items-center gap-2"
                style={ghost}
                onClick={() => navigate("help")}
              >
                <FileText size={16} aria-hidden="true" /> Setup and usage notes
              </Button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
