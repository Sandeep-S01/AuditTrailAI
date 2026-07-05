"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

interface InlineNoticeProps {
  kind: "error" | "success" | "info";
  message: string;
}

export function InlineNotice({ kind, message }: InlineNoticeProps) {
  const Icon = kind === "error" ? AlertTriangle : kind === "success" ? CheckCircle2 : Info;

  return (
    <div
      aria-live={kind === "error" ? "assertive" : "polite"}
      className={`inline-notice inline-notice-${kind}`}
      role={kind === "error" ? "alert" : "status"}
    >
      <Icon size={16} />
      <span>{message}</span>
    </div>
  );
}
