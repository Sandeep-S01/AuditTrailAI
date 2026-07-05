import React from "react";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { KeysManager } from "@/components/KeysManager";

export const revalidate = 0; // Ensure live data updates

export default async function KeysPage() {
  const session = await getAuthSession();
  const companyId = session.companyId;

  // Fetch API keys belonging to this company
  const apiKeys = await db.apiKey.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      keyLast4: true,
      name: true,
      active: true,
      createdAt: true,
      lastUsedAt: true,
    },
  });

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "20px" }}>
        <div>
          <h1 className="page-title">API Key Management</h1>
          <p className="page-subtitle">Generate credentials for your external LLM agents and system integrations to send logs securely.</p>
        </div>
      </div>

      <KeysManager initialKeys={apiKeys} />
    </div>
  );
}
