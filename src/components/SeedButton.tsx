"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Database, Loader2 } from "lucide-react";
import { InlineNotice } from "@/components/InlineNotice";
import { getMutationErrorMessage } from "@/lib/ui-feedback";

export function SeedButton({ isEmpty }: { isEmpty: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSeed = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clearExisting: false }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        setError(getMutationErrorMessage("mock data", "seed"));
      }
    } catch (err) {
      console.error(err);
      setError(getMutationErrorMessage("mock data", "seed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "flex-start" }}>
      <button
        onClick={handleSeed}
        disabled={loading}
        className={`btn ${isEmpty ? "btn-primary" : "btn-secondary"} ${loading ? "btn-disabled" : ""}`}
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={16} />
            <span>Generating Data...</span>
          </>
        ) : (
          <>
            <Database size={16} />
            <span>{isEmpty ? "Generate Mock Data" : "Seed More Mock Data"}</span>
          </>
        )}
      </button>
      {error ? <InlineNotice kind="error" message={error} /> : null}
    </div>
  );
}
