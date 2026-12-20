// Resolve bundled artwork by catalog ID, even after sorting or semantic search.
const posters = import.meta.glob("../assets/posters/*.{jpg,png}", {
  eager: true,
  import: "default",
});

export function posterFor(movie) {
  const path = `../assets/posters/${movie.movieId}`;
  return posters[`${path}.jpg`] ?? posters[`${path}.png`] ?? movie.poster;
}
