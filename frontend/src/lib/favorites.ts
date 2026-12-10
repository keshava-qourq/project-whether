// Favorite cities: browser-local persistence only (NFR-003). No accounts, no
// server-side storage; favorites never sync across devices or browsers.

export type FavoriteCity = {
  city: string;
  region?: string | null;
  country: string;
  lat: number;
  lon: number;
};

const STORAGE_KEY = "weather-app:favorites";

function favoriteKey(location: FavoriteCity): string {
  return [location.city, location.region ?? "", location.country, location.lat, location.lon].join(
    "|",
  );
}

export function loadFavorites(): FavoriteCity[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(favorites: FavoriteCity[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // Storage unavailable (private mode, quota): the favorite just won't persist.
  }
}

// AC-017: is the given city already a favorite?
export function isFavorite(location: FavoriteCity): boolean {
  const key = favoriteKey(location);
  return loadFavorites().some((favorite) => favoriteKey(favorite) === key);
}

// AC-017: add a city to the favorites list, stored in browser-local storage.
// AC-018: saving the same city again does not create a duplicate entry.
export function addFavorite(location: FavoriteCity): FavoriteCity[] {
  const favorites = loadFavorites();
  const key = favoriteKey(location);
  if (favorites.some((favorite) => favoriteKey(favorite) === key)) {
    return favorites;
  }
  const next = [...favorites, location];
  saveFavorites(next);
  return next;
}

// AC-020: remove a city from the favorites list and from browser-local storage.
export function removeFavorite(location: FavoriteCity): FavoriteCity[] {
  const favorites = loadFavorites();
  const key = favoriteKey(location);
  const next = favorites.filter((favorite) => favoriteKey(favorite) !== key);
  saveFavorites(next);
  return next;
}
