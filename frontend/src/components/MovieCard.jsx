import MovieLink from "./MovieLink";
import { FavoriteButton } from './Favorites';

export default function MovieCard({ movie }) {
  return (
    <article className="movie-card text-decoration-none" >
      <MovieLink movie={movie} />
      <div className="poster-wrapper">
        <FavoriteButton movie={movie} />
        <img src={movie.poster} alt={movie.title} />

        <div className="poster-overlay">
          <span className="movie-rating">★ {movie.rating}</span>
          <h6>{movie.title}</h6>
          <span className="movie-year">{movie.year}</span>
        </div>
      </div>
    </article>
  );
}
