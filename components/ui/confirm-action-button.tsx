"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button, type ButtonProps } from "@/components/ui/button";

type ConfirmActionButtonProps = ButtonProps & {
  confirmMessage: string;
  pendingLabel?: string;
};

export function ConfirmActionButton({
  children,
  confirmMessage,
  pendingLabel = "Выполняем...",
  onClick,
  ...props
}: ConfirmActionButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      {...props}
      disabled={pending || props.disabled}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }

        const shouldContinue = window.confirm(confirmMessage);
        if (!shouldContinue) {
          event.preventDefault();
          return;
        }

        onClick?.(event);
      }}
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
