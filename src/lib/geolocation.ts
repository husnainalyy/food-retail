export type GeolocationResult =
  | { ok: true; lat: number; lng: number }
  | { ok: false; error: string };

export function getCurrentPosition(): Promise<GeolocationResult> {
  if (typeof window === "undefined" || !navigator.geolocation) {
    return Promise.resolve({
      ok: false,
      error: "Location is not supported on this device or browser.",
    });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (err) => {
        const messages: Record<number, string> = {
          1: "Location permission denied. Allow location access or enter coordinates manually.",
          2: "Location unavailable. Try again or enter coordinates manually.",
          3: "Location request timed out. Try again or enter coordinates manually.",
        };
        resolve({
          ok: false,
          error: messages[err.code] ?? "Could not get your location.",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15_000,
        maximumAge: 60_000,
      }
    );
  });
}
