"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ErrorMessageProps = {
  message: string;
  onRetry?: () => void;
  className?: string;
};

export function ErrorMessage({ message, onRetry, className }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex gap-3">
        <AlertCircle className="size-5 shrink-0 text-destructive" aria-hidden />
        <p className="text-sm leading-relaxed text-destructive">{message}</p>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="min-h-11 shrink-0 gap-2 border-destructive/30"
        >
          <RotateCcw className="size-4" aria-hidden />
          Try again
        </Button>
      )}
    </div>
  );
}
