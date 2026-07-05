const REQUIRED_SERVER_ENV = [
  "DATABASE_URL",
  "CLERK_SECRET_KEY",
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
] as const;

type EnvMap = Partial<Record<string, string | undefined>>;

export interface RuntimeConfigStatus {
  missingRequired: string[];
  warnings: string[];
}

export function getRuntimeConfigStatus(env: EnvMap): RuntimeConfigStatus {
  const missingRequired = REQUIRED_SERVER_ENV.filter((key) => !env[key]?.trim());
  const warnings: string[] = [];

  if (env.NODE_ENV === "production" && !env.ALLOWED_INGEST_ORIGINS?.trim()) {
    warnings.push(
      "ALLOWED_INGEST_ORIGINS is not configured. Browser-based ingest clients will be blocked by CORS.",
    );
  }

  return { missingRequired: [...missingRequired], warnings };
}

export function assertServerEnv(env: EnvMap): void {
  const { missingRequired } = getRuntimeConfigStatus(env);

  if (missingRequired.length === 0) {
    return;
  }

  throw new Error(
    `Missing required environment variables: ${missingRequired.join(", ")}`,
  );
}

export function assertDatabaseEnv(env: EnvMap): void {
  if (env.DATABASE_URL?.trim()) {
    return;
  }

  throw new Error("Missing required environment variables: DATABASE_URL");
}
