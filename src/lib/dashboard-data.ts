import type { Prisma } from "@prisma/client";

const ALL_RISK_LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export const LOGS_PAGE_SIZE = 25;

export type LogFilters = {
  search: string;
  agentId: string;
  riskLevels: string[];
  page: number;
  pageSize: number;
};

export function buildLogFiltersFromSearchParams(searchParams: URLSearchParams | Record<string, string | string[] | undefined>): LogFilters {
  const getValue = (key: string): string => {
    if (searchParams instanceof URLSearchParams) {
      return searchParams.get(key) ?? "";
    }
    const raw = searchParams[key];
    return Array.isArray(raw) ? raw[0] ?? "" : raw ?? "";
  };

  const search = getValue("q").trim();
  const agentId = getValue("agentId").trim();
  const riskLevels = getValue("risk")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter((value): value is (typeof ALL_RISK_LEVELS)[number] => ALL_RISK_LEVELS.includes(value as (typeof ALL_RISK_LEVELS)[number]));
  const parsedPage = Number.parseInt(getValue("page"), 10);

  return {
    search,
    agentId,
    riskLevels: riskLevels.length > 0 ? riskLevels : [...ALL_RISK_LEVELS],
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
    pageSize: LOGS_PAGE_SIZE,
  };
}

export function buildLogWhereClause(companyId: string, filters: LogFilters): Prisma.LogEntryWhereInput {
  const where: Prisma.LogEntryWhereInput = {
    companyId,
    riskLevel: { in: filters.riskLevels },
  };

  if (filters.agentId) {
    where.agentId = filters.agentId;
  }

  if (filters.search) {
    where.OR = [
      { action: { contains: filters.search, mode: "insensitive" } },
      { input: { contains: filters.search, mode: "insensitive" } },
      { output: { contains: filters.search, mode: "insensitive" } },
      { userRequest: { contains: filters.search, mode: "insensitive" } },
      { toolUsed: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return where;
}

export function createDailyWindows(baseDate: Date, days: number) {
  return Array.from({ length: days }, (_, index) => {
    const offset = days - index - 1;
    const start = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate() - offset, 0, 0, 0, 0));
    const end = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth(), baseDate.getUTCDate() - offset, 23, 59, 59, 999));
    return { start, end };
  });
}
