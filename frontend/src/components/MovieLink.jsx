import { Link } from "react-router-dom";
import { movieKey } from "../data/movies";

export default function MovieLink({ movie }) {
  return <Link className="movie-detail-link" aria-label={`View details for ${movie.title}`}
    to={`/movie/${encodeURIComponent(movie.movieId || movieKey(movie))}`} />;
}
