import React from "react";
import { DashboardSectionHeader } from "./DashboardSectionHeader";
import { buildRiskSegments, type RiskCounts } from "@/lib/dashboard-ui";

const RISK_COLORS: Record<keyof RiskCounts, string> = {
  LOW: "var(--risk-low)",
  MEDIUM: "var(--risk-medium)",
  HIGH: "var(--risk-high)",
  CRITICAL: "var(--risk-critical)",
};

export function RiskDistributionChart({ counts }: { counts: RiskCounts }) {
  const { total, alertTotal, segments } = buildRiskSegments(counts);
  const stops = segments.reduce<{ start: number; end: number; key: keyof RiskCounts }[]>(
    (acc, segment) => {
      const previous = acc[acc.length - 1]?.end ?? 0;
      acc.push({ key: segment.key, start: previous, end: previous + segment.percentage });
      return acc;
    },
    [],
  );

  const gradient =
    total === 0
      ? "conic-gradient(rgba(255,255,255,0.06) 0% 100%)"
      : `conic-gradient(${stops
          .map((stop) => `${RISK_COLORS[stop.key]} ${stop.start}% ${stop.end}%`)
          .join(", ")})`;

  return (
    <div className="glass-card chart-panel chart-panel-compact dashboard-panel">
      <DashboardSectionHeader
        title="Risk Distribution"
        subtitle={total === 0 ? "No records to analyze yet" : `${total} evaluated interactions`}
      />

      <div className="risk-chart-layout">
        <div className="risk-donut-shell">
          <div className="risk-donut" style={{ background: gradient }}>
            <div className="risk-donut-core">
              <span className="risk-donut-label">Alerted</span>
              <span className="risk-donut-value">{alertTotal}</span>
              <span className="risk-donut-meta">{total === 0 ? "No logs" : `of ${total} logs`}</span>
            </div>
          </div>
        </div>

        <div className="risk-legend">
          {segments
            .slice()
            .reverse()
            .map((segment) => (
              <div key={segment.key} className="risk-legend-row">
                <div className="legend-item">
                  <div className="legend-dot" style={{ backgroundColor: RISK_COLORS[segment.key] }} />
                  <span className="risk-legend-name">{segment.key}</span>
                </div>
                <div className="risk-legend-values">
                  <span>{segment.count}</span>
                  <span>{segment.percentage.toFixed(0)}%</span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
