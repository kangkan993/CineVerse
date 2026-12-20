import { Link } from 'react-router-dom';

const genres = [
  'All Movies',
  'Action',
  'Drama',
  'Sci-Fi',
  'Thriller',
  'Comedy',
  'Romance',
  'Horror'
];

export default function GenreFilter() {
  return (
    <section className="genre-section">
      <h5>What are you in the mood for?</h5>

      <div className="d-flex gap-2 flex-wrap mt-3">
        {genres.map((genre, index) => (
          <Link to={index === 0 ? '/explore' : '/explore?genre=' + encodeURIComponent(genre)} key={genre} className={`genre-chip ${index === 0 ? 'selected' : ''}`}>
            {genre}
          </Link>
        ))}
      </div>
    </section>
  );
}
