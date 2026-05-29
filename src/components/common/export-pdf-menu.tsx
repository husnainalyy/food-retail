"use client";

import { useState } from "react";
import { ChevronDown, FileDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ExportPdfMenuItem = {
  id: string;
  label: string;
  description?: string;
  onSelect: () => void;
};

type ExportPdfMenuProps = {
  items: ExportPdfMenuItem[];
  className?: string;
};

export function ExportPdfMenu({ items, className }: ExportPdfMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={cn("relative", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-11 gap-2"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <FileDown className="size-4" aria-hidden />
        Export PDF
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </Button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <ul
            role="menu"
            className="absolute right-0 z-50 mt-2 min-w-[14rem] overflow-hidden rounded-xl border border-border/80 bg-card py-1 shadow-lg"
          >
            {items.map((item) => (
              <li key={item.id} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full flex-col items-start gap-0.5 px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted"
                  onClick={() => {
                    item.onSelect();
                    setOpen(false);
                  }}
                >
                  <span className="font-medium text-foreground">{item.label}</span>
                  {item.description && (
                    <span className="text-xs text-muted-foreground">{item.description}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
