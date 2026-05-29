import * as React from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FormFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  labelClassName?: string;
} & (
  | {
      multiline?: false;
      inputProps?: React.ComponentProps<typeof Input>;
    }
  | {
      multiline: true;
      inputProps?: React.ComponentProps<typeof Textarea>;
    }
);

const fieldClass = "input-premium md:text-sm";

export function FormField({
  id,
  label,
  hint,
  error,
  className,
  labelClassName,
  multiline,
  inputProps,
}: FormFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label
        htmlFor={id}
        className={cn(
          "text-[0.8125rem] font-semibold text-foreground/90",
          labelClassName
        )}
      >
        {label}
      </Label>
      {multiline ? (
        <Textarea
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={cn(fieldClass, "min-h-[100px] resize-none py-3")}
          {...(inputProps as React.ComponentProps<typeof Textarea>)}
        />
      ) : (
        <Input
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={fieldClass}
          {...(inputProps as React.ComponentProps<typeof Input>)}
        />
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
