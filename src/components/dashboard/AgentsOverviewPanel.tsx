import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DashboardSectionHeader } from "./DashboardSectionHeader";

export function AgentsOverviewPanel({
  agents,
}: {
  agents: Array<{
    id: string;
    name: string;
    description: string | null;
    status: string;
  }>;
}) {
  return (
    <div className="glass-card action-panel dashboard-panel">
      <DashboardSectionHeader
        title="AI Agents Overview"
        subtitle="Recent agents and current runtime status"
        action={
          <Link href="/dashboard/agents" className="panel-inline-link">
            <span>Manage</span>
            <ChevronRight size={14} />
          </Link>
        }
      />

      <div className="manager-list">
        {agents.length === 0 ? (
          <div className="dashboard-empty-state">No agents registered yet.</div>
        ) : (
          agents.map((agent) => (
            <div key={agent.id} className="log-feed-item log-feed-item-refined">
              <div className="log-feed-meta">
                <span className="agent-card-name">{agent.name}</span>
                <span className="agent-card-description">
                  {agent.description || "No description provided yet."}
                </span>
              </div>
              <span className={`agent-status-badge ${agent.status === "ACTIVE" ? "agent-status-active" : "agent-status-inactive"}`}>
                {agent.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
