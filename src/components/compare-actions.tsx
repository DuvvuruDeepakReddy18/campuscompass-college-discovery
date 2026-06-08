"use client";

import { useState } from "react";
import { AuthDialog } from "@/components/auth-dialog";
import { SaveComparisonButton } from "@/components/save-comparison-button";
import type { UserSafe } from "@/lib/types";

type CompareActionsProps = {
  collegeIds: string[];
};

export function CompareActions({ collegeIds }: CompareActionsProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [, setUser] = useState<UserSafe | null>(null);

  return (
    <>
      <SaveComparisonButton collegeIds={collegeIds} onAuthRequired={() => setAuthOpen(true)} />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={setUser} />
    </>
  );
}
