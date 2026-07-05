import React from "react";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { SeedButton } from "@/components/SeedButton";
import { SettingsManager } from "@/components/SettingsManager";
import { DashboardMetricCard } from "@/components/dashboard/DashboardMetricCard";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { RiskDistributionChart } from "@/components/dashboard/RiskDistributionChart";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { AgentsOverviewPanel } from "@/components/dashboard/AgentsOverviewPanel";
import { createDailyWindows } from "@/lib/dashboard-data";
import { getHealthStatusCopy } from "@/lib/dashboard-ui";
import {
  Activity,
  AlertTriangle,
  Bot,
  ShieldCheck,
  Sparkles,
  FileText
} from "lucide-react";

export const revalidate = 0; // Disable caching to ensure real-time metrics

export default async function DashboardPage() {
  const session = await getAuthSession();
  const companyId = session.companyId;

  const now = new Date();
  const dayWindows = createDailyWindows(now, 7);

  const [
    company,
    totalLogs,
    totalAgents,
    activeAgents,
    alertLogs,
    avgRiskAggregate,
    recentAlerts,
    agentsList,
    trendCounts,
    lowCount,
    mediumCount,
    highCount,
    criticalCount,
  ] = await Promise.all([
    db.company.findUnique({
      where: { id: companyId },
      select: { slackWebhookUrl: true },
    }),
    db.logEntry.count({ where: { companyId } }),
    db.agent.count({ where: { companyId } }),
    db.agent.count({ where: { companyId, status: "ACTIVE" } }),
    db.logEntry.count({
      where: {
        companyId,
        riskLevel: { in: ["HIGH", "CRITICAL"] },
      },
    }),
    db.logEntry.aggregate({
      where: { companyId },
      _avg: { riskScore: true },
    }),
    db.logEntry.findMany({
      where: {
        companyId,
        riskLevel: { in: ["HIGH", "CRITICAL"] },
      },
      orderBy: { timestamp: "desc" },
      take: 5,
      include: {
        agent: {
          select: { name: true },
        },
      },
    }),
    db.agent.findMany({
      where: { companyId },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
    Promise.all(
      dayWindows.map(({ start, end }) =>
        db.logEntry.count({
          where: {
            companyId,
            timestamp: { gte: start, lte: end },
          },
        }),
      ),
    ),
    db.logEntry.count({ where: { companyId, riskLevel: "LOW" } }),
    db.logEntry.count({ where: { companyId, riskLevel: "MEDIUM" } }),
    db.logEntry.count({ where: { companyId, riskLevel: "HIGH" } }),
    db.logEntry.count({ where: { companyId, riskLevel: "CRITICAL" } }),
  ]);

  if (!company) {
    throw new Error("Company workspace not found");
  }

  const avgRiskScore = Math.round(avgRiskAggregate._avg.riskScore || 0);
  const healthStatus = getHealthStatusCopy({ avgRiskScore, alertLogs });

  const trendData = [];
  let maxCount = 1;
  for (let i = 0; i < dayWindows.length; i++) {
    const { start } = dayWindows[i];
    const count = trendCounts[i] ?? 0;
    if (count > maxCount) maxCount = count;
    trendData.push({
      label: start.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      dateLabel: start.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      count,
    });
  }

  const riskCounts = {
    LOW: lowCount,
    MEDIUM: mediumCount,
    HIGH: highCount,
    CRITICAL: criticalCount,
  };

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <h1 className="page-title">Compliance Dashboard</h1>
          <p className="page-subtitle">{healthStatus.detail}</p>
          <div className="dashboard-status-banner">
            <Sparkles size={14} />
            <span>{healthStatus.title}</span>
          </div>
        </div>
        <div className="stack-actions dashboard-hero-actions">
          <SeedButton isEmpty={totalLogs === 0} />
          <Link href="/dashboard/logs" className="btn btn-secondary">
            <FileText size={16} />
            <span>Search Logs</span>
          </Link>
        </div>
      </section>

      <section className="dashboard-metrics-grid">
        <DashboardMetricCard
          label="Total Logs Ingested"
          value={totalLogs.toLocaleString()}
          supportingText="Live tracking is active"
          tone="positive"
          icon={<Activity size={16} />}
        />
        <DashboardMetricCard
          label="Active AI Agents"
          value={String(activeAgents)}
          supportingText={`Out of ${totalAgents} registered`}
          icon={<Bot size={16} />}
        />
        <DashboardMetricCard
          label="Average Risk Score"
          value={`${avgRiskScore}/100`}
          supportingText={avgRiskScore > 40 ? "Elevated and needs inspection" : "Within expected range"}
          tone={avgRiskScore > 40 ? "watch" : "default"}
          icon={<ShieldCheck size={16} />}
        />
        <DashboardMetricCard
          label="Security Alerts"
          value={String(alertLogs)}
          supportingText="High and critical events"
          tone={alertLogs > 0 ? "danger" : "default"}
          icon={<AlertTriangle size={16} />}
        />
      </section>

      <section className="dashboard-insight-grid">
        <TrendChart points={trendData} maxCount={maxCount} />
        <RiskDistributionChart counts={riskCounts} />
      </section>

      <section className="dashboard-action-grid">
        <AlertsPanel alerts={recentAlerts} totalLogs={totalLogs} />
        <AgentsOverviewPanel agents={agentsList} />
        <SettingsManager initialWebhook={company.slackWebhookUrl} />
      </section>
    </div>
  );
}
