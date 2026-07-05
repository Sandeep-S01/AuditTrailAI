import React from "react";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { LogsManager } from "@/components/LogsManager";
import { buildLogFiltersFromSearchParams, buildLogWhereClause, LOGS_PAGE_SIZE } from "@/lib/dashboard-data";

export const revalidate = 0; // Ensure live data updates

export default async function LogsPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getAuthSession();
  const companyId = session.companyId;
  const resolvedSearchParams = (await searchParams) ?? {};
  const filters = buildLogFiltersFromSearchParams(resolvedSearchParams);
  const where = buildLogWhereClause(companyId, filters);
  const skip = (filters.page - 1) * LOGS_PAGE_SIZE;

  // 1. Fetch Agents for company
  const agents = await db.agent.findMany({
    where: { companyId },
    select: {
      id: true,
      name: true,
    },
    orderBy: { name: "asc" },
  });

  const [logs, totalCount] = await Promise.all([
    db.logEntry.findMany({
      where,
      orderBy: { timestamp: "desc" },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
      skip,
      take: LOGS_PAGE_SIZE,
    }),
    db.logEntry.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / LOGS_PAGE_SIZE));

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "20px" }}>
        <div>
          <h1 className="page-title">Action Audit History</h1>
          <p className="page-subtitle">Detailed records of AI agent prompts, outputs, and security risk compliance.</p>
        </div>
      </div>

      <LogsManager 
        logs={logs}
        agents={agents} 
        companyName={session.companyName}
        initialFilters={filters}
        totalCount={totalCount}
        totalPages={totalPages}
      />
    </div>
  );
}
