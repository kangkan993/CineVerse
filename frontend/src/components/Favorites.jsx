import { useState } from "react";
import { Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { FavoritesContext, useFavorites } from "../context/useFavorites";

function loadFavorites(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const key = "cineverse-favourites:" + user.emailId;
  const [favourites, setFavourites] = useState(() => loadFavorites(key));

  // The supplied lists use different numeric IDs for the same movie.
  function toggle(movie) {
    const id = movie.title + ":" + movie.year;
    const updated = favourites.some(item => item.id === id)
      ? favourites.filter(item => item.id !== id)
      : [...favourites, { ...movie, id }];
    setFavourites(updated);
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      // Keep favorites available in memory when storage is disabled.
    }
  }

  return (
    <FavoritesContext.Provider value={{ favourites, toggle }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function FavoriteButton({ movie }) {
  const { favourites, toggle } = useFavorites();
  const saved = favourites.some(item => item.title === movie.title && item.year === movie.year);
  return (
    <button type="button" className="favorite-toggle" aria-label={`Favorite ${movie.title}`}
      aria-pressed={saved} onClick={() => toggle(movie)}>
      <Heart size={17} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
