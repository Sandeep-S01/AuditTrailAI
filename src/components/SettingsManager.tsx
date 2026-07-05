"use client";

import React, { useState } from "react";
import { Bell, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface SettingsManagerProps {
  initialWebhook: string | null;
}

export function SettingsManager({ initialWebhook }: SettingsManagerProps) {
  const [webhookUrl, setWebhookUrl] = useState(initialWebhook || "");
  const [saveLoading, setSaveLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [testStatus, setTestStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    setSaveStatus(null);
    setTestStatus(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slackWebhookUrl: webhookUrl }),
      });

      const data = await res.json();

      if (res.ok) {
        setSaveStatus({ type: "success", message: "Webhook URL saved successfully!" });
      } else {
        setSaveStatus({ type: "error", message: data.error || "Failed to save settings." });
      }
    } catch (err) {
      console.error(err);
      setSaveStatus({ type: "error", message: "A network error occurred. Please try again." });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleTest = async () => {
    setTestLoading(true);
    setTestStatus(null);
    setSaveStatus(null);

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slackWebhookUrl: webhookUrl }),
      });

      const data = await res.json();

      if (res.ok) {
        setTestStatus({ type: "success", message: "Test alert dispatched! Check your Slack channel." });
      } else {
        setTestStatus({ type: "error", message: data.error || "Failed to send test alert." });
      }
    } catch (err) {
      console.error(err);
      setTestStatus({ type: "error", message: "Network error trying to send test alert." });
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <div className="glass-card action-panel dashboard-panel settings-panel">
      <div className="chart-title" style={{ marginBottom: "16px" }}>
        <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Bell size={18} style={{ color: "var(--accent)" }} />
          <span>Real-Time Slack Alerts</span>
        </span>
      </div>

      <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "20px", lineHeight: "1.5" }}>
        Connect a Slack webhook URL to receive instant security alerts in your engineering channel when <strong>HIGH</strong> or <strong>CRITICAL</strong> risk agent behaviors are flagged.
      </p>

      <form onSubmit={handleSave} className="settings-form">
        <div className="form-group" style={{ marginBottom: "16px" }}>
          <label className="form-label" style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            Slack Webhook URL
          </label>
          <input
            type="url"
            placeholder="https://hooks.slack.com/services/..."
            className="form-input"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            style={{ fontSize: "13px", fontFamily: "var(--font-mono)" }}
          />
        </div>

        {/* Status Messages */}
        {saveStatus && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            color: saveStatus.type === "success" ? "var(--risk-low)" : "var(--risk-high)",
            backgroundColor: saveStatus.type === "success" ? "var(--risk-low-bg)" : "var(--risk-high-bg)",
            border: saveStatus.type === "success" ? "1px solid rgba(59,130,246,0.15)" : "1px solid rgba(239,68,68,0.15)",
            padding: "10px 14px",
            borderRadius: "6px",
            marginBottom: "16px"
          }}>
            {saveStatus.type === "success" ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
            <span>{saveStatus.message}</span>
          </div>
        )}

        {testStatus && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            color: testStatus.type === "success" ? "var(--risk-low)" : "var(--risk-high)",
            backgroundColor: testStatus.type === "success" ? "var(--risk-low-bg)" : "var(--risk-high-bg)",
            border: testStatus.type === "success" ? "1px solid rgba(59,130,246,0.15)" : "1px solid rgba(239,68,68,0.15)",
            padding: "10px 14px",
            borderRadius: "6px",
            marginBottom: "16px"
          }}>
            {testStatus.type === "success" ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
            <span>{testStatus.message}</span>
          </div>
        )}

        <div className="stack-actions">
          <button
            type="submit"
            disabled={saveLoading}
            className={`btn btn-primary ${saveLoading ? "btn-disabled" : ""}`}
            style={{ flex: 1, padding: "10px", fontSize: "13px" }}
          >
            {saveLoading ? <Loader2 className="animate-spin" size={14} /> : null}
            <span>Save Settings</span>
          </button>
          
          <button
            type="button"
            disabled={testLoading || !webhookUrl}
            onClick={handleTest}
            className={`btn btn-secondary ${testLoading || !webhookUrl ? "btn-disabled" : ""}`}
            style={{ padding: "10px 16px", fontSize: "13px" }}
            title="Send test alert notification"
          >
            {testLoading ? <Loader2 className="animate-spin" size={14} /> : null}
            <span>Test Webhook</span>
          </button>
        </div>
      </form>
    </div>
  );
}
