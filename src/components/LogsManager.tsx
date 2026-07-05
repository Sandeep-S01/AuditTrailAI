"use client";

import React, { useState } from "react";
import type { Prisma } from "@prisma/client";
import { useRouter } from "next/navigation";
import { generatePdfReport } from "@/lib/pdfGenerator";
import { 
  Search, 
  Filter, 
  FileText, 
  X, 
  Calendar, 
  Bot, 
  Key, 
  AlertTriangle,
  Info,
  Shield,
  CheckCircle
} from "lucide-react";

interface LogWithAgent {
  id: string;
  action: string;
  userRequest: string | null;
  toolUsed: string | null;
  input: string;
  output: string;
  humanApproval: boolean;
  metadata: Prisma.JsonValue;
  riskLevel: string;
  riskScore: number;
  riskFlags: Prisma.JsonValue;
  agentId: string;
  apiKeyId: string | null;
  timestamp: string | Date;
  agent: {
    name: string;
  };
}

interface Agent {
  id: string;
  name: string;
}

interface LogsManagerProps {
  logs: LogWithAgent[];
  agents: Agent[];
  companyName: string;
  initialFilters: {
    search: string;
    agentId: string;
    riskLevels: string[];
    page: number;
    pageSize: number;
  };
  totalCount: number;
  totalPages: number;
}

