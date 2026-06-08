"use client";

import { useState } from "react";
import { BookmarkCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type SaveComparisonButtonProps = {
  collegeIds: string[];
  onAuthRequired?: () => void;
};

export function SaveComparisonButton({ collegeIds, onAuthRequired }: SaveComparisonButtonProps) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function save() {
    setStatus("saving");
    const response = await fetch("/api/saved/comparisons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeIds })
    });

    if (response.status === 401) {
      setStatus("idle");
      onAuthRequired?.();
      return;
    }

    setStatus(response.ok ? "saved" : "error");
  }

  return (
    <Button variant={status === "saved" ? "primary" : "secondary"} onClick={save} disabled={status === "saving"}>
      <BookmarkCheck className="h-4 w-4" />
      {status === "saving" ? "Saving..." : status === "saved" ? "Saved" : "Save comparison"}
    </Button>
  );
}
