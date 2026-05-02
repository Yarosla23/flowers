import { AlertCircle, CheckCircle2 } from "lucide-react";

import type { ActionState } from "@/actions/shared";

export function ActionMessage({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <p className="flex items-center gap-2 text-sm text-destructive">
        <AlertCircle className="h-4 w-4" />
        {state.error}
      </p>
    );
  }

  if (state.success) {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <CheckCircle2 className="h-4 w-4" />
        {state.success}
      </p>
    );
  }

  return null;
}
