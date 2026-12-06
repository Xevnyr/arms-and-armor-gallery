// Save and read favorite objects with localStorage.

const FAVORITES_KEY = "arms-armor-favorites";

export function getFavorites() {
  const raw = localStorage.getItem(FAVORITES_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveFavorites(items) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
}

export function isFavorite(id) {
  return getFavorites().some((item) => item.id === id);
}

export function addFavorite(item) {
  const favorites = getFavorites();
  if (favorites.some((fav) => fav.id === item.id)) return;
  favorites.push(item);
  saveFavorites(favorites);
}

export function removeFavorite(id) {
  const favorites = getFavorites().filter((item) => item.id !== id);
  saveFavorites(favorites);
}
