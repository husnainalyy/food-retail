"use client";

import { useMemo } from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type SelectFieldProps = {
  id: string;
  label: string;
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string | null) => void;
  options: SelectOption[];
  disabled?: boolean;
  hint?: string;
  className?: string;
  triggerClassName?: string;
};

export function SelectField({
  id,
  label,
  placeholder = "Select…",
  value,
  onValueChange,
  options,
  disabled,
  hint,
  className,
  triggerClassName,
}: SelectFieldProps) {
  const selectedOption = useMemo(
    () => (value != null ? options.find((o) => o.value === value) : undefined),
    [options, value]
  );

  const displayLabel = selectedOption?.label;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value}
        onValueChange={(next) => onValueChange?.(next ?? null)}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className={cn("w-full", triggerClassName)}
          disabled={disabled}
        >
          <SelectValue placeholder={placeholder}>{displayLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              label={option.label}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
