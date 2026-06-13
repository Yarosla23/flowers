import { AlertCircle, CheckCircle2 } from "lucide-react";

export function ActionMessage({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <p className="flex items-center gap-2 text-sm text-destructive">
        <AlertCircle className="h-4 w-4" />
        {error}
      </p>
    );
  }

  if (success) {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <CheckCircle2 className="h-4 w-4" />
        {success}
      </p>
    );
  }

  return null;
}
