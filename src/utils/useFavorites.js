import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'localfont:favorites'

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(() => readStorage())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites))
    } catch {
      // ignore quota errors
    }
  }, [favorites])

  // Sync across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setFavorites(readStorage())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const isFavorite = useCallback(
    (family) => favorites.includes(family),
    [favorites]
  )

  const toggleFavorite = useCallback((family) => {
    setFavorites((prev) =>
      prev.includes(family) ? prev.filter((f) => f !== family) : [...prev, family]
    )
  }, [])

  const clearFavorites = useCallback(() => setFavorites([]), [])

  return { favorites, isFavorite, toggleFavorite, clearFavorites }
}
