/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';

interface Series {
  name: string;
  data: { x: number; y: number }[];
  color: string;
  strokeDash?: string;
}

interface CustomChartProps {
  title?: string;
  series: Series[];
  xLabel?: string;
  yLabel?: string;
  highlightPoints?: { x: number; y: number; label: string; color: string }[];
  yMinVal?: number;
  yMaxVal?: number;
  xMinVal?: number;
  xMaxVal?: number;
}

export default function CustomChart({
  title,
  series,
  xLabel = 'X',
  yLabel = 'Y',
  highlightPoints = [],
  yMinVal,
  yMaxVal,
  xMinVal,
  xMaxVal,
}: CustomChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; label: string } | null>(null);
  const clipId = useMemo(() => "clip-" + Math.random().toString(36).substring(2, 9), []);

  // Combine all points to find global boundaries
  const boundaries = useMemo(() => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    series.forEach((s) => {
      s.data.forEach((p) => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      });
    });

    highlightPoints.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    if (series.length === 0 || minX === Infinity) {
      return { minX: 0, maxX: 10, minY: 0, maxY: 10 };
    }

    // Apply manual bounds if provided
    if (xMinVal !== undefined) minX = xMinVal;
    if (xMaxVal !== undefined) maxX = xMaxVal;
    if (yMinVal !== undefined) minY = yMinVal;
    if (yMaxVal !== undefined) maxY = yMaxVal;

    // Add padding if bounds are equal or to prevent touching edge
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }

    const yMargin = (maxY - minY) * 0.1 || 1;
    const xMargin = (maxX - minX) * 0.05 || 1;

    return {
      minX: minX - (xMinVal !== undefined ? 0 : xMargin),
      maxX: maxX + (xMaxVal !== undefined ? 0 : xMargin),
      minY: Math.max(yMinVal !== undefined ? yMinVal : -Infinity, minY - (yMinVal !== undefined ? 0 : yMargin)),
      maxY: maxY + (yMaxVal !== undefined ? 0 : yMargin),
    };
  }, [series, highlightPoints, xMinVal, xMaxVal, yMinVal, yMaxVal]);

  const width = 500;
  const height = 300;
  const paddingLeft = 55;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 45;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const toSvgCoords = (x: number, y: number) => {
    const { minX, maxX, minY, maxY } = boundaries;
    const px = paddingLeft + ((x - minX) / (maxX - minX)) * chartWidth;
    const py = paddingTop + (1 - (y - minY) / (maxY - minY)) * chartHeight;
    return { x: px, y: py };
  };

  const fromSvgCoords = (svgX: number) => {
    const { minX, maxX } = boundaries;
    const relativeX = (svgX - paddingLeft) / chartWidth;
    return minX + relativeX * (maxX - minX);
  };

  // Generate ticks
  const yTicks = useMemo(() => {
    const { minY, maxY } = boundaries;
    const ticks = [];
    const step = (maxY - minY) / 5;
    for (let i = 0; i <= 5; i++) {
      ticks.push(minY + step * i);
    }
    return ticks;
  }, [boundaries]);

  const xTicks = useMemo(() => {
    const { minX, maxX } = boundaries;
    const ticks = [];
    const step = (maxX - minX) / 5;
    for (let i = 0; i <= 5; i++) {
      ticks.push(minX + step * i);
    }
    return ticks;
  }, [boundaries]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl text-slate-100 flex flex-col h-full">
      {title && (
        <h4 className="text-sm font-semibold tracking-tight text-slate-300 mb-2 border-b border-slate-800 pb-1">
          {title}
        </h4>
      )}

      {/* SVG Canvas */}
      <div className="relative flex-1 min-h-[220px]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          <defs>
            <clipPath id={clipId}>
              <rect
                x={paddingLeft}
                y={paddingTop}
                width={chartWidth}
                height={chartHeight}
              />
            </clipPath>
          </defs>

          {/* Grid lines (Y-axis grid) */}
          {yTicks.map((val, idx) => {
            const coords = toSvgCoords(boundaries.minX, val);
            const edgeCoords = toSvgCoords(boundaries.maxX, val);
            return (
              <g key={idx}>
                <line
                  x1={coords.x}
                  y1={coords.y}
                  x2={edgeCoords.x}
                  y2={coords.y}
                  className="stroke-slate-800/60"
                  strokeWidth="1"
                  strokeDasharray="2,4"
                />
                <text
                  x={coords.x - 6}
                  y={coords.y + 4}
                  className="fill-slate-400 font-mono text-[9px] text-right"
                  textAnchor="end"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Grid lines (X-axis grid) */}
          {xTicks.map((val, idx) => {
            const coords = toSvgCoords(val, boundaries.minY);
            const edgeCoords = toSvgCoords(val, boundaries.maxY);
            return (
              <g key={idx}>
                <line
                  x1={coords.x}
                  y1={coords.y}
                  x2={coords.x}
                  y2={edgeCoords.y}
                  className="stroke-slate-800/60"
                  strokeWidth="1"
                  strokeDasharray="2,4"
                />
                <text
                  x={coords.x}
                  y={coords.y + 12}
                  className="fill-slate-400 font-mono text-[9px]"
                  textAnchor="middle"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* X & Y Axis base lines */}
          <line
            x1={paddingLeft}
            y1={height - paddingBottom}
            x2={width - paddingRight}
            y2={height - paddingBottom}
            className="stroke-slate-700"
            strokeWidth="1.5"
          />
          <line
            x1={paddingLeft}
            y1={paddingTop}
            x2={paddingLeft}
            y2={height - paddingBottom}
            className="stroke-slate-700"
            strokeWidth="1.5"
          />

          {/* Draw Series Lanes */}
          <g clipPath={`url(#${clipId})`}>
            {series.map((ser, seriesIdx) => {
              if (ser.data.length === 0) return null;
              // Sort data points by X to ensure clean lines
              const sortedData = [...ser.data].sort((a, b) => a.x - b.x);
              let pathString = '';
              sortedData.forEach((pt, ptIdx) => {
                const { x, y } = toSvgCoords(pt.x, pt.y);
                if (ptIdx === 0) {
                  pathString += `M ${x} ${y}`;
                } else {
                  pathString += ` L ${x} ${y}`;
                }
              });

              return (
                <g key={seriesIdx}>
                  {/* SVG Path */}
                  <path
                    d={pathString}
                    fill="none"
                    stroke={ser.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={ser.strokeDash || undefined}
                  />
                  {/* Path Points */}
                  {sortedData.length < 50 &&
                    sortedData.map((pt, ptIdx) => {
                      const { x, y } = toSvgCoords(pt.x, pt.y);
                      return (
                        <circle
                          key={ptIdx}
                          cx={x}
                          cy={y}
                          r="3.5"
                          className="fill-slate-900 stroke-[2] transition-colors"
                          style={{ stroke: ser.color }}
                          onMouseEnter={() =>
                            setHoveredPoint({ x: pt.x, y: pt.y, label: ser.name })
                          }
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      );
                    })}
                </g>
              );
            })}
          </g>

          {/* Highlighted key points (roots, critical thresholds, etc.) */}
          {highlightPoints.map((pt, ptIdx) => {
            const { x, y } = toSvgCoords(pt.x, pt.y);
            return (
              <g key={ptIdx}>
                {/* Visual guideline */}
                <line
                  x1={x}
                  y1={height - paddingBottom}
                  x2={x}
                  y2={y}
                  className="stroke-amber-500/40"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="6"
                  className="fill-amber-500 stroke-white stroke-2 animate-pulse cursor-pointer"
                  onMouseEnter={() =>
                    setHoveredPoint({ x: pt.x, y: pt.y, label: pt.label })
                  }
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                <text
                  x={x}
                  y={y - 12}
                  className="fill-amber-400 font-sans text-[10px] font-bold shadow-sm"
                  textAnchor="middle"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Component */}
        {hoveredPoint && (
          <div className="absolute top-2 right-2 bg-slate-950 border border-slate-700 rounded p-2 text-[11px] font-mono shadow-2xl z-20 pointer-events-none">
            <div className="text-amber-400 font-medium font-sans mb-0.5">{hoveredPoint.label}</div>
            <div>X: <span className="text-white">{hoveredPoint.x.toFixed(4)}</span></div>
            <div>Y: <span className="text-white">{hoveredPoint.y.toFixed(4)}</span></div>
          </div>
        )}
      </div>

      {/* X and Y Legend Labels */}
      <div className="flex justify-between items-center text-[11px] text-slate-400 mt-1 uppercase tracking-wider font-mono">
        <div>{yLabel}</div>
        <div>{xLabel}</div>
      </div>

      {/* Series Toggle / Legends */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center border-t border-slate-800 mt-2 pt-2">
        {series.map((s, seriesIdx) => (
          <div key={seriesIdx} className="flex items-center text-xs text-slate-300">
            <span
              className="w-3 h-1 inline-block mr-1.5 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span>{s.name}</span>
          </div>
        ))}
        {highlightPoints.length > 0 &&
          highlightPoints.map((hp, hpIdx) => (
            <div key={hpIdx} className="flex items-center text-xs text-amber-400 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block mr-1.5 animate-ping" />
              <span>{hp.label}</span>
            </div>
          ))}
      </div>
    </div>
  );
}
