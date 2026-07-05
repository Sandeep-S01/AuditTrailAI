"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Key, 
  Plus, 
  Copy, 
  Check, 
  Trash2, 
  AlertTriangle, 
  Calendar, 
  Clock, 
  Loader2,
  Lock
} from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { InlineNotice } from "@/components/InlineNotice";
import { maskApiKey } from "@/lib/security";
import {
  getApiKeyStatusConfirmation,
  getMutationErrorMessage,
} from "@/lib/ui-feedback";

interface ApiKey {
  id: string;
  keyLast4: string;
  name: string;
  active: boolean;
  createdAt: string | Date;
  lastUsedAt: string | Date | null;
}

interface KeysManagerProps {
  initialKeys: ApiKey[];
}

export function KeysManager({ initialKeys }: KeysManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Creation States
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [newKeyData, setNewKeyData] = useState<{ name: string; key: string } | null>(null);
  const [actionError, setActionError] = useState("");
  const [pendingToggle, setPendingToggle] = useState<ApiKey | null>(null);
  const [toggleLoading, setToggleLoading] = useState(false);

  const router = useRouter();

  // Copy helper
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Generate Key
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        const data = await res.json();
        setNewKeyData({ name: data.name, key: data.key });
        setName("");
        setShowForm(false);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to generate key.");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Toggle Key Status (Active / Revoked)
  const handleToggleKey = async (id: string) => {
    setActionError("");
    const currentKey = initialKeys.find((key) => key.id === id);
    if (!currentKey) {
      setActionError(getMutationErrorMessage("API key status", "update"));
      return;
    }
    setPendingToggle(currentKey);
  };

  const confirmToggleKey = async () => {
    if (!pendingToggle) {
      return;
    }

    setToggleLoading(true);
    try {
      const res = await fetch("/api/keys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pendingToggle.id, active: !pendingToggle.active }),
      });

      if (res.ok) {
        setPendingToggle(null);
        router.refresh();
      } else {
        setActionError(getMutationErrorMessage("API key status", "update"));
      }
    } catch (err) {
      console.error(err);
      setActionError(getMutationErrorMessage("API key status", "update"));
    } finally {
      setToggleLoading(false);
    }
  };

  // Format Date
  const formatDate = (dateVal: string | Date | null) => {
    if (!dateVal) return "Never used";
    const d = new Date(dateVal);
    return (
      d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
      " " +
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  const pendingToggleCopy = pendingToggle
    ? getApiKeyStatusConfirmation(pendingToggle.active)
    : null;

  return (
    <div>
      {/* Header Panel */}
      <div className="manager-header">
        <div>
          <h2 style={{ fontSize: "18px", fontWeight: "bold", fontFamily: "var(--font-display)" }}>
            Active API Ingest Keys ({initialKeys.filter(k => k.active).length})
          </h2>
          <p className="manager-subtitle">Control which integrations can send logs into the platform.</p>
        </div>
        <div className="stack-actions">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
            style={{ padding: "8px 16px", fontSize: "13px" }}
          >
            {showForm ? <Lock size={16} /> : <Plus size={16} />}
            <span>{showForm ? "Cancel" : "Generate Ingest Key"}</span>
          </button>
        </div>
      </div>

      {actionError ? <InlineNotice kind="error" message={actionError} /> : null}

      {/* Form Card */}
      {showForm && (
        <div className="glass-card" style={{ marginBottom: "24px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "bold", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Key size={18} className="text-secondary" />
            <span>Generate Log Ingestion Key</span>
          </h3>

          {error && (
            <div style={{ color: "var(--risk-high)", backgroundColor: "var(--risk-high-bg)", border: "1px solid rgba(239,68,68,0.2)", padding: "10px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Key Name / Description *</label>
              <input
                type="text"
                placeholder="e.g. Kubernetes Ingestion Agent, Production LLM Gateway"
                className="form-input"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <span style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
                Name this key after the specific server, cluster, or environment that will use it to send logs.
              </span>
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
                <span>Generate API Key</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Display New Key ONCE */}
      {newKeyData && (
        <div className="drawer-backdrop modal-backdrop" style={{ justifyContent: "center", alignItems: "center" }} role="presentation">
          <div className="glass-card modal-content" style={{ width: "90%", maxWidth: "550px", border: "1px solid rgba(79, 70, 229, 0.4)", animation: "fadeIn 0.2s" }} role="dialog" aria-modal="true" aria-labelledby="new-key-title">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--risk-medium)", marginBottom: "16px" }}>
              <AlertTriangle size={24} />
              <h3 id="new-key-title" style={{ fontSize: "18px", fontWeight: "bold", color: "#fff" }}>Copy Your New API Key</h3>
            </div>
            
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "20px", lineHeight: "1.5" }}>
              This key is generated securely. For your compliance and protection, <strong>we only display this key once</strong>.
              {" "}You will not be able to retrieve it again. Copy it now and save it in a safe place.
            </p>

            <div className="form-group" style={{ marginBottom: "24px" }}>
              <label className="form-label" style={{ color: "var(--accent)" }}>KEY NAME: {newKeyData.name}</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  readOnly
                  className="form-input"
                  value={newKeyData.key}
                  style={{ fontFamily: "var(--font-mono)", fontSize: "13px", backgroundColor: "rgba(0,0,0,0.5)", border: "1px solid var(--primary-glow)" }}
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <button
                  onClick={() => handleCopyText(newKeyData.key, "modal-key")}
                  className="btn btn-primary"
                  style={{ padding: "0 16px" }}
                  aria-label="Copy new API key"
                >
                  {copiedText === "modal-key" ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              {copiedText === "modal-key" && (
                <span style={{ fontSize: "11px", color: "var(--risk-low)", marginTop: "4px", fontWeight: "bold" }}>
                  Copied API Key to clipboard!
                </span>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setNewKeyData(null)}
                className="btn btn-secondary btn-sm"
                style={{ padding: "8px 16px" }}
              >
                I have saved this key
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keys List */}
      {initialKeys.length === 0 ? (
        <div className="glass-card" style={{ padding: "60px 0", textAlign: "center" }}>
          <Key size={40} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
          <div className="text-secondary" style={{ fontSize: "15px" }}>
            No API Ingestion Keys generated yet. Generate a key to begin sending logs from external agents.
          </div>
        </div>
      ) : (
        <div className="manager-list" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {initialKeys.map((k) => (
            <div key={k.id} className="glass-card" style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
              
              {/* Key Details */}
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
                  color: k.active ? "var(--accent)" : "var(--text-muted)"
                }}>
                  <Key size={20} />
                </div>

                <div>
                  <h3 style={{ fontSize: "15px", fontWeight: "bold", color: "#fff", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>{k.name}</span>
                    <span className={`badge ${k.active ? "badge-low" : "badge-high"}`} style={{ fontSize: "9px", padding: "1px 6px" }}>
                      {k.active ? "ACTIVE" : "REVOKED"}
                    </span>
                  </h3>
                  
                  {/* Masked Key Display */}
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px" }}>
                    <code style={{ fontSize: "12px", color: "var(--text-secondary)", fontFamily: "var(--font-mono)", backgroundColor: "rgba(0,0,0,0.2)", padding: "2px 6px", borderRadius: "4px" }}>
                      {maskApiKey(k.keyLast4)}
                    </code>
                  </div>

                  {/* Metadata info */}
                  <div style={{ display: "flex", gap: "16px", marginTop: "12px", flexWrap: "wrap" }}>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Calendar size={12} />
                      <span>Created: {new Date(k.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                      <Clock size={12} />
                      <span>Last Used: {formatDate(k.lastUsedAt)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div>
                <button
                  onClick={() => handleToggleKey(k.id)}
                  className={`btn btn-sm ${k.active ? "btn-danger" : "btn-secondary"}`}
                  disabled={toggleLoading && pendingToggle?.id === k.id}
                  style={{ gap: "4px" }}
                  aria-label={`${k.active ? "Revoke" : "Re-enable"} API key ${k.name}`}
                >
                  <Trash2 size={12} />
                  <span>{k.active ? "Revoke Key" : "Re-Enable Key"}</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingToggle !== null}
        title={pendingToggleCopy?.title ?? ""}
        message={pendingToggleCopy?.message ?? ""}
        confirmLabel={pendingToggleCopy?.confirmLabel ?? ""}
        confirmTone={pendingToggle?.active ? "danger" : "default"}
        isSubmitting={toggleLoading}
        onCancel={() => {
          if (!toggleLoading) {
            setPendingToggle(null);
          }
        }}
        onConfirm={confirmToggleKey}
      />
    </div>
  );
}
