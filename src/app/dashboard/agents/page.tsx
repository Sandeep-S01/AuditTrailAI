import React from "react";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AgentsManager } from "@/components/AgentsManager";

export const revalidate = 0; // Ensure live data updates

export default async function AgentsPage() {
  const session = await getAuthSession();
  const companyId = session.companyId;

  // Fetch agents belonging to this company
  const agents = await db.agent.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "20px" }}>
        <div>
          <h1 className="page-title">AI Agents Registry</h1>
          <p className="page-subtitle">Register and manage AI agents, inspect system prompts, and toggle active status.</p>
        </div>
      </div>

      <AgentsManager initialAgents={agents} />
    </div>
  );
}
