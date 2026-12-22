"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Map as MapIcon, ChevronDown, ChevronUp, RotateCw, TriangleAlert, ExternalLink } from "lucide-react";

import { getLandCountyMarket, type CountyMarket } from "../../lib/api";
import { safeExternalUrl } from "../../lib/urls";

// Real Kenya county/subcounty boundaries (geoBoundaries ADM1/ADM2, CC BY 4.0)
// live in /public/geo; source-backed asking prices come from /api/land/county-market/.
type Geom = { type: string; coordinates: number[][][] | number[][][][] };
type Feature = { properties: { name: string; county?: string }; geometry: Geom };
type FC = { features: Feature[] };

const SCALE = ["#D6E7DC", "#9FCBB0", "#5FAE81", "#2E8659", "#1A6B45"];

const numeric = (value: unknown): number | null => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;
const compareHref = (price: unknown, context: string) => `/land/compare?${new URLSearchParams({ ...(numeric(price) !== null && Number(price) > 0 ? { price: String(price) } : {}), context })}`;
const dateText = (value: string | null | undefined) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" }) : "Not observed";
const priceFormat = new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 2 });
const statusText = { current: "Source checked", stale: "Source check overdue", needs_review: "New evidence under review; previous price shown", unavailable: "Latest check failed; last observed price shown" };
type Tab = "insights" | "listings" | "advertise";
type Projector = (lng: number, lat: number) => [number, number];

function ringsOf(g: Geom): number[][][] {
  if (g.type === "Polygon") return g.coordinates as number[][][];
  if (g.type === "MultiPolygon") return (g.coordinates as number[][][][]).flat();
  return [];
}
function geomToPath(g: Geom, project: Projector): string {
  let d = "";
  for (const ring of ringsOf(g)) {
    d += "M" + ring.map((pt) => { const [x, y] = project(pt[0], pt[1]); return `${x.toFixed(1)},${y.toFixed(1)}`; }).join("L") + "Z";
  }
  return d;
}
function geomCentroid(g: Geom, project: Projector): [number, number] {
  let sx = 0, sy = 0, n = 0;
  for (const ring of ringsOf(g)) for (const pt of ring) { const [x, y] = project(pt[0], pt[1]); sx += x; sy += y; n++; }
  return n ? [sx / n, sy / n] : [0, 0];
}
function buildProjection(features: Feature[]) {
  if (!features.length) return { paths: [] as Array<{ name: string; d: string; cx: number; cy: number }>, W: 700, H: 760, project: null as Projector | null };
  let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const f of features) for (const ring of ringsOf(f.geometry)) for (const pt of ring) {
    if (pt[0] < minLng) minLng = pt[0];
    if (pt[0] > maxLng) maxLng = pt[0];
    if (pt[1] < minLat) minLat = pt[1];
    if (pt[1] > maxLat) maxLat = pt[1];
  }
  const cosL = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
  const lngSpan = (maxLng - minLng) * cosL || 1;
  const latSpan = maxLat - minLat || 1;
  const H = 760;
  const W = Math.round(H * (lngSpan / latSpan));
  const project: Projector = (lng, lat) => [((lng - minLng) * cosL) / lngSpan * W, ((maxLat - lat) / latSpan) * H];
  const paths = features.map((f) => {
    const [cx, cy] = geomCentroid(f.geometry, project);
    return { name: f.properties.name, d: geomToPath(f.geometry, project), cx, cy };
  });
  return { paths, W, H, project };
}

