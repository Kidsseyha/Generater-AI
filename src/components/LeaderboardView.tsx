import React, { useState, useMemo, useRef } from 'react';
import {
  CATEGORY_LABELS,
  PromptCategory,
  VoiceModel,
  getModelsForCategory,
} from '../data/moniData';
import { VoiceLogo, getSeriesColor } from './Icons';

interface LeaderboardViewProps {
  lang: 'km' | 'en';
  liveEloOffsets: Record<string, number>;
  liveVoteOffsets: Record<string, number>;
}

interface BarItem {
  id: string;
  name: string;
  provider: string;
  model: VoiceModel;
  value: number;
  uncertainty?: number;
  label: string;
  color: string;
}

// Vertical bar chart matching moni.cam's tV component
const BarChartCard: React.FC<{
  items: BarItem[];
  higherIsBetter?: boolean;
  showErrorBars?: boolean;
  lang: 'km' | 'en';
}> = ({ items, higherIsBetter = true, showErrorBars = false, lang }) => {
  const isKm = lang === 'km';
  const [showAll, setShowAll] = useState(false);

  const sorted = useMemo(() => {
    return [...items].sort((a, b) =>
      higherIsBetter ? b.value - a.value : a.value - b.value
    );
  }, [items, higherIsBetter]);

  const displayed = showAll || sorted.length <= 10 ? sorted : sorted.slice(0, 10);

  const values = displayed.map((d) => d.value);
  const rawMax = Math.max(...values, 1);
  const rawMin = Math.min(...values, 0);

  // Outlier cap for pricing/latency charts (matching moni.cam's 2.5x second highest rule)
  const descValues = [...values].sort((a, b) => b - a);
  const hasOutlier =
    !showErrorBars &&
    descValues.length >= 3 &&
    descValues[0] > descValues[1] * 2.5 &&
    descValues[1] > 0;
  const capMax = hasOutlier ? descValues[1] * 1.35 : rawMax;

  // For Elo ratings (around 880-1150), use a tight baseline so differences are clear
  const baseline = showErrorBars ? Math.max(0, rawMin - 85) : 0;
  const span = Math.max(1, capMax - baseline);

  return (
    <div>
      <div className="relative h-64 flex items-end gap-1.5 sm:gap-2.5 pt-8 pb-1 px-1 sm:px-2 border-b border-line">
        {[0.25, 0.5, 0.75, 1].map((line) => (
          <div
            key={line}
            className="absolute inset-x-0 border-t border-dashed border-line/60 pointer-events-none"
            style={{ bottom: `${line * 88}%` }}
          />
        ))}

        {displayed.map((item) => {
          const isCapped = hasOutlier && item.value > capMax;
          const clampedVal = Math.min(item.value, capMax);
          const heightPct = Math.max(
            6,
            Math.min(92, ((clampedVal - baseline) / span) * 88)
          );
          const errPct =
            showErrorBars && item.uncertainty
              ? Math.min(22, (item.uncertainty / span) * 88)
              : 0;

          return (
            <div
              key={item.id}
              className="flex-1 min-w-0 h-full flex flex-col justify-end items-center relative group"
            >
              <div
                className="w-full max-w-[38px] rounded-t-md relative transition-all duration-300 group-hover:opacity-90"
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: item.color,
                }}
              >
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 flex flex-col items-center pointer-events-none">
                  <span className="text-[10px] sm:text-[11px] font-mono font-semibold text-ink tabular-nums whitespace-nowrap">
                    {item.label}
                  </span>
                  {showErrorBars && item.uncertainty ? (
                    <span className="hidden sm:inline text-[9px] font-mono text-ink-3 tabular-nums whitespace-nowrap">
                      ±{item.uncertainty}
                    </span>
                  ) : null}
                </div>

                {/* Error bar whisker */}
                {errPct > 0 && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 w-[1.5px] bg-ink/55 pointer-events-none"
                    style={{
                      height: `${errPct * 2}%`,
                      top: `-${errPct}%`,
                    }}
                  >
                    <div className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-2 h-[1.5px] bg-ink/55" />
                    <div className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-2 h-[1.5px] bg-ink/55" />
                  </div>
                )}

                {/* Capped outlier zig-zag break */}
                {isCapped && (
                  <div
                    title={isKm ? 'តម្លៃខ្ពស់ជាងមាត្រដ្ឋាន' : 'Off-scale value'}
                    className="absolute inset-x-0 top-1.5 h-1.5 bg-surface/85 -skew-y-6"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom logos and rotated labels */}
      <div className="flex items-start gap-1.5 sm:gap-2.5 pt-2.5 px-1 sm:px-2">
        {displayed.map((item) => (
          <div
            key={item.id}
            className="flex-1 min-w-0 flex flex-col items-center"
          >
            <div className="w-5 h-5 flex items-center justify-center mb-1">
              <VoiceLogo model={item.model} size={16} />
            </div>
            <div className="h-24 w-full flex items-start justify-center overflow-visible">
              <span
                className="text-[11px] text-ink-2 font-medium whitespace-nowrap origin-top-left translate-x-2 rotate-45 block max-w-[115px] truncate"
                title={item.name}
              >
                {item.name}
              </span>
            </div>
          </div>
        ))}
      </div>

      {sorted.length > 10 && (
        <div className="mt-2 pt-3 border-t border-line flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="text-xs font-medium text-ink-2 hover:text-ink transition-colors cursor-pointer"
          >
            {showAll
              ? isKm
                ? 'បង្ហាញតែកំពូលទាំង 10'
                : 'Show the top 10 only'
              : isKm
              ? `បង្ហាញទាំងអស់ ${sorted.length} (+${sorted.length - 10} ទៀត)`
              : `Show all ${sorted.length} (+${sorted.length - 10} more)`}
          </button>
        </div>
      )}
    </div>
  );
};

// Horizontal table view matching moni.cam's tG component
const TableViewCard: React.FC<{
  items: BarItem[];
  higherIsBetter?: boolean;
  showErrorBars?: boolean;
}> = ({ items, higherIsBetter = true, showErrorBars = false }) => {
  const sorted = useMemo(() => {
    return [...items].sort((a, b) =>
      higherIsBetter ? b.value - a.value : a.value - b.value
    );
  }, [items, higherIsBetter]);

  const values = sorted.map((d) => d.value);
  const maxVal = Math.max(...values, 1);
  const minVal = Math.min(...values, 0);
  const baseline = showErrorBars ? Math.max(0, minVal - 85) : 0;
  const span = Math.max(1, maxVal - baseline);

  return (
    <div className="divide-y divide-line">
      {sorted.map((item, idx) => {
        const widthPct = Math.max(
          5,
          Math.min(100, ((item.value - baseline) / span) * 100)
        );
        return (
          <div
            key={item.id}
            className="grid grid-cols-[24px_minmax(130px,200px)_1fr_auto] items-center gap-3 py-2.5 text-xs"
          >
            <span className="font-mono text-ink-3 tabular-nums text-right">
              {idx + 1}
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-4 h-4 flex items-center justify-center shrink-0">
                <VoiceLogo model={item.model} size={15} />
              </span>
              <span className="font-medium text-ink truncate" title={item.name}>
                {item.name}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-sunk overflow-hidden relative">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
            <div className="font-mono text-ink font-medium tabular-nums text-right whitespace-nowrap">
              {item.label}
              {showErrorBars && item.uncertainty ? (
                <span className="text-ink-3 font-normal ml-1 text-[11px]">
                  ±{item.uncertainty}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Log-scale scatter plot with Pareto frontier matching moni.cam's tY component
const ScatterPlotCard: React.FC<{
  models: VoiceModel[];
  xGetter: (m: VoiceModel) => number | null;
  xLabel: string;
  xFormat: (v: number) => string;
  xHigherIsBetter: boolean;
  lang: 'km' | 'en';
}> = ({ models, xGetter, xLabel, xFormat, xHigherIsBetter, lang }) => {
  const isKm = lang === 'km';
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const points = useMemo(() => {
    return models
      .map((m) => {
        const x = xGetter(m);
        if (x === null || x <= 0) return null;
        return {
          model: m,
          x,
          y: m.elo,
          uncertainty: m.uncertainty,
        };
      })
      .filter(
        (
          p
        ): p is {
          model: VoiceModel;
          x: number;
          y: number;
          uncertainty: number;
        } => p !== null
      );
  }, [models, xGetter]);

  // Compute Pareto frontier
  const paretoIds = useMemo(() => {
    const ordered = [...points].sort((a, b) =>
      xHigherIsBetter ? b.x - a.x : a.x - b.x
    );
    const frontier: typeof points = [];
    let bestY = -Infinity;
    for (const pt of ordered) {
      if (pt.y >= bestY) {
        frontier.push(pt);
        bestY = pt.y;
      }
    }
    return frontier;
  }, [points, xHigherIsBetter]);

  const width = 680;
  const height = 380;
  const pad = { top: 26, right: 44, bottom: 48, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs) * 0.82;
  const maxX = Math.max(...xs) * 1.22;
  const minY = Math.floor((Math.min(...ys) - 30) / 25) * 25;
  const maxY = Math.ceil((Math.max(...ys) + 30) / 25) * 25;

  const logMinX = Math.log10(minX);
  const logMaxX = Math.log10(maxX);

  const toScreenX = (x: number) =>
    pad.left + ((Math.log10(x) - logMinX) / (logMaxX - logMinX)) * plotW;
  const toScreenY = (y: number) =>
    pad.top + (1 - (y - minY) / (maxY - minY)) * plotH;

  // Nice log-scale X ticks
  const xTicks = useMemo(() => {
    const candidates = [
      0.5, 1, 2, 5, 10, 20, 50, 100, 150, 200, 300, 500, 1000, 1500,
    ];
    return candidates.filter((c) => c >= minX && c <= maxX);
  }, [minX, maxX]);

  const yTicks = useMemo(() => {
    const step = 50;
    const list: number[] = [];
    for (let v = Math.ceil(minY / step) * step; v <= maxY; v += step) {
      list.push(v);
    }
    return list;
  }, [minY, maxY]);

  const paretoSet = new Set(paretoIds.map((p) => p.model.id));
  const hoveredPoint = points.find((p) => p.model.id === hoveredId) ?? null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
      >
        <defs>
          <radialGradient
            id={`bestCorner-${xHigherIsBetter ? 'r' : 'l'}`}
            cx={xHigherIsBetter ? '100%' : '0%'}
            cy="0%"
            r="65%"
          >
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Plot frame with best-corner radial wash */}
        <rect
          x={pad.left}
          y={pad.top}
          width={plotW}
          height={plotH}
          rx={8}
          fill={`url(#bestCorner-${xHigherIsBetter ? 'r' : 'l'})`}
          stroke="var(--color-line)"
          strokeWidth={1}
        />

        {/* Best corner indicator */}
        <text
          x={xHigherIsBetter ? pad.left + plotW - 10 : pad.left + 10}
          y={pad.top + 18}
          textAnchor={xHigherIsBetter ? 'end' : 'start'}
          fill="var(--color-accent-ink)"
          fontSize="10"
          fontWeight="600"
        >
          {xHigherIsBetter
            ? isKm
              ? 'ជ្រុងល្អបំផុត ↗'
              : 'best corner ↗'
            : isKm
            ? '↖ ជ្រុងល្អបំផុត'
            : '↖ best corner'}
        </text>

        {/* Y grid lines & labels */}
        {yTicks.map((yt) => {
          const sy = toScreenY(yt);
          return (
            <g key={yt}>
              <line
                x1={pad.left}
                x2={pad.left + plotW}
                y1={sy}
                y2={sy}
                stroke="var(--color-line)"
                strokeDasharray="3 3"
              />
              <text
                x={pad.left - 8}
                y={sy + 3.5}
                textAnchor="end"
                fill="var(--color-ink-3)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {yt}
              </text>
            </g>
          );
        })}

        {/* X grid lines & labels */}
        {xTicks.map((xt) => {
          const sx = toScreenX(xt);
          return (
            <g key={xt}>
              <line
                x1={sx}
                x2={sx}
                y1={pad.top}
                y2={pad.top + plotH}
                stroke="var(--color-line)"
                strokeDasharray="3 3"
              />
              <text
                x={sx}
                y={pad.top + plotH + 16}
                textAnchor="middle"
                fill="var(--color-ink-3)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {xFormat(xt)}
              </text>
            </g>
          );
        })}

        {/* Axis titles */}
        <text
          x={pad.left + plotW / 2}
          y={height - 8}
          textAnchor="middle"
          fill="var(--color-ink-2)"
          fontSize="11"
          fontWeight="500"
        >
          {xLabel}
        </text>
        <text
          x={14}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          fill="var(--color-ink-2)"
          fontSize="11"
          fontWeight="500"
          transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
        >
          {isKm ? 'ចំណូលចិត្តសង្វៀន (Elo)' : 'Arena Preference'}
        </text>

        {/* Pareto frontier polyline */}
        {paretoIds.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="1.75"
            strokeDasharray="4 4"
            points={paretoIds
              .map((p) => `${toScreenX(p.x)},${toScreenY(p.y)}`)
              .join(' ')}
          />
        )}

        {/* Data nodes */}
        {points.map((pt, idx) => {
          const sx = toScreenX(pt.x);
          const sy = toScreenY(pt.y);
          const isPareto = paretoSet.has(pt.model.id);
          const isHovered = hoveredId === pt.model.id;
          const placeLeft = sx > pad.left + plotW * 0.72;
          const dyOffset = idx % 2 === 0 ? -3 : 6;

          return (
            <g
              key={pt.model.id}
              onMouseEnter={() => setHoveredId(pt.model.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="cursor-pointer"
            >
              {/* Halo for Pareto-optimal models */}
              {isPareto && (
                <circle
                  cx={sx}
                  cy={sy}
                  r={14}
                  fill="var(--color-accent-soft)"
                  stroke="var(--color-accent)"
                  strokeWidth={1.25}
                />
              )}

              <circle
                cx={sx}
                cy={sy}
                r={11}
                fill="var(--color-surface)"
                stroke={isHovered ? 'var(--color-ink)' : 'var(--color-line)'}
                strokeWidth={isHovered ? 1.75 : 1}
              />

              <foreignObject x={sx - 8} y={sy - 8} width={16} height={16}>
                <div className="w-4 h-4 flex items-center justify-center">
                  <VoiceLogo model={pt.model} size={14} />
                </div>
              </foreignObject>

              <text
                x={placeLeft ? sx - 15 : sx + 15}
                y={sy + dyOffset}
                textAnchor={placeLeft ? 'end' : 'start'}
                fill={isPareto ? 'var(--color-ink)' : 'var(--color-ink-2)'}
                fontSize="10.5"
                fontWeight={isPareto || isHovered ? '600' : '500'}
              >
                {pt.model.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Hover tooltip */}
      {hoveredPoint && (
        <div className="mt-2 px-3 py-2 rounded-lg bg-sunk border border-line flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <VoiceLogo model={hoveredPoint.model} size={15} />
            <span className="font-semibold text-ink">
              {hoveredPoint.model.name}
            </span>
            <span className="text-ink-3">({hoveredPoint.model.provider})</span>
          </div>
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span>
              {isKm ? 'ពិន្ទុ' : 'Rating'}:{' '}
              <strong className="text-ink">{hoveredPoint.y}</strong> ±
              {hoveredPoint.uncertainty}
            </span>
            <span>
              {xLabel}:{' '}
              <strong className="text-ink">{xFormat(hoveredPoint.x)}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  lang,
  liveEloOffsets,
}) => {
  const isKm = lang === 'km';
  const [category, setCategory] = useState<PromptCategory>('all');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [qualityTab, setQualityTab] = useState<
    'elo' | 'vsPrice' | 'vsTtfb' | 'vsSpeed'
  >('elo');
  const [activeSection, setActiveSection] = useState<
    'quality' | 'pricing' | 'speed'
  >('quality');

  const qualityRef = useRef<HTMLElement>(null);
  const pricingRef = useRef<HTMLElement>(null);
  const speedRef = useRef<HTMLElement>(null);

  const models = useMemo(() => {
    const base = getModelsForCategory(category);
    return base
      .map((m) => ({
        ...m,
        elo: m.elo + (liveEloOffsets[m.id] || 0),
      }))
      .sort((a, b) => b.elo - a.elo);
  }, [category, liveEloOffsets]);

  const qualityItems: BarItem[] = useMemo(() => {
    return models.map((m, idx) => ({
      id: m.id,
      name: m.name,
      provider: m.provider,
      model: m,
      value: m.elo,
      uncertainty: m.uncertainty,
      label: `${m.elo}`,
      color: getSeriesColor(m, idx),
    }));
  }, [models]);

  const priceItems: BarItem[] = useMemo(() => {
    return models
      .filter((m) => m.pricePer1MChars !== null && m.pricePer1MChars > 0)
      .sort((a, b) => (a.pricePer1MChars ?? 0) - (b.pricePer1MChars ?? 0))
      .map((m, idx) => ({
        id: m.id,
        name: m.name,
        provider: m.provider,
        model: m,
        value: m.pricePer1MChars!,
        label: `$${m.pricePer1MChars}`,
        color: getSeriesColor(m, idx),
      }));
  }, [models]);

  const ttfbItems: BarItem[] = useMemo(() => {
    return models
      .filter((m) => m.ttfbMs !== null && m.ttfbMs > 0)
      .sort((a, b) => (a.ttfbMs ?? 0) - (b.ttfbMs ?? 0))
      .map((m, idx) => ({
        id: m.id,
        name: m.name,
        provider: m.provider,
        model: m,
        value: m.ttfbMs!,
        label: `${m.ttfbMs}ms`,
        color: getSeriesColor(m, idx),
      }));
  }, [models]);

  const speedItems: BarItem[] = useMemo(() => {
    return models
      .filter((m) => m.charsPerSec !== null && m.charsPerSec > 0)
      .sort((a, b) => (b.charsPerSec ?? 0) - (a.charsPerSec ?? 0))
      .map((m, idx) => ({
        id: m.id,
        name: m.name,
        provider: m.provider,
        model: m,
        value: m.charsPerSec!,
        label: `${m.charsPerSec}`,
        color: getSeriesColor(m, idx),
      }));
  }, [models]);

  const scrollToSection = (sec: 'quality' | 'pricing' | 'speed') => {
    setActiveSection(sec);
    const ref =
      sec === 'quality'
        ? qualityRef
        : sec === 'pricing'
        ? pricingRef
        : speedRef;
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      {/* Header row with title, prompt category selector, and chart/table view toggle */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
            {isKm ? 'ចំណាត់ថ្នាក់សំឡេងខ្មែរ' : 'Khmer Voice Leaderboard'}
          </h1>
          <p className="text-sm text-ink-3 mt-1 max-w-xl leading-relaxed">
            {isKm
              ? 'ចំណាត់ថ្នាក់ផ្អែកលើការស្ដាប់ដោយមិនដឹងឈ្មោះពីសង្វៀន រួមជាមួយតម្លៃ និងល្បឿនឆ្លើយតប។'
              : 'Ranked by blind human preference from the Arena, alongside pricing and generation speed.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PromptCategory)}
              aria-label={isKm ? 'ប្រភេទប្រយោគ' : 'Prompt category'}
              className="ctl pr-7 appearance-none cursor-pointer"
            >
              {(Object.keys(CATEGORY_LABELS) as PromptCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {isKm ? CATEGORY_LABELS[cat].km : CATEGORY_LABELS[cat].en}
                </option>
              ))}
            </select>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-ink-3"
            >
              <path d="M2 3.5L5 6.5L8 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="inline-flex items-center rounded-lg bg-surface border border-line p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('chart')}
              aria-label={isKm ? 'ទិដ្ឋភាពក្រាហ្វ' : 'Chart view'}
              title={isKm ? 'ទិដ្ឋភាពក្រាហ្វ' : 'Chart view'}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'chart'
                  ? 'bg-ink text-surface'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                <rect x="1.5" y="6" width="2.5" height="6.5" rx="0.6" />
                <rect x="5.75" y="2" width="2.5" height="10.5" rx="0.6" />
                <rect x="10" y="4" width="2.5" height="8.5" rx="0.6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label={isKm ? 'ទិដ្ឋភាពតារាង' : 'Table view'}
              title={isKm ? 'ទិដ្ឋភាពតារាង' : 'Table view'}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-ink text-surface'
                  : 'text-ink-3 hover:text-ink'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                <rect x="1.5" y="2" width="11" height="2.2" rx="0.6" />
                <rect x="1.5" y="5.9" width="8.5" height="2.2" rx="0.6" />
                <rect x="1.5" y="9.8" width="6" height="2.2" rx="0.6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Main grid with sticky left navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-[150px_1fr] gap-6 items-start">
        <nav className="flex lg:flex-col gap-1 lg:sticky lg:top-20 overflow-x-auto pb-1 lg:pb-0">
          {(
            [
              { id: 'quality', km: 'គុណភាព', en: 'Quality' },
              { id: 'pricing', km: 'តម្លៃ', en: 'Pricing' },
              { id: 'speed', km: 'ល្បឿន', en: 'Speed' },
            ] as const
          ).map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-surface text-ink border border-line font-semibold'
                    : 'text-ink-3 hover:text-ink'
                }`}
              >
                {isKm ? sec.km : sec.en}
              </button>
            );
          })}
        </nav>

        <div className="space-y-8 min-w-0">
          {/* QUALITY SECTION */}
          <section ref={qualityRef} className="scroll-mt-20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  {isKm ? 'គុណភាព (Quality)' : 'Quality'}
                </h2>
                <p className="text-xs text-ink-3">
                  {qualityTab === 'elo'
                    ? isKm
                      ? 'ពិន្ទុ Elo ពីការប្រកួតស្ដាប់ដោយមិនដឹងឈ្មោះ (ខ្ពស់ជាងគឺល្អជាង)'
                      : 'Elo rating from blind A/B listening matches (higher is better)'
                    : isKm
                    ? 'ខ្សែកោងប៉ារ៉េតូ (Pareto frontier) បង្ហាញសំឡេងដែលផ្ដល់គុណភាពខ្ពស់បំផុតតាមតម្លៃ ឬល្បឿន'
                    : 'Dashed green line shows the Pareto frontier of optimal quality vs. efficiency'}
                </p>
              </div>

              {/* Sub-tabs: Arena Preference | vs. Price | vs. Time | vs. Speed */}
              <div className="inline-flex items-center rounded-lg bg-sunk border border-line p-0.5 text-xs">
                {(
                  [
                    { id: 'elo', km: 'ចំណូលចិត្តសង្វៀន', en: 'Arena Preference' },
                    { id: 'vsPrice', km: 'ធៀបនឹងតម្លៃ', en: 'vs. Price' },
                    { id: 'vsTtfb', km: 'ធៀបនឹងពេលរង់ចាំ', en: 'vs. Time' },
                    { id: 'vsSpeed', km: 'ធៀបនឹងល្បឿន', en: 'vs. Speed' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setQualityTab(t.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      qualityTab === t.id
                        ? 'bg-surface text-ink shadow-2xs'
                        : 'text-ink-3 hover:text-ink'
                    }`}
                  >
                    {isKm ? t.km : t.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="card p-4 sm:p-6">
              {qualityTab === 'elo' ? (
                viewMode === 'chart' ? (
                  <BarChartCard
                    items={qualityItems}
                    higherIsBetter={true}
                    showErrorBars={true}
                    lang={lang}
                  />
                ) : (
                  <TableViewCard
                    items={qualityItems}
                    higherIsBetter={true}
                    showErrorBars={true}
                  />
                )
              ) : qualityTab === 'vsPrice' ? (
                <ScatterPlotCard
                  models={models}
                  xGetter={(m) => m.pricePer1MChars}
                  xLabel={
                    isKm
                      ? 'តម្លៃក្នុង 1M តួអក្សរ (USD, មាត្រដ្ឋាន log)'
                      : 'Price per 1M characters (USD, log scale)'
                  }
                  xFormat={(v) => `$${v}`}
                  xHigherIsBetter={false}
                  lang={lang}
                />
              ) : qualityTab === 'vsTtfb' ? (
                <ScatterPlotCard
                  models={models}
                  xGetter={(m) => m.ttfbMs}
                  xLabel={
                    isKm
                      ? 'ពេលវេលាទៅសំឡេងដំបូង (ms, មាត្រដ្ឋាន log)'
                      : 'Time to First Audio (ms, log scale)'
                  }
                  xFormat={(v) => `${v}ms`}
                  xHigherIsBetter={false}
                  lang={lang}
                />
              ) : (
                <ScatterPlotCard
                  models={models}
                  xGetter={(m) => m.charsPerSec}
                  xLabel={
                    isKm
                      ? 'តួអក្សរក្នុងមួយវិនាទី (មាត្រដ្ឋាន log)'
                      : 'Characters per second (log scale)'
                  }
                  xFormat={(v) => `${v}`}
                  xHigherIsBetter={true}
                  lang={lang}
                />
              )}
            </div>
          </section>

          {/* PRICING SECTION */}
          <section ref={pricingRef} className="scroll-mt-20 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-ink">
                {isKm ? 'តម្លៃ (Pricing)' : 'Pricing'}
              </h2>
              <p className="text-xs text-ink-3">
                {isKm
                  ? 'តម្លៃប៉ាន់ស្មានក្នុង 1 លានតួអក្សរ (USD, ទាបជាងគឺល្អជាង)'
                  : 'Estimated cost per 1M characters synthesized (USD, lower is better)'}
              </p>
            </div>

            <div className="card p-4 sm:p-6">
              {viewMode === 'chart' ? (
                <BarChartCard
                  items={priceItems}
                  higherIsBetter={false}
                  lang={lang}
                />
              ) : (
                <TableViewCard items={priceItems} higherIsBetter={false} />
              )}
            </div>
          </section>

          {/* SPEED SECTION */}
          <section ref={speedRef} className="scroll-mt-20 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink">
                {isKm ? 'ល្បឿន (Speed)' : 'Speed'}
              </h2>
              <p className="text-xs text-ink-3">
                {isKm
                  ? 'ពេលវេលាទៅសំឡេងដំបូង (TTFB) និងល្បឿនបង្កើតសំឡេង (តួអក្សរ/វិនាទី)'
                  : 'Time to First Audio (lower is better) and throughput in characters per second (higher is better)'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="card p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-ink">
                    {isKm
                      ? 'ពេលវេលាទៅសំឡេងដំបូង (Time to First Audio · ms)'
                      : 'Time to First Audio (ms · lower is better)'}
                  </span>
                </div>
                {viewMode === 'chart' ? (
                  <BarChartCard
                    items={ttfbItems}
                    higherIsBetter={false}
                    lang={lang}
                  />
                ) : (
                  <TableViewCard items={ttfbItems} higherIsBetter={false} />
                )}
              </div>

              <div className="card p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-ink">
                    {isKm
                      ? 'ល្បឿនបង្កើតសំឡេង (តួអក្សរក្នុងមួយវិនាទី)'
                      : 'Throughput (characters / sec · higher is better)'}
                  </span>
                </div>
                {viewMode === 'chart' ? (
                  <BarChartCard
                    items={speedItems}
                    higherIsBetter={true}
                    lang={lang}
                  />
                ) : (
                  <TableViewCard items={speedItems} higherIsBetter={true} />
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
