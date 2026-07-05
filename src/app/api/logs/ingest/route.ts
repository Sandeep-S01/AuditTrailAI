import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analyzeRisk, redactPII } from "@/lib/riskAnalyzer";
import { getApiKeyLast4, getApiKeyLookupCandidates, getCorsHeaders, hashApiKey, isHashedApiKey } from "@/lib/security";
import { createRateLimiter, parseIngestBody, ValidationError } from "@/lib/api-guards";

const ingestIpLimiter = createRateLimiter({ limit: 120, windowMs: 60_000 });
const ingestKeyLimiter = createRateLimiter({ limit: 600, windowMs: 60_000 });

function getAllowedIngestOrigins() {
  return (process.env.ALLOWED_INGEST_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

// Enable CORS for external API ingestion
export async function OPTIONS(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"), getAllowedIngestOrigins());
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req.headers.get("origin"), getAllowedIngestOrigins());
  try {
    const ipRateLimit = ingestIpLimiter.check(getClientIp(req));
    if (!ipRateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many ingestion attempts. Please retry shortly." },
        { status: 429, headers: { ...corsHeaders, "Retry-After": String(ipRateLimit.retryAfterSeconds) } },
      );
    }

    // 1. Resolve API Key from headers
    const authHeader = req.headers.get("Authorization");
    const customHeader = req.headers.get("x-api-key");
    
    let keyString = "";
    if (customHeader) {
      keyString = customHeader.trim();
    } else if (authHeader && authHeader.startsWith("Bearer ")) {
      keyString = authHeader.substring(7).trim();
    }

    if (!keyString) {
      return NextResponse.json(
        { error: "API Key is required. Please provide it in the Authorization header or x-api-key header." },
        { 
          status: 401,
          headers: corsHeaders
        }
      );
    }

    const [hashedCandidate, legacyCandidate] = getApiKeyLookupCandidates(keyString);
    let apiKeyRecord = await db.apiKey.findFirst({
      where: {
        OR: [{ keyHash: hashedCandidate }, { keyHash: legacyCandidate }],
      },
      include: { company: true },
    });

    if (apiKeyRecord && !isHashedApiKey(apiKeyRecord.keyHash)) {
      apiKeyRecord = await db.apiKey.update({
        where: { id: apiKeyRecord.id },
        data: {
          keyHash: hashApiKey(apiKeyRecord.keyHash),
          keyLast4: getApiKeyLast4(apiKeyRecord.keyHash),
        },
        include: { company: true },
      });
    }

    // REJECT requests if revoked or not found
    if (!apiKeyRecord || !apiKeyRecord.active) {
      return NextResponse.json(
        { error: "Invalid, inactive, or revoked API Key. Log ingestion rejected." },
        { 
          status: 401,
          headers: corsHeaders
        }
      );
    }

    const keyRateLimit = ingestKeyLimiter.check(apiKeyRecord.id);
    if (!keyRateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many ingestion requests for this API key. Please retry shortly." },
        { status: 429, headers: { ...corsHeaders, "Retry-After": String(keyRateLimit.retryAfterSeconds) } },
      );
    }

    // 2. Parse Request Body
    const {
      agentId,
      action,
      input,
      output,
      userRequest,
      toolUsed,
      riskLevel,
      riskScore,
      humanApproval,
      metadata,
    } = parseIngestBody(await req.json());

    // 3. Verify Agent exists and belongs to the same company
    const agent = await db.agent.findUnique({
      where: { id: agentId },
    });

    if (!agent || agent.companyId !== apiKeyRecord.companyId) {
      return NextResponse.json(
        { error: "Agent not found or unauthorized access." },
        { 
          status: 404,
          headers: corsHeaders
        }
      );
    }

    if (agent.status === "INACTIVE") {
      return NextResponse.json(
        { error: "Agent is currently marked as INACTIVE. Log ingestion rejected." },
        { 
          status: 400,
          headers: corsHeaders
        }
      );
    }

    // 4. Resolve Risk and Flags
    let finalRiskLevel = riskLevel;
    let finalRiskScore = riskScore !== undefined ? Number(riskScore) : undefined;
    let finalRiskFlags: string[] = [];

    // Fallback to automatic analyzer if risk properties are omitted
    if (!finalRiskLevel || finalRiskScore === undefined) {
      const analysis = analyzeRisk(String(input), String(output));
      finalRiskLevel = finalRiskLevel || analysis.riskLevel;
      finalRiskScore = finalRiskScore !== undefined ? finalRiskScore : analysis.riskScore;
      finalRiskFlags = analysis.riskFlags;
    }

    // Validate riskLevel enum if provided
    const validRiskLevels = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    if (finalRiskLevel && !validRiskLevels.includes(String(finalRiskLevel).toUpperCase())) {
      finalRiskLevel = "LOW";
    }

    // 4.5. Redact PII from saved text
    const redactedInput = redactPII(String(input));
    const redactedOutput = redactPII(String(output));
    const redactedUserRequest = userRequest ? redactPII(String(userRequest)) : null;

    // 5. Save Log Entry
    const logEntry = await db.logEntry.create({
      data: {
        action,
        userRequest: redactedUserRequest,
        toolUsed: toolUsed ? String(toolUsed) : null,
        input: redactedInput,
        output: redactedOutput,
        humanApproval: humanApproval !== undefined ? !!humanApproval : false,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined,
        riskLevel: String(finalRiskLevel).toUpperCase(),
        riskScore: finalRiskScore || 0,
        riskFlags: JSON.parse(JSON.stringify(finalRiskFlags)),
        agentId: agent.id,
        apiKeyId: apiKeyRecord.id,
        companyId: apiKeyRecord.companyId,
      },
      include: {
        agent: {
          select: {
            name: true,
          },
        },
      },
    });

    // 5.5. Send Slack Webhook Alert if Risk is HIGH or CRITICAL
    if (apiKeyRecord.company.slackWebhookUrl && (logEntry.riskLevel === "HIGH" || logEntry.riskLevel === "CRITICAL")) {
      try {
        const payload = {
          text: `🚨 *AuditTrail AI Security Alert*: ${logEntry.riskLevel} Risk Activity Flagged!`,
          attachments: [
            {
              color: logEntry.riskLevel === "CRITICAL" ? "#a855f7" : "#ef4444",
              fields: [
                { title: "Company", value: apiKeyRecord.company.name, short: true },
                { title: "AI Agent", value: logEntry.agent.name, short: true },
                { title: "Action", value: logEntry.action, short: true },
                { title: "Risk Rating", value: `${logEntry.riskLevel} (${logEntry.riskScore}/100)`, short: true },
                { title: "Tool/API Used", value: logEntry.toolUsed || "None", short: true },
                { title: "Human Approval", value: logEntry.humanApproval ? "Manual Review" : "Auto-Executed", short: true },
                { title: "Triggered Flags", value: Array.isArray(logEntry.riskFlags) ? (logEntry.riskFlags as string[]).join(", ") : "None", short: false },
                { title: "Input (Redacted)", value: logEntry.input.substring(0, 200) + (logEntry.input.length > 200 ? "..." : ""), short: false }
              ],
              ts: Math.floor(Date.now() / 1000)
            }
          ]
        };

        fetch(apiKeyRecord.company.slackWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).catch(err => {
          console.error("Slack alert dispatch network error:", err);
        });
      } catch (alertError) {
        console.error("Slack alert generation error:", alertError);
      }
    }

    // 6. Update API Key Last Used timestamp in background
    await db.apiKey.update({
      where: { id: apiKeyRecord.id },
      data: { lastUsedAt: new Date() },
    });

    return NextResponse.json(
      { 
        message: "Log ingested successfully", 
        logId: logEntry.id, 
        riskLevel: logEntry.riskLevel,
        riskScore: logEntry.riskScore,
        humanApproval: logEntry.humanApproval,
        toolUsed: logEntry.toolUsed
      },
      { 
        status: 201, 
        headers: corsHeaders
      }
    );

  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        {
          status: error.status,
          headers: corsHeaders,
        },
      );
    }
    console.error("Log ingestion error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { 
        status: 500,
        headers: corsHeaders
      }
    );
  }
}
