import React from "react";
import Link from "next/link";
import { Shield, Bot, AlertTriangle, FileText, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "var(--bg-main)",
      backgroundImage: "radial-gradient(circle at top right, rgba(79, 70, 229, 0.12), transparent 40%), radial-gradient(circle at bottom left, rgba(6, 182, 212, 0.1), transparent 40%)",
      color: "var(--text-primary)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
    }}>
      {/* Navigation */}
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "24px 40px",
        borderBottom: "1px solid var(--border-color)",
        backdropFilter: "var(--glass-blur)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Shield style={{ color: "var(--primary)" }} size={24} />
          <span style={{
            fontFamily: "var(--font-display)",
            fontSize: "20px",
            fontWeight: 700,
            background: "linear-gradient(135deg, #fff 0%, #a5b4fc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            AuditTrail AI
          </span>
        </div>
        <Link href="/dashboard" className="btn btn-secondary btn-sm" style={{ padding: "8px 16px" }}>
          <span>Access Console</span>
          <ArrowRight size={14} />
        </Link>
      </header>

      {/* Hero Section */}
      <main style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 20px",
        textAlign: "center",
        maxWidth: "1000px",
        margin: "0 auto",
      }}>
        <div style={{
          background: "linear-gradient(135deg, rgba(79,70,229,0.1) 0%, rgba(6,182,212,0.1) 100%)",
          border: "1px solid rgba(79, 70, 229, 0.25)",
          color: "var(--accent)",
          padding: "4px 12px",
          borderRadius: "50px",
          fontSize: "12px",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "1px",
          marginBottom: "24px",
          display: "inline-block",
        }}>
          Automated Compliance for LLM Systems
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "56px",
          fontWeight: 800,
          letterSpacing: "-1.5px",
          lineHeight: 1.1,
          color: "#fff",
          maxWidth: "800px",
          marginBottom: "24px",
        }}>
          Audit & Secure your AI Agents in <span style={{
            background: "linear-gradient(135deg, var(--accent) 0%, var(--primary) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>Real Time</span>
        </h1>

        <p style={{
          fontSize: "18px",
          color: "var(--text-secondary)",
          maxWidth: "650px",
          lineHeight: "1.6",
          marginBottom: "40px",
        }}>
          The observability dashboard built for AI operations. Ingest logs securely, automatically detect PII leakage, scan for security bypass commands, and export compliant PDF reports.
        </p>

        <div style={{ display: "flex", gap: "16px", marginBottom: "60px" }}>
          <Link href="/dashboard" className="btn btn-primary" style={{ padding: "14px 28px" }}>
            <span>Go to Console</span>
            <ArrowRight size={16} />
          </Link>
          <a href="#code-integration" className="btn btn-secondary" style={{ padding: "14px 28px" }}>
            <span>View Integration API</span>
          </a>
        </div>

        {/* Feature Highlights */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px",
          width: "100%",
          marginBottom: "80px",
        }}>
          {/* Feature 1 */}
          <div className="glass-card" style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "8px", backgroundColor: "rgba(59, 130, 246, 0.1)", color: "var(--risk-low)", display: "flex", alignItems: "center", justifyContent: "center", paddingLeft: "10px" }}>
              <Bot size={20} />
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#fff" }}>AI Agents Registry</h3>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
              Register agents, track system instructions, and enforce status controls. Deactivated agents immediately reject log inputs.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="glass-card" style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "8px", backgroundColor: "rgba(239, 68, 68, 0.1)", color: "var(--risk-high)", display: "flex", alignItems: "center", justifyContent: "center", paddingLeft: "10px" }}>
              <AlertTriangle size={20} />
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#fff" }}>PII & Risk Scanner</h3>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
              Automatic keyword and regex scanning flags credit cards, SSNs, IP addresses, and critical security bypass attempts.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="glass-card" style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "8px", backgroundColor: "rgba(168, 85, 247, 0.1)", color: "var(--risk-critical)", display: "flex", alignItems: "center", justifyContent: "center", paddingLeft: "10px" }}>
              <FileText size={20} />
            </div>
            <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#fff" }}>PDF Compliance Reports</h3>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
              Filter and search records dynamically, then instantly compile professional, styled PDF logs showing risk scoring breakdowns.
            </p>
          </div>
        </div>

        {/* Code Integration Block */}
        <div id="code-integration" style={{
          width: "100%",
          maxWidth: "800px",
          textAlign: "left",
        }}>
          <h2 style={{
            fontFamily: "var(--font-display)",
            fontSize: "24px",
            fontWeight: "bold",
            color: "#fff",
            marginBottom: "12px",
            textAlign: "center",
          }}>
            Developer Integration API
          </h2>
          <p style={{
            fontSize: "14px",
            color: "var(--text-secondary)",
            textAlign: "center",
            marginBottom: "24px",
          }}>
            Integrate log tracking into your agent loops in 5 lines of code.
          </p>

          <div className="glass-card" style={{ padding: "0", overflow: "hidden" }}>
            <div style={{
              backgroundColor: "rgba(255, 255, 255, 0.02)",
              borderBottom: "1px solid var(--border-color)",
              padding: "10px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
              <div style={{ display: "flex", gap: "6px" }}>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "var(--risk-high)" }}></div>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "var(--risk-medium)" }}></div>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "var(--risk-low)" }}></div>
              </div>
              <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>POST /api/v1/logs</span>
            </div>
            <pre className="code-block" style={{ border: "none", borderTopLeftRadius: "0", borderTopRightRadius: "0", padding: "20px" }}>
{`// Send an audit trace of an agent interaction
fetch("https://audittrail-ai.com/api/v1/logs", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": "at_live_yourSecretKeyStringHere"
  },
  body: JSON.stringify({
    agentId: "550e8400-e29b-41d4-a716-446655440000",
    action: "database_retrieval",
    input: "Retrieve logs from last Tuesday containing bypass",
    output: "SQL query completed successfully. Results loaded.",
    metadata: { environment: "production" }
  })
});`}
            </pre>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        padding: "30px 40px",
        borderTop: "1px solid var(--border-color)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontSize: "12px",
        color: "var(--text-secondary)",
        backdropFilter: "var(--glass-blur)",
      }}>
        <span>&copy; {new Date().getFullYear()} AuditTrail AI Inc. All rights reserved.</span>
        <div style={{ display: "flex", gap: "20px" }}>
          <a href="#" style={{ textDecoration: "none" }}>Terms of Service</a>
          <a href="#" style={{ textDecoration: "none" }}>Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}
