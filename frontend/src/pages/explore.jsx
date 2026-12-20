import MovieLink from "../components/MovieLink";
import { useLocation, useOutletContext, useSearchParams } from "react-router-dom";
import { FavoriteButton } from "../components/Favorites";
import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, Film } from "lucide-react";

import API from "../api/axios";
import { searchMovies, searchError, toMovieCard } from "../api/movieSearch";
import { exploreMovies } from "../data/movies";
import { posterFor } from "../data/posterFor";

function Explore() {
  const history = useOutletContext();
  const { key } = useLocation();
  const saved = history.get(key);
  const [search, setSearch] = useState(saved?.search ?? "");
  const [params, setParams] = useSearchParams();
  const genre = params.get("genre") || "All Genres";
  const [sortBy, setSortBy] = useState(saved?.sortBy ?? "popular");

  const [result, setResult] = useState(saved?.result ?? null);
  const activeRequest = useRef(null);
  const [movies, setMovies] = useState(exploreMovies);

  useEffect(() => {
    const controller = new AbortController();
    API.get("/movies", { signal: controller.signal, timeout: 12000 })
      .then(({ data }) => {
        if (!controller.signal.aborted && data.movies?.length) setMovies(data.movies.map(toMovieCard));
      })
      .catch(() => {
        // The original local Explore cards remain available during an outage.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => () => activeRequest.current?.abort(), []);

  useEffect(() => {
    // Restore the exact ranked cards on Back without another embedding request.
    history.set(key, { search, sortBy, result: result?.matches ? result : null });
    if (history.size > 20) history.delete(history.keys().next().value);
  }, [history, key, search, sortBy, result]);

  // Cancel the old request when the text changes so a late response cannot replace newer results.
  function editSearch(value) {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setSearch(value);
    setResult(null);
  }

  async function submitSearch(selectedGenre) {
    const query = search.trim();
    if (!query) return;
    activeRequest.current?.abort();
    if (!/[\p{L}\p{N}]/u.test(query)) {
      setResult({ genre: selectedGenre, error: "Enter a title or describe a movie." });
      return;
    }
    const controller = new AbortController();
    activeRequest.current = controller;
    setResult({ genre: selectedGenre, loading: true });
    try {
      const matches = await searchMovies(API, query, selectedGenre, controller.signal);
      if (!controller.signal.aborted) setResult({ genre: selectedGenre, matches });
    } catch (error) {
      if (!controller.signal.aborted) setResult({ genre: selectedGenre, error: searchError(error) });
    }
  }

  const current = result?.genre === genre ? result : null;
  // Typing filters titles locally. Submitting uses semantic matches, even without a title match.
  // Copy the matches before sorting because sort() mutates the array saved for Back navigation.
  const filteredMovies = (current ? [...(current.matches ?? [])] : movies
    .filter(movie => movie.title.toLowerCase().includes(search.trim().toLowerCase()))
    .filter(movie => genre === "All Genres" || movie.genre === genre || movie.otherGenres?.includes(genre)))
    .sort((a, b) => {
      if (sortBy === "rating") return (b.rating ?? -1) - (a.rating ?? -1);
      if (sortBy === "newest") return b.year - a.year;
      if (sortBy === "oldest") return a.year - b.year;
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

  return (
    <div className="explore-page">

      <main className="explore-container">
        <div className="explore-heading">
          <div>
            <span className="explore-eyebrow">DISCOVER YOUR NEXT FAVORITE</span>
            <h1>Explore <span>Movies</span></h1>
            <p>Search, discover, and find something worth watching.</p>
          </div>

          <div className="explore-total">
            <Film size={20} />
            <span>{filteredMovies.length} Movies</span>
          </div>
        </div>

        <div className="explore-toolbar">
          <form className="explore-search" role="search" onSubmit={event => {
            event.preventDefault();
            if (!current?.loading) submitSearch(genre);
          }}>
            <button className="btn p-0 border-0 d-flex" style={{ color: "inherit" }}
              type="submit" aria-label="Search movies" disabled={!search.trim() || current?.loading}>
              <Search size={19} />
            </button>
            <input type="text" aria-label="Search by title or description" maxLength={500}
              placeholder="Describe a movie and press Enter..." value={search}
              onChange={event => editSearch(event.target.value)} />
          </form>

          <div className="explore-filter">
            <SlidersHorizontal size={18} />
            <select value={genre} aria-label="Genre" onChange={event => {
              const next = event.target.value;
              setParams({ genre: next });
              if (search.trim()) submitSearch(next);
            }}>
              <option>All Genres</option>
              {Array.from(new Set(movies.flatMap(movie =>
                [movie.genre, ...(movie.otherGenres ?? [])]).filter(Boolean))).sort().map(item =>
                <option key={item}>{item}</option>
              )}
            </select>
          </div>

          <div className="explore-sort">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="popular">{current ? "Best Match" : "Default Order"}</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">A - Z</option>
            </select>
          </div>
        </div>

        <div className="explore-results-heading">
          <h2>{current ? "Search Results" : "Discover Movies"}</h2>
          <span role="status">{current?.loading ? "Searching…" : current?.error ? "Search unavailable" :
            filteredMovies.length + " results found"}</span>
        </div>

        {filteredMovies.length > 0 ? (
          <div className="explore-movie-grid">
            {filteredMovies.map((movie) => (
              <div className="explore-movie-card" key={movie.id}>
                <MovieLink movie={movie} />
                <div className="explore-poster">
                  <FavoriteButton movie={movie} />
                  <img loading="lazy" src={posterFor(movie)} alt={movie.title} />

                  <div className="explore-poster-rating">
                    ★ {movie.rating ?? "—"}
                  </div>
                </div>

                <div className="explore-movie-info">
                  <h5>{movie.title}</h5>

                  <div className="explore-movie-meta">
                    <span>{movie.year}</span>
                    <span>{movie.genre}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="explore-empty">
            <Search size={40} />
            <h3>{current?.loading ? "Finding matching movies…" : current?.error ? "Search unavailable" :
              !current && search.trim() ? "Search by description" : "No movies found"}</h3>
            {!current?.loading && <p role={current?.error ? "alert" : undefined}>
              {current?.error || (!current && search.trim() ? "Press Enter or click the search icon to find matches." :
                "Try another description or choose a different genre.")}
            </p>}
          </div>
        )}
      </main>
    </div>
  );
}

export default Explore;
