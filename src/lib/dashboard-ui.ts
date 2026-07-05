export type RiskCounts = {
  LOW: number;
  MEDIUM: number;
  HIGH: number;
  CRITICAL: number;
};

export type TrendPoint = {
  label: string;
  count: number;
};

export function buildRiskSegments(counts: RiskCounts) {
  const order: Array<keyof RiskCounts> = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
  const total = order.reduce((sum, key) => sum + counts[key], 0);
  const alertTotal = counts.HIGH + counts.CRITICAL;

  return {
    total,
    alertTotal,
    segments: order.map((key) => ({
      key,
      count: counts[key],
      percentage: total === 0 ? 0 : Number(((counts[key] / total) * 100).toFixed(2)),
    })),
  };
}

export function getTrendSummary(points: TrendPoint[]) {
  const peak = points.reduce(
    (best, point) => (point.count > best.count ? point : best),
    points[0] ?? { label: "", count: 0 },
  );
  const previous = points.at(-2)?.count ?? 0;
  const current = points.at(-1)?.count ?? 0;

  return {
    peakLabel: peak.label,
    peakCount: peak.count,
    deltaFromPrevious: current - previous,
    direction: current > previous ? "up" : current < previous ? "down" : "flat",
  } as const;
}

export function getHealthStatusCopy({
  avgRiskScore,
  alertLogs,
}: {
  avgRiskScore: number;
  alertLogs: number;
}) {
  if (alertLogs > 0 && avgRiskScore <= 30) {
    return {
      tone: "watch",
      title: "Stable with active alerts",
      detail: "Average risk is controlled, but recent high-severity activity needs review.",
    } as const;
  }

  if (avgRiskScore > 40) {
    return {
      tone: "risk",
      title: "Elevated operational risk",
      detail: "Risk trends are above the safe baseline and need inspection.",
    } as const;
  }

  return {
    tone: "healthy",
    title: "Healthy operational posture",
    detail: "Risk, agent activity, and alerting are within expected bounds.",
  } as const;
}
