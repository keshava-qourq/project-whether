// Geolocation-based weather on load (AC-023, AC-024, AC-025).
//
// Thin wrapper around the browser Geolocation API: it asks once, for the
// current position, and never throws or rejects. A caller gets either the
// detected coordinates (permission granted) or nothing at all -- permission
// declined, the browser does not support geolocation, or the lookup failed.
// None of those "nothing" cases is treated as an error: the app must stay
// usable via manual city search without any error message appearing.

export type Coordinates = {
  lat: number;
  lon: number;
};

export function requestGeolocation(onGranted: (coords: Coordinates) => void): void {
  const geolocation = typeof navigator !== "undefined" ? navigator.geolocation : undefined;

  // AC-025: no geolocation support -- stay on manual search, no blocking, no error.
  if (!geolocation || typeof geolocation.getCurrentPosition !== "function") {
    return;
  }

  geolocation.getCurrentPosition(
    (position) => {
      onGranted({ lat: position.coords.latitude, lon: position.coords.longitude });
    },
    () => {
      // AC-024/AC-025: permission declined or lookup failed -- fall back silently.
    },
  );
}
