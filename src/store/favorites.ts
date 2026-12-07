// Избранное покупателя: как корзина и заказы, живёт в памяти процесса.
const favorites = new Set<string>();

export function isFavorite(id: string): boolean {
  return favorites.has(id);
}

/** Ставит или снимает отметку; без `on` — переключает. Возвращает новое состояние. */
export function setFavorite(id: string, on?: boolean): boolean {
  const next = on ?? !favorites.has(id);
  if (next) favorites.add(id);
  else favorites.delete(id);
  return next;
}

/** Артикулы в избранном, последние добавленные — первыми. */
export function favoriteIds(): string[] {
  return [...favorites].reverse();
}

export function clearFavorites() {
  favorites.clear();
}
