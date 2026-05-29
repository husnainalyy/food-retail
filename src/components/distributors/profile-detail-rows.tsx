import { formatDate, formatPhone } from "@/lib/utils";

type DetailRowProps = {
  label: string;
  value: string | null | undefined;
};

export function DetailRow({ label, value }: DetailRowProps) {
  const display = value?.trim() ? value : "—";
  return (
    <div className="border-b border-border/50 py-3 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 break-words text-[0.9375rem] text-foreground">{display}</dd>
    </div>
  );
}

export function PhoneRow({ label, value }: DetailRowProps) {
  const display = formatPhone(value);
  const href = value?.trim() ? `tel:${value.trim()}` : null;
  return (
    <div className="border-b border-border/50 py-3 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-[0.9375rem]">
        {href ? (
          <a href={href} className="font-medium text-primary hover:underline">
            {display}
          </a>
        ) : (
          <span className="text-foreground">{display}</span>
        )}
      </dd>
    </div>
  );
}

export function EmailRow({ label, value }: DetailRowProps) {
  const trimmed = value?.trim();
  return (
    <div className="border-b border-border/50 py-3 last:border-b-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 break-all text-[0.9375rem]">
        {trimmed ? (
          <a href={`mailto:${trimmed}`} className="font-medium text-primary hover:underline">
            {trimmed}
          </a>
        ) : (
          <span className="text-foreground">—</span>
        )}
      </dd>
    </div>
  );
}

export function DateRow({ label, iso }: { label: string; iso: string }) {
  return <DetailRow label={label} value={formatDate(iso)} />;
}
