import { Link } from 'react-router-dom';
import MovieCard from './MovieCard';

export default function MovieSection({ title, movies }) {
  return (
    <section className="movie-section">
      <div className="section-heading d-flex justify-content-between align-items-center">
        <h4>{title}</h4>
        <Link className="view-all" to="/explore">View All →</Link>
      </div>

      <div className="movie-grid">
        {movies.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
