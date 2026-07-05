import React from "react";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import { getTrendSummary } from "@/lib/dashboard-ui";

export function TrendChart({
  points,
  maxCount,
}: {
  points: Array<{ label: string; dateLabel: string; count: number }>;
  maxCount: number;
}) {
  const chartW = 560;
  const chartH = 240;
  const paddingL = 36;
  const paddingR = 18;
  const paddingT = 20;
  const paddingB = 34;
  const innerW = chartW - paddingL - paddingR;
  const innerH = chartH - paddingT - paddingB;
  const safeMax = Math.max(maxCount, 1);
  const summary = getTrendSummary(points);

  const chartPoints = points.map((point, index) => {
    const divisor = Math.max(points.length - 1, 1);
    const x = paddingL + (index / divisor) * innerW;
    const y = chartH - paddingB - (point.count / safeMax) * innerH;

    return { ...point, x, y };
  });

  const lineD = chartPoints.reduce((path, point, index) => {
    return index === 0 ? `M ${point.x} ${point.y}` : `${path} L ${point.x} ${point.y}`;
  }, "");

  const areaD =
    chartPoints.length > 0
      ? `${lineD} L ${chartPoints[chartPoints.length - 1].x} ${chartH - paddingB} L ${chartPoints[0].x} ${chartH - paddingB} Z`
      : "";

  return (
    <div className="glass-card chart-panel chart-panel-wide dashboard-panel">
      <DashboardSectionHeader
        title="Ingestion Activity Trend"
        subtitle={`Peak volume on ${summary.peakLabel || "n/a"} with ${summary.peakCount} logs`}
        action={
          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-dot legend-dot-primary" />
              <span>Logs ingested</span>
            </div>
          </div>
        }
      />

      <div className="chart-canvas-wrapper trend-chart-canvas">
        <svg className="svg-chart" viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="dashboard-trend-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((tick) => {
            const y = paddingT + innerH * tick;
            return (
              <line
                key={tick}
                x1={paddingL}
                y1={y}
                x2={chartW - paddingR}
                y2={y}
                className="chart-grid-line"
              />
            );
          })}

          {areaD ? <path d={areaD} className="chart-area chart-area-refined" /> : null}
          {lineD ? <path d={lineD} className="chart-line chart-line-refined" /> : null}

          {chartPoints.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle cx={point.x} cy={point.y} r="4.5" className="chart-dot chart-dot-refined" />
              {point.count > 0 ? (
                <text x={point.x} y={point.y - 10} textAnchor="middle" className="chart-value-label">
                  {point.count}
                </text>
              ) : null}
              <text x={point.x} y={chartH - 10} textAnchor="middle" className="chart-axis-text">
                {point.label}
              </text>
            </g>
          ))}

          <text x={8} y={paddingT + 4} className="chart-axis-text">
            {safeMax}
          </text>
          <text x={8} y={paddingT + innerH / 2 + 4} className="chart-axis-text">
            {Math.round(safeMax / 2)}
          </text>
          <text x={12} y={chartH - paddingB + 4} className="chart-axis-text">
            0
          </text>
        </svg>
      </div>
    </div>
  );
}
