import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession } from "@/lib/auth";
import { isAllowedSlackWebhookUrl } from "@/lib/security";
import { createRateLimiter, parseSettingsBody, ValidationError } from "@/lib/api-guards";

const settingsLimiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

export async function PUT(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const companyId = session.companyId;
    const rateLimit = settingsLimiter.check(`${companyId}:save`);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many settings changes. Please retry shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    const { slackWebhookUrl } = parseSettingsBody(await req.json());

    // Validate URL format if provided
    if (slackWebhookUrl && !isAllowedSlackWebhookUrl(String(slackWebhookUrl).trim())) {
      return NextResponse.json(
        { error: "Invalid Slack Webhook URL. It must begin with https://hooks.slack.com/services/" },
        { status: 400 }
      );
    }

    const updatedCompany = await db.company.update({
      where: { id: companyId },
      data: {
        slackWebhookUrl: slackWebhookUrl ? String(slackWebhookUrl).trim() : null,
      },
    });

    return NextResponse.json({
      message: "Settings updated successfully",
      slackWebhookUrl: updatedCompany.slackWebhookUrl,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Update settings error:", error);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession();
    const companyId = session.companyId;
    const rateLimit = settingsLimiter.check(`${companyId}:test`);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many webhook tests. Please retry shortly." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    const { slackWebhookUrl } = parseSettingsBody(await req.json());

    const webhookToUse = slackWebhookUrl 
      ? String(slackWebhookUrl).trim() 
      : (await db.company.findUnique({ where: { id: companyId } }))?.slackWebhookUrl;

    if (!webhookToUse) {
      return NextResponse.json(
        { error: "No Slack Webhook URL configured." },
        { status: 400 }
      );
    }

    // Validate URL format
    if (!isAllowedSlackWebhookUrl(webhookToUse)) {
      return NextResponse.json(
        { error: "Invalid Webhook URL. It must begin with https://hooks.slack.com/services/" },
        { status: 400 }
      );
    }

    const payload = {
      text: "👋 *AuditTrail AI Integration Test*",
      attachments: [
        {
          color: "#4f46e5", // Brand indigo
          fields: [
            { title: "Status", value: "Connection Successful! ✅", short: true },
            { title: "Workspace", value: session.companyName, short: true },
            { title: "Triggered By", value: session.userName, short: true },
            { title: "Integration Type", value: "Slack Real-Time Security Alerts", short: true },
            { title: "Info", value: "You will now receive instant alerts whenever high or critical risk agent activity is logged.", short: false }
          ],
          ts: Math.floor(Date.now() / 1000)
        }
      ]
    };

    const response = await fetch(webhookToUse, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `Slack rejected request with status ${response.status}`, details: text },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "Test alert dispatched successfully!",
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Test webhook error:", error);
    return NextResponse.json(
      { error: "Failed to dispatch test webhook." },
      { status: 500 }
    );
  }
}
