"use client";

import { useState } from "react";
import { LocateFixed, MapPin, Navigation } from "lucide-react";

import { FormField } from "@/components/common/form-field";
import { getCurrentPosition } from "@/lib/geolocation";
import {
  formatCoordinates,
  getMapsDirectionsUrl,
  getMapsUrl,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LocationInputProps = {
  lat: string;
  lng: string;
  onLatChange: (value: string) => void;
  onLngChange: (value: string) => void;
  /** Set both at once — avoids stale state when using GPS (two separate updates would drop one). */
  onCoordsChange?: (lat: string, lng: string) => void;
};

function formatCoord(value: number): string {
  return String(Number(value.toFixed(6)));
}

function parseCoord(value: string): number | null {
  const n = parseFloat(value.trim());
  return Number.isFinite(n) ? n : null;
}

export function LocationInput({
  lat,
  lng,
  onLatChange,
  onLngChange,
  onCoordsChange,
}: LocationInputProps) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const latNum = parseCoord(lat);
  const lngNum = parseCoord(lng);
  const hasCoords = latNum != null && lngNum != null;
  const mapsPinUrl = hasCoords ? getMapsUrl(latNum, lngNum) : null;
  const mapsNavUrl = hasCoords ? getMapsDirectionsUrl(latNum, lngNum) : null;

  async function handleUseMyLocation() {
    setGeoError(null);
    setLocating(true);
    const result = await getCurrentPosition();
    setLocating(false);

    if (!result.ok) {
      setGeoError(result.error);
      return;
    }

    const latStr = formatCoord(result.lat);
    const lngStr = formatCoord(result.lng);
    if (onCoordsChange) {
      onCoordsChange(latStr, lngStr);
    } else {
      onLatChange(latStr);
      onLngChange(lngStr);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.8125rem] font-semibold text-foreground/90">Location</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={locating}
          onClick={handleUseMyLocation}
          className="min-h-11 gap-2"
        >
          <LocateFixed
            className={cn("size-4", locating && "animate-pulse")}
            aria-hidden
          />
          {locating ? "Getting location…" : "Use my location"}
        </Button>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Use GPS, type coordinates manually, or both — whatever you have from the visit.
      </p>

      {geoError && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {geoError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormField
          id="lat"
          label="Latitude"
          inputProps={{
            type: "number",
            step: "any",
            value: lat,
            onChange: (e) => {
              setGeoError(null);
              onLatChange(e.target.value);
            },
            placeholder: "31.5204",
          }}
        />
        <FormField
          id="lng"
          label="Longitude"
          inputProps={{
            type: "number",
            step: "any",
            value: lng,
            onChange: (e) => {
              setGeoError(null);
              onLngChange(e.target.value);
            },
            placeholder: "74.3587",
          }}
        />
      </div>

      {hasCoords && mapsPinUrl && mapsNavUrl && (
        <div className="space-y-3 rounded-xl border border-border/70 bg-muted/25 p-3">
          <p className="text-xs text-muted-foreground">
            Saved as exact coordinates:{" "}
            <span className="font-mono text-foreground">
              {formatCoordinates(latNum, lngNum)}
            </span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <a
              href={mapsNavUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              )}
            >
              <Navigation className="size-4" aria-hidden />
              Navigate to this point
            </a>
            <a
              href={mapsPinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              )}
            >
              <MapPin className="size-4" aria-hidden />
              View on map
            </a>
          </div>
        </div>
      )}

      {!hasCoords && (
        <p className="text-sm text-muted-foreground">
          Add coordinates to open an exact pin in Google Maps (not the shop name).
        </p>
      )}
    </div>
  );
}
