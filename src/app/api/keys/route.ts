import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import crypto from "crypto";
import { getApiKeyLast4, hashApiKey } from "@/lib/security";
import { createRateLimiter, parseApiKeyCreateBody, parseApiKeyUpdateBody, ValidationError } from "@/lib/api-guards";

const apiKeyMutationLimiter = createRateLimiter({ limit: 12, windowMs: 60_000 });

function getApiKeyRateLimitKey(companyId: string, action: string) {
  return `${companyId}:${action}`;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const companyId = session.companyId;
    const rateLimit = apiKeyMutationLimiter.check(getApiKeyRateLimitKey(companyId, "create"));
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many API key changes. Please retry shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    const { name } = parseApiKeyCreateBody(await req.json());

    // Generate secure random string prefixed with at_
    const randomHex = crypto.randomBytes(16).toString("hex");
    const generatedKey = `at_live_${randomHex}`;

    const apiKeyRecord = await db.apiKey.create({
      data: {
        keyHash: hashApiKey(generatedKey),
        keyLast4: getApiKeyLast4(generatedKey),
        name,
        companyId,
        active: true,
      },
    });

    // Return the unmasked key only ONCE during creation
    return NextResponse.json({
      id: apiKeyRecord.id,
      name: apiKeyRecord.name,
      key: generatedKey, // raw key displayed once
      active: apiKeyRecord.active,
      createdAt: apiKeyRecord.createdAt,
    }, { status: 201 });

  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Generate API key error:", error);
    return NextResponse.json({ error: "Failed to generate API key." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const companyId = session.companyId;
    const rateLimit = apiKeyMutationLimiter.check(getApiKeyRateLimitKey(companyId, "update"));
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many API key changes. Please retry shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    const { id, active } = parseApiKeyUpdateBody(await req.json());

    // Verify key belongs to user's company
    const apiKeyRecord = await db.apiKey.findUnique({
      where: { id },
    });

    if (!apiKeyRecord || apiKeyRecord.companyId !== companyId) {
      return NextResponse.json({ error: "API Key not found or unauthorized." }, { status: 404 });
    }

    const updatedKey = await db.apiKey.update({
      where: { id },
      data: {
        active: !!active,
      },
    });

    return NextResponse.json(updatedKey);
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Update API Key error:", error);
    return NextResponse.json({ error: "Failed to update API key." }, { status: 500 });
  }
}
