import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface LogForReport {
  id: string;
  timestamp: string | Date;
  agentName: string;
  action: string;
  riskLevel: string;
  riskScore: number;
  riskFlags: string[];
  input: string;
  output: string;
  userRequest?: string | null;
  toolUsed?: string | null;
  humanApproval?: boolean;
}

export function generatePdfReport(
  companyName: string,
  logs: LogForReport[],
  filtersSummary: { riskLevels: string[]; agentName: string; search: string }
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const nowStr = new Date().toLocaleString();
  const pageWidth = doc.internal.pageSize.getWidth();

  // --- Title & Header ---
  doc.setFillColor(11, 15, 25); // Dark blue-grey header background
  doc.rect(0, 0, pageWidth, 40, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("AuditTrail AI", 15, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(156, 163, 175);
  doc.text("AI Compliance Observatory log report", 15, 24);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(`Company: ${companyName}`, pageWidth - 15, 18, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(156, 163, 175);
  doc.text(`Exported: ${nowStr}`, pageWidth - 15, 24, { align: "right" });

  // --- Calculations for Summary ---
  let dateRangeStr = "N/A";
  if (logs.length > 0) {
    const timestamps = logs.map(l => new Date(l.timestamp).getTime());
    const minDate = new Date(Math.min(...timestamps));
    const maxDate = new Date(Math.max(...timestamps));
    dateRangeStr = `${minDate.toLocaleDateString()} - ${maxDate.toLocaleDateString()}`;
  }

  const uniqueAgents = Array.from(new Set(logs.map(l => l.agentName)));
  const agentSummaryStr = uniqueAgents.length > 0
    ? `${uniqueAgents.length} Agent(s) (${uniqueAgents.slice(0, 3).join(", ")}${uniqueAgents.length > 3 ? "..." : ""})`
    : "No agents active";

  const criticalCount = logs.filter((l) => l.riskLevel === "CRITICAL").length;
  const highCount = logs.filter((l) => l.riskLevel === "HIGH").length;
  const mediumCount = logs.filter((l) => l.riskLevel === "MEDIUM").length;
  const lowCount = logs.filter((l) => l.riskLevel === "LOW").length;

  // --- Summary Section ---
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(17, 24, 39); // dark text
  doc.text("Compliance Audit Report", 15, 52);

  // Divider line
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(15, 55, pageWidth - 15, 55);

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(55, 65, 81);
  doc.text("AUDIT METRICS SUMMARY", 15, 62);
  
  doc.setFont("helvetica", "normal");
  doc.setTextColor(75, 85, 99);
  doc.text(`Date Range: ${dateRangeStr}`, 15, 67);
  doc.text(`Total Logs Evaluated: ${logs.length}`, 15, 72);
  doc.text(`AI Agent Scope: ${agentSummaryStr}`, 15, 77);

  // Filters description
  const activeFilters = [];
  if (filtersSummary.riskLevels.length > 0) {
    activeFilters.push(`Risks: ${filtersSummary.riskLevels.join(", ")}`);
  }
  if (filtersSummary.agentName) {
    activeFilters.push(`Agent: ${filtersSummary.agentName}`);
  }
  if (filtersSummary.search) {
    activeFilters.push(`Query: "${filtersSummary.search}"`);
  }
  const filtersText = activeFilters.length > 0 ? activeFilters.join(" | ") : "None (All records)";
  doc.text(`Active Filters: ${filtersText}`, 15, 82);

  // Risk Counts grid box
  doc.setFillColor(243, 244, 246);
  doc.rect(130, 58, 65, 27, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text("Risk Distribution Profile", 134, 63);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(`• CRITICAL Alerts:  ${criticalCount}`, 134, 68);
  doc.text(`• HIGH Risk events:  ${highCount}`, 134, 72);
  doc.text(`• MEDIUM Risk events: ${mediumCount}`, 134, 76);
  doc.text(`• LOW Risk logs:     ${lowCount}`, 134, 80);

  // --- High/Critical Risk Alerts Section ---
  const criticalLogs = logs.filter((l) => l.riskLevel === "CRITICAL" || l.riskLevel === "HIGH");
  let yOffset = 94;

  if (criticalLogs.length > 0) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(185, 28, 28); // Dark red alert text
    doc.text(`SECURITY ALERTS FEED (${criticalLogs.length} EVENTS FOR REVIEW)`, 15, yOffset);
    yOffset += 3;
    doc.setDrawColor(239, 68, 68);
    doc.line(15, yOffset, pageWidth - 15, yOffset);
    yOffset += 5;

    doc.setFontSize(9);
    
    // List up to 3 major alerts
    criticalLogs.slice(0, 3).forEach((log) => {
      // Avoid overflow if yOffset gets too high, push a new page
      if (yOffset > 250) {
        doc.addPage();
        yOffset = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.setTextColor(17, 24, 39);
      doc.text(
        `[${log.riskLevel} - Score: ${log.riskScore}] ${log.action} — Agent: ${log.agentName} (${new Date(
          log.timestamp
        ).toLocaleDateString()})`,
        15,
        yOffset
      );
      yOffset += 4;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(107, 114, 128);
      
      const flagsStr = log.riskFlags.length > 0 ? log.riskFlags.join(", ") : "None";
      const toolStr = log.toolUsed || "None (Core)";
      const approvalStr = log.humanApproval ? "Approved by human" : "Auto-Executed";
      doc.text(`Flags: ${flagsStr} | Tool/API: ${toolStr} | Status: ${approvalStr}`, 18, yOffset);
      yOffset += 4;
      
      const requestTrunc = log.userRequest && log.userRequest.length > 90 
        ? log.userRequest.substring(0, 90) + "..." 
        : log.userRequest || "No user request logged";
      doc.text(`User Request: "${requestTrunc}"`, 18, yOffset);
      yOffset += 6;
    });
  }

  // Check offset space before adding table, add page if tight
  if (yOffset > 220) {
    doc.addPage();
    yOffset = 20;
  } else {
    yOffset += 4;
  }

  // --- Logs Table ---
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(17, 24, 39);
  doc.text("Detailed Audit History Logs", 15, yOffset);

  const tableBody = logs.map((log) => [
    new Date(log.timestamp).toLocaleDateString() +
      " " +
      new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    log.agentName,
    log.action,
    log.toolUsed || "None",
    log.humanApproval ? "Manual" : "Auto",
    log.riskLevel,
    log.riskScore.toString(),
  ]);

  autoTable(doc, {
    startY: yOffset + 3,
    head: [["Timestamp", "AgentName", "Action", "Tool/API", "Approval", "RiskLevel", "Score"]],
    body: tableBody,
    theme: "striped",
    headStyles: { fillColor: [79, 70, 229] }, // Brand indigo
    styles: { fontSize: 8 },
    columnStyles: {
      5: { fontStyle: "bold" },
    },
    didParseCell: (data) => {
      // Color code the Risk Level column (index 5)
      if (data.section === "body" && data.column.index === 5) {
        const text = data.cell.text[0];
        if (text === "CRITICAL") {
          data.cell.styles.textColor = [168, 85, 247]; // purple
        } else if (text === "HIGH") {
          data.cell.styles.textColor = [239, 68, 68]; // red
        } else if (text === "MEDIUM") {
          data.cell.styles.textColor = [245, 158, 11]; // orange
        } else {
          data.cell.styles.textColor = [59, 130, 246]; // blue
        }
      }
    },
  });

  // Save the PDF
  doc.save(`audittrail-report-${new Date().toISOString().substring(0, 10)}.pdf`);
}
