export function buildGoogleMapsDirectionsUrl(
  lat: number | null | undefined,
  lng: number | null | undefined
): string | null {
  if (!isValidCoordinate(lat) || !isValidCoordinate(lng)) {
    return null;
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

function isValidCoordinate(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
