import { getRuntimeConfigStatus } from "@/lib/env";

export const dynamic = "force-dynamic";

function buildDiagnosticPayload() {
  return process.env.NODE_ENV === "production" ? undefined : true;
}

export async function GET() {
  const configStatus = getRuntimeConfigStatus(process.env);
  const includeDiagnostics = buildDiagnosticPayload();

  if (configStatus.missingRequired.length > 0) {
    return Response.json(
      {
        status: "fail",
        timestamp: new Date().toISOString(),
        checks: {
          config: {
            ok: false,
            ...(includeDiagnostics ? { missing: configStatus.missingRequired } : {}),
          },
          database: {
            ok: false,
            skipped: true,
          },
        },
      },
      { status: 503 },
    );
  }

  try {
    const { db } = await import("@/lib/db");
    await db.$queryRaw`SELECT 1`;

    return Response.json({
      status: configStatus.warnings.length > 0 ? "warn" : "ok",
      timestamp: new Date().toISOString(),
      checks: {
        config: {
          ok: true,
          ...(includeDiagnostics && configStatus.warnings.length > 0
            ? { warnings: configStatus.warnings }
            : {}),
        },
        database: {
          ok: true,
        },
      },
    });
  } catch (error) {
    console.error("Health check database probe failed:", error);

    return Response.json(
      {
        status: "fail",
        timestamp: new Date().toISOString(),
        checks: {
          config: {
            ok: true,
            ...(includeDiagnostics && configStatus.warnings.length > 0
              ? { warnings: configStatus.warnings }
              : {}),
          },
          database: {
            ok: false,
          },
        },
      },
      { status: 503 },
    );
  }
}
