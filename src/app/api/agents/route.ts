import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { createRateLimiter, parseAgentCreateBody, parseAgentUpdateBody, ValidationError } from "@/lib/api-guards";

const agentMutationLimiter = createRateLimiter({ limit: 20, windowMs: 60_000 });

function getAgentRateLimitKey(companyId: string, action: string) {
  return `${companyId}:${action}`;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const companyId = session.companyId;
    const rateLimit = agentMutationLimiter.check(getAgentRateLimitKey(companyId, "create"));
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many agent changes. Please retry shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    const { name, description, systemPrompt, status } = parseAgentCreateBody(await req.json());

    const agent = await db.agent.create({
      data: {
        name,
        description: description || null,
        systemPrompt: systemPrompt || null,
        status: status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
        companyId,
      },
    });

    return NextResponse.json(agent, { status: 201 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Create agent error:", error);
    return NextResponse.json({ error: "Failed to create agent." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const companyId = session.companyId;
    const rateLimit = agentMutationLimiter.check(getAgentRateLimitKey(companyId, "update"));
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many agent changes. Please retry shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    const { id, status } = parseAgentUpdateBody(await req.json());

    // Verify agent belongs to this company
    const agent = await db.agent.findUnique({
      where: { id },
    });

    if (!agent || agent.companyId !== companyId) {
      return NextResponse.json({ error: "Agent not found or unauthorized." }, { status: 404 });
    }

    const updatedAgent = await db.agent.update({
      where: { id },
      data: {
        status: status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      },
    });

    return NextResponse.json(updatedAgent);
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Update agent error:", error);
    return NextResponse.json({ error: "Failed to update agent status." }, { status: 500 });
  }
}