export default function LandExplorePage() {
  const [geo, setGeo] = useState<FC | null>(null);
  const [subGeo, setSubGeo] = useState<FC | null>(null);
  const [metrics, setMetrics] = useState<CountyMarket[]>([]);
  const [selectedName, setSelectedName] = useState("Kiambu");
  const [tab, setTab] = useState<Tab>("listings");
  const [attempt, setAttempt] = useState(0);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [showBoundaries, setShowBoundaries] = useState(false);
  const [boundaryError, setBoundaryError] = useState(false);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setDataLoading(true);
    setDataError(false);
    setMapError(false);
    void fetch("/geo/kenya-counties.geojson", { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => { if (!Array.isArray(data?.features) || !data.features.length) throw new Error(); if (!controller.signal.aborted) setGeo(data); })
      .catch(() => { if (!controller.signal.aborted) setMapError(true); });
    void getLandCountyMarket(controller.signal).then((data) => { if (!controller.signal.aborted) setMetrics(data); })
      .catch(() => { if (!controller.signal.aborted) { setMetrics([]); setDataError(true); } })
      .finally(() => { if (!controller.signal.aborted) setDataLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  // Only download detailed boundaries when requested.
  useEffect(() => {
    if (!showBoundaries || subGeo) return;
    const controller = new AbortController();
    setBoundaryError(false);
    void fetch("/geo/kenya-subcounties.geojson", { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => { if (!Array.isArray(data?.features)) throw new Error(); if (!controller.signal.aborted) setSubGeo(data); })
      .catch(() => { if (!controller.signal.aborted) setBoundaryError(true); });
    return () => controller.abort();
  }, [showBoundaries, subGeo, attempt]);

  const proj = useMemo(() => buildProjection(geo?.features ?? []), [geo]);
  const byName = useMemo(() => new Map(metrics.map((m) => [m.name, m])), [metrics]);

  const metricVal = (m: CountyMarket | undefined) =>
    !m ? null : m.asking_price_summary?.price_points ?? 0;
  const { lo, hi } = useMemo(() => {
    const vals = metrics.map((m) => metricVal(m)).filter((v): v is number => v != null);
    return vals.length ? { lo: Math.min(...vals), hi: Math.max(...vals) } : { lo: 0, hi: 1 };
  }, [metrics]);
  const colorFor = (v: number | null) => {
    if (v == null) return "#E7E5DF";
    const t = hi === lo ? (hi > 0 ? 1 : 0) : (v - lo) / (hi - lo);
    return SCALE[Math.min(SCALE.length - 1, Math.floor(t * SCALE.length))];
  };

  const subPaths = useMemo(() => {
    if (!showBoundaries || !subGeo || !proj.project) return [] as string[];
    const p = proj.project;
    return subGeo.features.filter((f) => f.properties.county === selectedName).map((f) => geomToPath(f.geometry, p));
  }, [subGeo, selectedName, proj, showBoundaries]);

  const sel = byName.get(selectedName);
  const listings = sel?.listings ?? [];
  const countyNames = [...new Set([...proj.paths.map((c) => c.name), ...metrics.map((m) => m.name), selectedName])].sort();

  const legend = { title: "Observed asking-price points, not value", low: `${lo} points`, high: `${hi} points` };

  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <div className="border-b border-border bg-surface text-sm text-textSecondary">
        <p className="mx-auto max-w-6xl px-5 py-4 leading-6 sm:px-8">
        <strong className="text-textPrimary">Published asking prices, not completed-sale prices.</strong> Public developer pages are checked daily. A successful check confirms what the page says, not a plot&apos;s value, availability or ownership.
        </p>
      </div>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(220px,320px)] sm:items-end sm:px-8">
          <div>
            <h1 className="text-2xl font-semibold text-textPrimary">Explore land asking prices</h1>
            <p className="mt-2 text-sm text-textSecondary">Kenya / {selectedName}</p>
          </div>
          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">County
            <select value={selectedName} onChange={(event) => setSelectedName(event.target.value)} className="min-h-11 w-full rounded-md border border-border bg-surface px-3 text-base text-textPrimary">
              {countyNames.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <button type="button" aria-expanded={showMap} aria-controls="land-county-map" onClick={() => setShowMap((value) => !value)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-primary sm:col-span-2 lg:hidden">
            <MapIcon size={18} aria-hidden="true" />{showMap ? "Hide county map" : "Show county map"}{showMap ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]">
      {/* Keep the map separate from the details so neither obscures the other. */}
      <div id="land-county-map" className={`${showMap ? "block" : "hidden"} min-w-0 border-b border-border bg-[#EAF1EA] lg:sticky lg:top-16 lg:block lg:self-start lg:border-b-0`}>
        <div className="border-b border-border bg-surface px-5 py-4 text-sm font-medium">Source coverage by county</div>
        <div className="relative h-[360px] sm:h-[480px] lg:h-[min(65dvh,720px)] lg:min-h-[360px]">
        {proj.project ? (
          <svg aria-hidden="true" viewBox={`0 0 ${proj.W} ${proj.H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 block h-full w-full">
            {proj.paths.map((c) => {
              const active = c.name === selectedName;
              return (
                <path
                  key={c.name}
                  d={c.d}
                  fill={colorFor(metricVal(byName.get(c.name)))}
                  stroke={active ? "#11110F" : "#ffffff"}
                  strokeWidth={active ? 2 : 0.7}
                  className="cursor-pointer transition-[filter] hover:brightness-95"
                  onClick={() => setSelectedName(c.name)}
                >
                  <title>{c.name}</title>
                </path>
              );
            })}
            {/* selected county subcounty boundaries */}
            {subPaths.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="rgba(17,17,15,0.45)" strokeWidth="0.6" strokeDasharray="2 2" pointerEvents="none" />
            ))}
            {/* Only label the selected county; neighbouring labels overlap at this scale. */}
            {proj.paths.filter((c) => c.name === selectedName).map((c) => (
              <text
                key={`${c.name}-l`}
                x={c.cx}
                y={c.cy}
                fontSize={16}
                fontWeight={700}
                fill="#11110F"
                stroke="#ffffff"
                strokeWidth={3}
                paintOrder="stroke"
                textAnchor="middle"
                className="pointer-events-none"
              >
                {c.name}
              </text>
            ))}
          </svg>
        ) : (
          <div role="status" className="flex h-full items-end justify-center p-6 text-sm text-[#5B5A55]">{mapError ? "The map could not load. You can still use the County selector." : "Loading the map of Kenya..."}</div>
        )}

        </div>

        {/* legend */}
        {!dataLoading && !dataError && metrics.some((m) => metricVal(m) !== null) ? <div className="border-t border-border bg-surface px-5 py-3">
          <p className="text-xs font-semibold text-textSecondary">{legend.title}</p>
          <div className="mt-2 flex w-40 max-w-full">
            {SCALE.map((c, i) => (
              <span key={c} className="h-2.5 flex-1" style={{ background: c, borderRadius: i === 0 ? "3px 0 0 3px" : i === SCALE.length - 1 ? "0 3px 3px 0" : 0 }} />
            ))}
          </div>
          <div className="mt-1.5 flex w-40 max-w-full justify-between gap-2">
            <span className="text-xs tabular-nums text-textSecondary">{legend.low}</span>
            <span className="text-xs tabular-nums text-textSecondary">{legend.high}</span>
          </div>
        </div> : null}
      </div>

      {/* County details follow the selector on phones and sit beside the map on desktop. */}
      <div className="flex min-w-0 flex-col bg-surface lg:border-l lg:border-border">
        <div className="px-5 pt-[18px]">
          <label className="mb-4 flex min-h-11 items-center gap-2 text-sm text-textSecondary"><input type="checkbox" checked={showBoundaries} onChange={(event) => { setShowBoundaries(event.target.checked); if (event.target.checked) setShowMap(true); }} />Show subcounty boundaries</label>
          {mapError || boundaryError ? <p role="status" className="mb-3 text-sm text-textSecondary">{mapError ? "Map unavailable." : "Detailed boundaries unavailable."} <button type="button" onClick={() => setAttempt((n) => n + 1)} className="inline-flex min-h-11 items-center gap-2 text-primary"><RotateCw size={16} aria-hidden="true" />Retry map</button></p> : null}
          <h2 className="text-xl font-semibold text-textPrimary">{selectedName} County</h2>
          <div className="mt-4 grid grid-cols-3 gap-2 border-b border-border">
            {([["listings", "Asking prices"], ["insights", "Coverage"], ["advertise", "Advertising"]] as Array<[Tab, string]>).map(([k, label]) => (
              <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`-mb-px min-h-11 min-w-0 border-b-2 py-3 text-sm font-semibold transition ${tab === k ? "border-primary text-textPrimary" : "border-transparent text-textTertiary"}`}>
                {label}
                {k === "listings" ? <span className="ml-1 text-xs tabular-nums text-textSecondary">{listings.length}</span> : null}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 px-5 py-[18px]">
          {dataLoading ? <p role="status" className="text-sm text-textSecondary">Loading source observations...</p> : dataError ? <div role="alert"><p className="text-sm text-textSecondary">County data could not be loaded. No values are available.</p><button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-3 inline-flex min-h-11 items-center gap-2 text-primary"><RotateCw size={16} aria-hidden="true" />Retry county data</button></div> : !sel ? <p role="status" className="text-sm text-textSecondary">No source observations are available for {selectedName}. Select another county.</p> : tab === "insights" ? (
            <>
              <div className="grid gap-2.5 min-[380px]:grid-cols-3">
                <Tile label="Price points" value={String(listings.length)} />
                <Tile label="Developers" value={String(sel.asking_price_summary.providers)} />
                <Tile label="Recently checked" value={String(sel.asking_price_summary.current_price_points)} />
              </div>
              <p className="mt-4 text-sm leading-6 text-textSecondary">Coverage is limited to the developers and plot sizes shown. Several price points may belong to one project. This is not a representative county sample.</p>
              <p className="mt-3 text-sm text-textSecondary">Latest observation: {dateText(sel.asking_price_summary.latest_observed_at)} EAT.</p>
              <div className="mt-4 flex gap-3 rounded-lg border border-amber/20 bg-amber/[0.08] p-3">
                <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
                <p className="text-sm leading-6 text-textSecondary">
                  Land is <strong className="text-textPrimary">illiquid</strong>: you may not be able to sell it quickly when you need cash. Consider legal, survey and transfer costs alongside any assumed growth.
                </p>
              </div>
              <h3 className="mt-6 text-sm font-semibold text-textPrimary">Not yet supported by evidence</h3>
              <p className="mt-2 text-sm leading-6 text-textSecondary">County and subcounty average prices, appreciation and rental yields are unavailable. They need a separate, representative dataset of transactions or valuations.</p>
              <div className="mt-[18px] flex flex-col gap-2.5 min-[380px]:flex-row">
                <Link href="/land/compare" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primaryDark">Model your own price</Link>
                <Link href="/land/checklist" className="flex min-h-11 flex-none items-center justify-center rounded-full border border-border bg-surface px-4 py-2.5 text-center text-sm font-semibold text-textPrimary transition-colors hover:bg-surfaceSubtle">Checklist</Link>
              </div>
            </>
          ) : tab === "listings" ? (
            <>
              <p className="mb-4 text-sm leading-6 text-textSecondary">
                Developer-published prices in <strong className="text-textPrimary">{selectedName}</strong>. Each amount is for the specified plot and payment terms. Confirm availability, fees and final terms directly with the source.
              </p>
              {listings.length === 0 ? (
                <div className="rounded-lg border border-border bg-surfaceSubtle p-6 text-center">
                  <p className="text-sm font-semibold text-textPrimary">No sourced asking prices in {selectedName} yet</p>
                  <p className="mt-2 text-sm text-textSecondary">Missing coverage does not mean land is unavailable or has no value.</p>
                </div>
              ) : (
                listings.map((l) => (
                  <div key={l.id} className="pr-card-hover mb-3 overflow-hidden rounded-lg border border-border">
                    <div className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <p className="text-base font-semibold text-textPrimary">{l.name}</p>
                          <p className="mt-0.5 text-xs text-textSecondary">{l.kind} · {l.place}</p>
                        </div>
                        <p className="text-base font-semibold tabular-nums text-textPrimary">{numeric(l.price_kes) === null ? "Price unavailable" : priceFormat.format(Number(l.price_kes))}</p>
                      </div>
                      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                        <dt className="text-textSecondary">Plot size</dt><dd>{Number(l.plot_size_acres)} acre</dd>
                        <dt className="text-textSecondary">Basis</dt><dd>{l.price_basis}</dd>
                        <dt className="text-textSecondary">Source</dt><dd>{l.advertiser}</dd>
                        <dt className="text-textSecondary">Observed</dt><dd>{dateText(l.observed_at)} EAT</dd>
                        <dt className="text-textSecondary">Last check</dt><dd>{dateText(l.last_checked_at)} EAT</dd>
                      </dl>
                      <p className={`mt-3 text-sm ${l.evidence_status === "current" ? "text-textSecondary" : "font-medium text-textPrimary"}`}>{statusText[l.evidence_status] ?? "Source status unavailable"}</p>
                      <div className="mt-3.5 flex gap-2">
                        {safeExternalUrl(l.listing_url) ? (
                          <a href={safeExternalUrl(l.listing_url) ?? "#"} target="_blank" rel="noopener noreferrer" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-primary px-2 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primaryDark">
                            View source <ExternalLink size={14} aria-hidden="true" className="ml-2" />
                          </a>
                        ) : (
                          <span className="flex-1 self-center text-sm text-textSecondary">Listing link unavailable</span>
                        )}
                        <Link href={compareHref(l.price_kes, `${l.name}: developer asking price for ${Number(l.plot_size_acres)} acre, observed ${dateText(l.observed_at)} EAT; ${l.price_basis}. Future growth is an assumption.`)} className="flex min-h-11 flex-none items-center justify-center rounded-full border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold text-textPrimary transition-colors hover:bg-surfaceSubtle">
                          Model costs
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
              <p className="mt-1.5 text-sm text-textSecondary">These are not paid placements or recommendations. No title, ownership or investment return is verified by this explorer.</p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold">Land advertising is not available yet</h3>
              <p className="mt-3 text-sm text-textSecondary">The prices shown here come from public developer pages. PesaRoute is not accepting paid land placements or verifying sellers through this explorer.</p>
              <Link href="/land/checklist" className="mt-4 inline-flex min-h-11 items-center text-primary">Read the due-diligence checklist</Link>
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg bg-surfaceSubtle p-3 [overflow-wrap:anywhere]">
      <p className="text-xs font-medium text-textSecondary">{label}</p>
      <p className="mt-1.5 text-base font-semibold tabular-nums text-textPrimary">{value}</p>
    </div>
  );
}
