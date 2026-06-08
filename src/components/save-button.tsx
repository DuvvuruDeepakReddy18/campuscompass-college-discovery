"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type SaveButtonProps = {
  collegeId: string;
  initialSaved: boolean;
  onAuthRequired?: () => void;
  onSavedChange?: (saved: boolean) => void;
  compact?: boolean;
};

export function SaveButton({
  collegeId,
  initialSaved,
  onAuthRequired,
  onSavedChange,
  compact = false
}: SaveButtonProps) {
  const [savedOverride, setSavedOverride] = useState<{ collegeId: string; saved: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const saved = savedOverride?.collegeId === collegeId ? savedOverride.saved : initialSaved;

  async function toggleSave() {
    setLoading(true);
    const response = await fetch("/api/saved/colleges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId })
    });
    const payload = await response.json().catch(() => ({}));
    setLoading(false);

    if (response.status === 401) {
      onAuthRequired?.();
      return;
    }

    if (!response.ok) return;

    setSavedOverride({ collegeId, saved: payload.saved });
    onSavedChange?.(payload.saved);
  }

  return (
    <Button
      aria-label={saved ? "Remove saved college" : "Save college"}
      title={saved ? "Remove saved college" : "Save college"}
      size={compact ? "icon" : "sm"}
      variant={saved ? "primary" : "secondary"}
      disabled={loading}
      onClick={toggleSave}
      className={cn(compact ? "" : "min-w-24")}
    >
      <Heart className={cn("h-4 w-4", saved ? "fill-current" : "")} />
      {compact ? null : saved ? "Saved" : "Save"}
    </Button>
  );
}
