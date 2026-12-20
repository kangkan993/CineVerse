import { findMovie, movieKey } from "../data/movies.js";

export async function searchMovies(api, query, genre, signal) {
  const filters = genre === "All Genres" ? {} : { genres: genre };
  const { data } = await api.post("/movies/search", { query: query.trim(), filters }, {
    signal,
    timeout: 30000,
  });
  if (!Array.isArray(data?.movies)) throw new Error("Invalid search response");

  // Preserve Atlas order. IDs in the original frontend lists differ by page.
  return data.movies.slice(0, 6).map(toMovieCard);
}

export function toMovieCard(movie) {
  const card = findMovie(movieKey(movie));
  return {
    ...movie,
    id: movie.movieId,
    poster: movie.poster ?? card?.poster,
    rating: movie.rating ?? card?.rating,
    genre: movie.genres?.[0] ?? card?.genre,
    otherGenres: movie.genres?.slice(1) ?? card?.otherGenres,
  };
}

export function searchError(error) {
  switch (error.response?.status) {
    case 400: return "Check your search and try again.";
    case 401: return "Your session expired. Please sign in again.";
    case 429: return "Search limit reached. Please try again in a minute.";
    default: return "Movie search is unavailable. Press Enter to try again.";
  }
}
