"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Bot, 
  Plus, 
  Copy, 
  Check, 
  FileText, 
  Power, 
  Loader2, 
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { InlineNotice } from "@/components/InlineNotice";
import { getMutationErrorMessage } from "@/lib/ui-feedback";

interface Agent {
  id: string;
  name: string;
  description: string | null;
  systemPrompt: string | null;
  status: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface AgentsManagerProps {
  initialAgents: Agent[];
}

export function AgentsManager({ initialAgents }: AgentsManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedAgentId, setExpandedAgentId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const router = useRouter();

  // Copy Agent ID to clipboard
  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Submit new Agent
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, systemPrompt, status }),
      });

      if (res.ok) {
        // Reset form
        setName("");
        setDescription("");
        setSystemPrompt("");
        setStatus("ACTIVE");
        setShowForm(false);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to register agent.");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Toggle Agent Active Status
  const handleToggleStatus = async (agentId: string, currentStatus: string) => {
    const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const action = currentStatus === "ACTIVE" ? "deactivate" : "activate";
    setActionError("");
    setActionLoadingId(agentId);

    try {
      const res = await fetch("/api/agents", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: agentId, status: newStatus }),
      });

      if (res.ok) {
        router.refresh();
      } else {
        setActionError(getMutationErrorMessage("agent status", action));
      }
    } catch (err) {
      console.error(err);
      setActionError(getMutationErrorMessage("agent status", action));
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div>
      {/* Header Panel */}
      <div className="manager-header">
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "bold", fontFamily: "var(--font-display)" }}>
            Registered Agents ({initialAgents.length})
          </h2>
          <p className="manager-subtitle">Manage registered copilots and their current runtime state.</p>
        </div>
        <div className="stack-actions">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
            style={{ padding: "8px 16px", fontSize: "13px" }}
          >
            {showForm ? <Bot size={16} /> : <Plus size={16} />}
            <span>{showForm ? "Cancel Registration" : "Register New Agent"}</span>
          </button>
        </div>
      </div>

      {actionError ? <InlineNotice kind="error" message={actionError} /> : null}

      {/* Form Card */}
      {showForm && (
        <div className="glass-card" style={{ marginBottom: "24px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "bold", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Bot size={18} className="text-secondary" />
            <span>AI Agent Registration</span>
          </h3>

          {error && (
            <div style={{ color: "var(--risk-high)", backgroundColor: "var(--risk-high-bg)", border: "1px solid rgba(239,68,68,0.2)", padding: "10px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="two-col-grid">
              <div className="form-group">
                <label className="form-label">Agent Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sales Copilot"
                  className="form-input"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Initial Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <input
                type="text"
                placeholder="What does this agent do in production?"
                className="form-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">System Prompt / Instructions (Optional)</label>
              <textarea
                placeholder="The system instructions provided to this LLM agent..."
                className="form-input form-textarea"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "12px" }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`btn btn-primary btn-sm ${loading ? "btn-disabled" : ""}`}
              >
                {loading ? <Loader2 className="animate-spin" size={14} /> : null}
                <span>Register Agent</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Agents List */}
      {initialAgents.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px 0", textAlign: "center" }}>
          <Bot size={40} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
          <div className="text-secondary" style={{ fontSize: "15px" }}>
            No AI agents registered for this company yet. Click the register button above or seed mock data to get started.
          </div>
        </div>
      ) : (
        <div className="manager-list" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {initialAgents.map((agent) => {
            const isExpanded = expandedAgentId === agent.id;
            return (
              <div key={agent.id} className="glass-card" style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
                  <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                    <div style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "10px",
                      backgroundColor: "rgba(255,255,255,0.03)",
                      border: "1px solid var(--border-color)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: agent.status === "ACTIVE" ? "var(--primary)" : "var(--text-muted)"
                    }}>
                      <Bot size={20} />
                    </div>

                    <div>
                      <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#fff", display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>{agent.name}</span>
                        <span style={{
                          fontSize: "10px",
                          fontWeight: "bold",
                          color: agent.status === "ACTIVE" ? "var(--risk-low)" : "var(--text-muted)",
                          backgroundColor: agent.status === "ACTIVE" ? "var(--risk-low-bg)" : "rgba(255,255,255,0.02)",
                          border: agent.status === "ACTIVE" ? "1px solid rgba(59,130,246,0.2)" : "1px solid var(--border-color)",
                          padding: "1px 6px",
                          borderRadius: "4px",
                        }}>
                          {agent.status}
                        </span>
                      </h3>
                      <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "4px" }}>
                        {agent.description || "No description provided."}
                      </p>

                      {/* Developer metadata */}
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "12px", flexWrap: "wrap" }}>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                          <span>Agent ID:</span>
                          <code style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)", backgroundColor: "rgba(0,0,0,0.2)", padding: "2px 4px", borderRadius: "3px" }}>
                            {agent.id}
                          </code>
                        </div>
                        <button
                          onClick={() => handleCopyId(agent.id)}
                          style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", fontSize: "11px" }}
                          aria-label={`Copy agent ID for ${agent.name}`}
                          title="Copy Agent ID for Ingestion API"
                        >
                          {copiedId === agent.id ? <Check size={12} style={{ color: "var(--risk-low)" }} /> : <Copy size={12} />}
                          <span>{copiedId === agent.id ? "Copied" : "Copy ID"}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
                    <button
                      onClick={() => handleToggleStatus(agent.id, agent.status)}
                      disabled={actionLoadingId === agent.id}
                      className={`btn btn-sm ${agent.status === "ACTIVE" ? "btn-danger" : "btn-secondary"}`}
                      style={{ gap: "4px" }}
                      aria-label={`${agent.status === "ACTIVE" ? "Deactivate" : "Activate"} ${agent.name}`}
                      title={agent.status === "ACTIVE" ? "Deactivate agent" : "Activate agent"}
                    >
                      {actionLoadingId === agent.id ? <Loader2 className="animate-spin" size={12} /> : <Power size={12} />}
                      <span>{actionLoadingId === agent.id ? "Updating..." : agent.status === "ACTIVE" ? "Deactivate" : "Activate"}</span>
                    </button>
                    <button
                      onClick={() => setExpandedAgentId(isExpanded ? null : agent.id)}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: "6px" }}
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} details for ${agent.name}`}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details System Prompt display */}
                {isExpanded && (
                  <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--border-color)", animation: "fadeIn 0.2s" }}>
                    <h4 style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                      <FileText size={12} />
                      <span>SYSTEM PROMPT / COMPLIANCE SCOPE</span>
                    </h4>
                    {agent.systemPrompt ? (
                      <div className="code-block" style={{ maxHeight: "180px" }}>{agent.systemPrompt}</div>
                    ) : (
                      <p style={{ fontSize: "12px", color: "var(--text-muted)", fontStyle: "italic" }}>
                        No system prompt was registered. Logs ingested for this agent will still scan for general risk triggers.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
