"use client";

import { useState } from "react";
import { AuthDialog } from "@/components/auth-dialog";
import { SaveButton } from "@/components/save-button";
import type { UserSafe } from "@/lib/types";

type DetailActionsProps = {
  collegeId: string;
  initialSaved: boolean;
};

export function DetailActions({ collegeId, initialSaved }: DetailActionsProps) {
  const [authOpen, setAuthOpen] = useState(false);
  const [, setUser] = useState<UserSafe | null>(null);

  return (
    <>
      <SaveButton
        collegeId={collegeId}
        initialSaved={initialSaved}
        onAuthRequired={() => setAuthOpen(true)}
      />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={setUser} />
    </>
  );
}
