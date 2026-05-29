"use client";

import { Loader2 } from "lucide-react";
import type { VariantProps } from "class-variance-authority";

import { Button, type buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LoadingButtonProps = React.ComponentProps<typeof Button> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
    loadingText?: string;
  };

export function LoadingButton({
  loading = false,
  loadingText,
  disabled,
  children,
  className,
  size = "lg",
  type = "button",
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      size={size}
      className={cn("btn-premium w-full gap-2", className)}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {loading ? (loadingText ?? children) : children}
    </Button>
  );
}
