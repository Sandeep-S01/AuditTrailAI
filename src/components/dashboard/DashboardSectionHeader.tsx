import React from "react";

export function DashboardSectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="dashboard-section-header">
      <div className="dashboard-section-copy">
        <h2 className="dashboard-section-title">{title}</h2>
        {subtitle ? <p className="dashboard-section-subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div className="dashboard-section-action">{action}</div> : null}
    </div>
  );
}
