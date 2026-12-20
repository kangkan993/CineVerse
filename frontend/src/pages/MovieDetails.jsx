import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Star,
  Clock3,
  CalendarDays,
  Globe,
  Heart,
  Bookmark,
  ArrowLeft,
  Check,
  Film,
} from "lucide-react";
import { useLocalValue } from "../context/useLocalValue";
import { useFavorites } from "../context/useFavorites";
import Loading from "../components/Loading";
import { toMovieCard } from "../api/movieSearch";
import API from "../api/axios";
import { posterFor } from "../data/posterFor";
import { findMovie, movieKey } from "../data/movies";

const languages = new Intl.DisplayNames(["en"], { type: "language" });
const releaseFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long", timeZone: "UTC",
});

function mergeDetails(card, details) {
  if (!details?.description) return card;
  card = { ...card, ...toMovieCard(details) };
  const minutes = details.runtime;
  return {
    ...card,
    description: details.description,
    overview: details.overview || card.overview,
    cast: details.cast?.length ? details.cast : card.cast,
    director: details.director || card.director,
    runtime: minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : card.runtime,
    releaseDate: details.releaseDate ? releaseFormatter.format(new Date(details.releaseDate)) : card.releaseDate,
    language: details.language ? languages.of(details.language) : card.language,
    status: card.status || (details.releaseDate && Date.parse(details.releaseDate) <= Date.now() ? "Released" : ""),
  };
}

function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const card = findMovie(id);
  const movieId = card?.movieId || (/^cv\d+$/.test(id) ? id : null);
  const [details, setDetails] = useState(null);
  // React can reuse this page when the URL changes. Ignore details belonging to the previous movie.
  const current = movieId && details?.movieId === movieId ? details : null;
  const movie = mergeDetails(card, current);

  useEffect(() => {
    if (!movieId) return;
    const controller = new AbortController();
    API.get("/movies/" + encodeURIComponent(movieId), {
      signal: controller.signal,
      timeout: 10000,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (data.movie?.movieId !== movieId || !data.movie.description?.trim()) {
        throw new Error("Missing movie description");
      }
      setDetails(data.movie);
    }).catch(() => {
      if (!controller.signal.aborted) setDetails({ movieId, failed: true });
    });
    return () => controller.abort();
  }, [movieId]);

  const { favourites, toggle } = useFavorites();
  const [watchlist, saveWatchlist] = useLocalValue("watchlist", []);
  const key = movie && movieKey(movie);
  const isFavourite = favourites.some(item => item.id === key);
  const inWatchlist = watchlist.includes(key);
  const toggleFavourite = () => toggle(movie);
  const toggleWatchlist = () => saveWatchlist(inWatchlist
    ? watchlist.filter(item => item !== key)
    : [...watchlist, key]);

  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  if (!movie && movieId && !current) return <Loading />;
  if (!movie) {
    return (
      <div className="movie-details-page">
        <div className="movie-not-found">
          <Film size={50} />
          <h2>Movie Not Found</h2>
          <p>This movie is not available in the current database.</p>

          <button onClick={() => navigate("/explore")}>
            Explore Movies
          </button>
        </div>
      </div>
    );
  }
  // Resolve artwork after merging API data so a remote URL cannot override a bundled poster.
  const poster = posterFor(movie);
  return (
    <div className="movie-details-page">
      <section
        className="movie-details-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, #080808 5%, rgba(8,8,8,.92) 35%, rgba(8,8,8,.55) 75%, #080808 100%), linear-gradient(0deg, #080808 0%, transparent 40%), url(${movie.backdrop || poster})`,
        }}
      >
        <div className="movie-details-content">
          <button
            className="movie-back-btn"
            onClick={() => window.history.state?.idx ? navigate(-1) : navigate("/explore")}
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="movie-details-main">
            <div className="movie-details-poster">
              <img key={poster} src={poster} alt={movie.title} />
            </div>

            <div className="movie-details-info">
              <span className="movie-details-eyebrow">
                CINEVERSE MOVIE COLLECTION
              </span>

              <h1>{movie.title}</h1>

              {(movie.description || movieId) && (
                <p className="movie-details-tagline" aria-live="polite">
                  {movie.description || (current?.failed
                    ? "Description unavailable. Please try again later."
                    : "Loading description…")}
                </p>
              )}

              <div className="movie-details-meta">
                <span>{movie.year}</span>
                {movie.runtime && <>
                <span className="movie-meta-divider" />

                <span>
                  <Clock3 size={15} />
                  {movie.runtime}
                </span>

                <span className="movie-meta-divider" />

                <span>{movie.status}</span>
                </>}
              </div>

              <div className="movie-details-rating">
                <Star size={22} fill="#e6b91e" color="#e6b91e" />

                <strong>{movie.rating ?? "—"}</strong>
                <span>/ 10</span>

                <div className="rating-label">
                  {movie.ratingSource || (movie.rating ? "CineVerse Rating" : "Not rated")}
                </div>
              </div>

              <div className="movie-details-genres">
                {[movie.genre, movie.otherGenres].flat().filter(Boolean).map((genre) => (
                  <span key={genre}>{genre}</span>
                ))}
              </div>

              <div className="movie-details-actions">
                <button
                  className={`movie-action-btn ${
                    isFavourite ? "active" : ""
                  }`}
                  onClick={toggleFavourite}
                >
                  {isFavourite ? (
                    <Check size={18} />
                  ) : (
                    <Heart size={18} />
                  )}

                  {isFavourite
                    ? "Added to Favourites"
                    : "Add to Favourites"}
                </button>

                <button
                  className={`movie-action-btn watchlist-btn ${
                    inWatchlist ? "active" : ""
                  }`}
                  onClick={toggleWatchlist}
                >
                  {inWatchlist ? (
                    <Check size={18} />
                  ) : (
                    <Bookmark size={18} />
                  )}

                  {inWatchlist
                    ? "In Watchlist"
                    : "Add to Watchlist"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="movie-details-body">
        {movie.overview && <section className="movie-overview-section">
          <h2>Overview</h2>
          <p>{movie.overview}</p>
          {movie.sourceUrl && (
            <small>Plot adapted from <a href={movie.sourceUrl} target="_blank" rel="noreferrer">Wikipedia contributors</a>
              {" · "}<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>
            </small>
          )}
        </section>}

        {movie.cast && <div className="movie-details-lower">
          <section className="movie-info-panel">
            <h3>Movie Information</h3>

            <div className="movie-info-row">
              <span>Original Title</span>
              <strong>{movie.title}</strong>
            </div>

            <div className="movie-info-row">
              <span>Release Date</span>
              <strong>
                <CalendarDays size={15} />
                {movie.releaseDate}
              </strong>
            </div>

            <div className="movie-info-row">
              <span>Language</span>
              <strong>
                <Globe size={15} />
                {movie.language}
              </strong>
            </div>

            <div className="movie-info-row">
              <span>Runtime</span>
              <strong>{movie.runtime}</strong>
            </div>

            <div className="movie-info-row">
              <span>Director</span>
              <strong>{movie.director}</strong>
            </div>
          </section>

          <section className="movie-cast-panel">
            <h3>Top Cast</h3>

            <div className="movie-cast-list">
              {movie.cast.map((actor, index) => (
                <div className="movie-cast-item" key={actor}>
                  <div className="movie-cast-avatar">
                    {actor.charAt(0)}
                  </div>

                  <div>
                    <strong>{actor}</strong>
                    <span>Cast Member {index + 1}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>}
      </main>
    </div>
  );
}

export default MovieDetails;
