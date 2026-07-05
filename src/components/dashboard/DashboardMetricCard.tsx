import React from "react";

export function DashboardMetricCard({
  label,
  value,
  supportingText,
  tone = "default",
  icon,
}: {
  label: string;
  value: string;
  supportingText: string;
  tone?: "default" | "positive" | "watch" | "danger";
  icon: React.ReactNode;
}) {
  return (
    <div className={`glass-card metric-card metric-card-refined metric-tone-${tone}`}>
      <div className="metric-header">
        <span>{label}</span>
        <div className="metric-icon-box">{icon}</div>
      </div>
      <div className="metric-content">
        <span className="metric-value">{value}</span>
        <div className="metric-footer">
          <span>{supportingText}</span>
        </div>
      </div>
    </div>
  );
}