export function LogsManager({ logs, agents, companyName, initialFilters, totalCount, totalPages }: LogsManagerProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialFilters.search);
  const [selectedAgentId, setSelectedAgentId] = useState(initialFilters.agentId);
  const [selectedRisks, setSelectedRisks] = useState<string[]>(initialFilters.riskLevels);
  const [selectedLog, setSelectedLog] = useState<LogWithAgent | null>(null);

  const syncFilters = (nextSearch: string, nextAgentId: string, nextRisks: string[], nextPage = 1) => {
    const params = new URLSearchParams();
    const trimmedSearch = nextSearch.trim();
    if (trimmedSearch) params.set("q", trimmedSearch);
    if (nextAgentId) params.set("agentId", nextAgentId);
    if (nextRisks.length > 0 && nextRisks.length < 4) params.set("risk", nextRisks.join(","));
    if (nextPage > 1) params.set("page", String(nextPage));

    router.push(`/dashboard/logs${params.toString() ? `?${params.toString()}` : ""}`);
  };

  // Toggle risk checkbox filter
  const handleRiskToggle = (risk: string) => {
    setSelectedRisks((prev) => {
      const nextRisks = prev.includes(risk) ? prev.filter((r) => r !== risk) : [...prev, risk];
      syncFilters(search, selectedAgentId, nextRisks);
      return nextRisks;
    });
  };

  // Handle PDF Export
  const handleExportPdf = () => {
    const logsForReport = logs.map((l) => ({
      id: l.id,
      timestamp: l.timestamp,
      agentName: l.agent.name,
      action: l.action,
      riskLevel: l.riskLevel,
      riskScore: l.riskScore,
      riskFlags: Array.isArray(l.riskFlags) ? (l.riskFlags as string[]) : [],
      input: l.input,
      output: l.output,
      userRequest: l.userRequest,
      toolUsed: l.toolUsed,
      humanApproval: l.humanApproval,
    }));

    const agentName = agents.find((a) => a.id === selectedAgentId)?.name || "";

    generatePdfReport(companyName, logsForReport, {
      riskLevels: selectedRisks,
      agentName,
      search,
    });
  };

  // Format Date cleanly
  const formatDate = (dateVal: string | Date) => {
    const d = new Date(dateVal);
    return (
      d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
      " " +
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  // Parse risk flags securely
  const getParsedFlags = (flags: Prisma.JsonValue): string[] => {
    if (Array.isArray(flags)) {
      return flags.filter((flag): flag is string => typeof flag === "string");
    }
    try {
      if (typeof flags === "string") {
        const parsed = JSON.parse(flags);
        return Array.isArray(parsed) ? parsed.filter((flag): flag is string => typeof flag === "string") : [];
      }
    } catch {}
    return [];
  };

  return (
    <div>
      {/* Search and Filters panel */}
      <div className="glass-card logs-toolbar" style={{ marginBottom: "24px", padding: "20px" }}>
        <div className="filter-bar logs-toolbar-main">
          {/* Search box */}
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search logs by action, request, tool, input, output..."
              className="form-input search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  syncFilters(search, selectedAgentId, selectedRisks);
                }
              }}
            />
          </div>

          {/* Agent Filter dropdown */}
          <div style={{ minWidth: "180px" }}>
            <select
              className="form-select"
              value={selectedAgentId}
              onChange={(e) => {
                const nextAgentId = e.target.value;
                setSelectedAgentId(nextAgentId);
                syncFilters(search, nextAgentId, selectedRisks);
              }}
            >
              <option value="">All AI Agents</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>

          {/* Export PDF Button */}
          <button
            onClick={handleExportPdf}
            disabled={logs.length === 0}
            className={`btn btn-primary ${logs.length === 0 ? "btn-disabled" : ""}`}
            style={{ padding: "10px 16px" }}
          >
            <FileText size={16} />
            <span>Export Visible PDF ({logs.length})</span>
          </button>
          <button
            onClick={() => syncFilters(search, selectedAgentId, selectedRisks)}
            className="btn btn-secondary"
            style={{ padding: "10px 16px" }}
          >
            <span>Apply Filters</span>
          </button>
        </div>

        <div className="logs-summary-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginTop: "12px" }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
            Showing page {initialFilters.page} of {totalPages} • {totalCount.toLocaleString()} matching logs
          </span>
          {(search || selectedAgentId || selectedRisks.length !== 4) && (
            <button
              onClick={() => {
                setSearch("");
                setSelectedAgentId("");
                setSelectedRisks(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
                router.push("/dashboard/logs");
              }}
              className="btn btn-secondary btn-sm"
            >
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Risk checkboxes list */}
        <div className="logs-risk-filters" style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap", paddingTop: "12px", borderTop: "1px solid var(--border-color)" }}>
          <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}>
            <Filter size={14} />
            <span>Filter Risk Level:</span>
          </span>

          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            {["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((risk) => {
              const labelColors = {
                LOW: "var(--risk-low)",
                MEDIUM: "var(--risk-medium)",
                HIGH: "var(--risk-high)",
                CRITICAL: "var(--risk-critical)",
              };
              return (
                <label key={risk} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px" }}>
                  <input
                    type="checkbox"
                    checked={selectedRisks.includes(risk)}
                    onChange={() => handleRiskToggle(risk)}
                    style={{ accentColor: labelColors[risk as keyof typeof labelColors] }}
                  />
                  <span style={{ color: labelColors[risk as keyof typeof labelColors], fontWeight: 600 }}>{risk}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Logs Table Card */}
      <div className="glass-card" style={{ padding: "0" }}>
        {logs.length === 0 ? (
          <div className="text-secondary" style={{ padding: "60px 0", fontSize: "15px", textAlign: "center" }}>
            No logs matched the selected criteria. Try adjusting your search query or filters.
          </div>
        ) : (
          <div className="table-container" style={{ border: "none", marginTop: "0" }}>
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>AI Agent</th>
                  <th>Action</th>
                  <th>Tool/API Used</th>
                  <th>Risk Level</th>
                  <th>Approval</th>
                  <th>Risk Score</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const badgeClasses = {
                    LOW: "badge-low",
                    MEDIUM: "badge-medium",
                    HIGH: "badge-high",
                    CRITICAL: "badge-critical",
                  };
                  return (
                    <tr key={log.id} onClick={() => setSelectedLog(log)}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Calendar size={14} className="text-muted" />
                          <span>{formatDate(log.timestamp)}</span>
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: "#fff" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Bot size={14} className="text-secondary" />
                          <span>{log.agent.name}</span>
                        </span>
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "13px" }}>{log.action}</td>
                      <td style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                        {log.toolUsed || <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>None</span>}
                      </td>
                      <td>
                        <span className={`badge ${badgeClasses[log.riskLevel as keyof typeof badgeClasses]}`}>
                          {log.riskLevel}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontSize: "11px",
                          fontWeight: "bold",
                          color: log.humanApproval ? "var(--risk-low)" : "var(--text-muted)",
                          backgroundColor: log.humanApproval ? "var(--risk-low-bg)" : "rgba(255, 255, 255, 0.02)",
                          border: log.humanApproval ? "1px solid rgba(59, 130, 246, 0.2)" : "1px solid var(--border-color)",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          textTransform: "uppercase"
                        }}>
                          {log.humanApproval ? "Manual" : "Auto"}
                        </span>
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)" }}>
                        <span style={{ fontWeight: 600 }}>{log.riskScore}</span>
                        <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>/100</span>
                      </td>
                      <td style={{ textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="btn btn-secondary btn-sm"
                          style={{ gap: "4px" }}
                        >
                          <Info size={12} />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
          <button
            disabled={initialFilters.page <= 1}
            onClick={() => syncFilters(search, selectedAgentId, selectedRisks, initialFilters.page - 1)}
            className={`btn btn-secondary btn-sm ${initialFilters.page <= 1 ? "btn-disabled" : ""}`}
          >
            <span>Previous</span>
          </button>
          <button
            disabled={initialFilters.page >= totalPages}
            onClick={() => syncFilters(search, selectedAgentId, selectedRisks, initialFilters.page + 1)}
            className={`btn btn-secondary btn-sm ${initialFilters.page >= totalPages ? "btn-disabled" : ""}`}
          >
            <span>Next</span>
          </button>
        </div>
      )}

      {/* Details Side Drawer */}
      {selectedLog && (
        <div className="drawer-backdrop" onClick={() => setSelectedLog(null)}>
          <div
            className="drawer-content"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="log-inspection-title"
          >
            <div className="drawer-header">
              <div>
                <h2 className="drawer-title" id="log-inspection-title">Log Inspection</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "var(--text-secondary)", marginTop: "4px" }}>
                  <span>ID: {selectedLog.id}</span>
                  <span>&bull;</span>
                  <span>{formatDate(selectedLog.timestamp)}</span>
                </div>
              </div>
              <button className="close-btn" onClick={() => setSelectedLog(null)} aria-label="Close log inspection">
                <X size={20} />
              </button>
            </div>

            {/* Risk details card inside drawer */}
            <div
              className="glass-card"
              style={{
                marginBottom: "20px",
                borderColor:
                  selectedLog.riskLevel === "CRITICAL" || selectedLog.riskLevel === "HIGH"
                    ? "rgba(239, 68, 68, 0.3)"
                    : "var(--border-color)",
                background:
                  selectedLog.riskLevel === "CRITICAL" || selectedLog.riskLevel === "HIGH"
                    ? "rgba(239, 68, 68, 0.05)"
                    : "rgba(16, 22, 38, 0.3)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <span style={{ fontSize: "14px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "6px" }}>
                  <AlertTriangle size={16} style={{ color: selectedLog.riskLevel === "LOW" ? "var(--risk-low)" : "var(--risk-high)" }} />
                  <span>Risk Score Summary</span>
                </span>
                <span className={`badge ${
                  selectedLog.riskLevel === "CRITICAL" ? "badge-critical" :
                  selectedLog.riskLevel === "HIGH" ? "badge-high" :
                  selectedLog.riskLevel === "MEDIUM" ? "badge-medium" : "badge-low"
                }`}>
                  {selectedLog.riskLevel} ({selectedLog.riskScore}/100)
                </span>
              </div>
              
              {/* Triggered Flags list */}
              {getParsedFlags(selectedLog.riskFlags).length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", color: "var(--text-secondary)", fontWeight: 600 }}>TRIGGERED COMPLIANCE FLAGS:</span>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {getParsedFlags(selectedLog.riskFlags).map((flag) => (
                      <span
                        key={flag}
                        style={{
                          fontSize: "10px",
                          fontWeight: "bold",
                          fontFamily: "var(--font-mono)",
                          backgroundColor: "rgba(239,68,68,0.15)",
                          color: "var(--risk-high)",
                          border: "1px solid rgba(239,68,68,0.25)",
                          padding: "2px 8px",
                          borderRadius: "4px",
                        }}
                      >
                        {flag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  No security or PII triggers detected in this interaction.
                </span>
              )}
            </div>

            {/* Agent / API Key Meta Info Grid */}
            <div className="two-col-grid" style={{ marginBottom: "16px" }}>
              <div className="glass-card" style={{ padding: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11px", marginBottom: "4px" }}>
                  <Bot size={13} />
                  <span>AI AGENT</span>
                </div>
                <div style={{ fontWeight: "bold", fontSize: "14px" }}>{selectedLog.agent.name}</div>
                <div style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis" }}>ID: {selectedLog.agentId}</div>
              </div>

              <div className="glass-card" style={{ padding: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11px", marginBottom: "4px" }}>
                  <Key size={13} />
                  <span>INGESTION KEY</span>
                </div>
                <div style={{ fontWeight: "bold", fontSize: "14px" }}>
                  {selectedLog.apiKeyId ? "API Client Key" : "Direct Seeded"}
                </div>
                <div style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {selectedLog.apiKeyId ? `ID: ${selectedLog.apiKeyId}` : "No API key"}
                </div>
              </div>
            </div>

            {/* Tool / Approval Grid */}
            <div className="two-col-grid" style={{ marginBottom: "20px" }}>
              <div className="glass-card" style={{ padding: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11px", marginBottom: "4px" }}>
                  <Shield size={13} />
                  <span>TOOL / API INVOLVED</span>
                </div>
                <div style={{ fontWeight: "bold", fontSize: "14px", color: "#fff" }}>
                  {selectedLog.toolUsed || "None (Core Logic)"}
                </div>
              </div>

              <div className="glass-card" style={{ padding: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-secondary)", fontSize: "11px", marginBottom: "4px" }}>
                  <CheckCircle size={13} />
                  <span>HUMAN IN THE LOOP</span>
                </div>
                <div style={{ fontWeight: "bold", fontSize: "14px", color: selectedLog.humanApproval ? "var(--risk-low)" : "var(--text-muted)" }}>
                  {selectedLog.humanApproval ? "Approval Granted" : "Auto-Executed"}
                </div>
              </div>
            </div>

            {/* User Request display */}
            {selectedLog.userRequest && (
              <div style={{ marginBottom: "16px" }}>
                <h3 className="form-label" style={{ marginBottom: "6px" }}>Original User Request</h3>
                <div className="code-block" style={{ maxHeight: "100px", borderLeft: "3px solid var(--accent)", backgroundColor: "rgba(6, 182, 212, 0.03)" }}>{selectedLog.userRequest}</div>
              </div>
            )}

            {/* Input display */}
            <div style={{ marginBottom: "16px" }}>
              <h3 className="form-label" style={{ marginBottom: "6px" }}>Agent Prompt / Tool Input</h3>
              <div className="code-block" style={{ maxHeight: "150px" }}>{selectedLog.input}</div>
            </div>

            {/* Output display */}
            <div style={{ marginBottom: "16px" }}>
              <h3 className="form-label" style={{ marginBottom: "6px" }}>Agent Response / Tool Output</h3>
              <div className="code-block" style={{ maxHeight: "180px" }}>{selectedLog.output}</div>
            </div>

            {/* Metadata JSON display */}
            {selectedLog.metadata && (
              <div>
                <h3 className="form-label" style={{ marginBottom: "6px" }}>Log Metadata (JSON)</h3>
                <pre
                  className="code-block"
                  style={{
                    fontSize: "12px",
                    maxHeight: "150px",
                    backgroundColor: "rgba(0,0,0,0.4)",
                  }}
                >
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
