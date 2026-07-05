import React from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { DashboardSectionHeader } from "./DashboardSectionHeader";

export function AlertsPanel({
  alerts,
  totalLogs,
}: {
  alerts: Array<{
    id: string;
    action: string;
    riskLevel: string;
    riskScore: number;
    timestamp: string | Date;
    agent: { name: string };
  }>;
  totalLogs: number;
}) {
  return (
    <div className="glass-card action-panel dashboard-panel">
      <DashboardSectionHeader
        title="Recent High Risk Alerts"
        subtitle="Most recent high-severity agent activity"
        action={
          <Link href="/dashboard/logs" className="panel-inline-link">
            <span>View all</span>
            <ChevronRight size={14} />
          </Link>
        }
      />

      <div className="manager-list">
        {alerts.length === 0 ? (
          <div className="dashboard-empty-state">
            {totalLogs === 0 ? "Seed mock logs to populate the alert stream." : "No high or critical risk events flagged."}
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="log-feed-item log-feed-item-refined">
              <div className="log-feed-meta">
                <span className="log-feed-action">{alert.action}</span>
                <span className="log-feed-agent">
                  Agent: {alert.agent.name} •{" "}
                  {new Date(alert.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className="alert-row-meta">
                <span className="alert-score">
                  <AlertTriangle size={12} />
                  <span>Score {alert.riskScore}</span>
                </span>
                <span className={`badge ${alert.riskLevel === "CRITICAL" ? "badge-critical" : "badge-high"}`}>
                  {alert.riskLevel}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
