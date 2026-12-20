import { useState } from "react";
import MovieCard from "../components/MovieCard";

const movies = [
  {
    id: 1,
    title: "Interstellar",
    year: 2014,
    rating: 8.7,
    genre: "Sci-Fi",
    match: 98,
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    reason: "Matches your interest in space, science and emotional storytelling."
  },
  {
    id: 2,
    title: "Inception",
    year: 2010,
    rating: 8.8,
    genre: "Sci-Fi",
    match: 96,
    poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    reason: "Recommended because you enjoy mind-bending stories."
  },
  {
    id: 3,
    title: "The Dark Knight",
    year: 2008,
    rating: 9.0,
    genre: "Action",
    match: 94,
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    reason: "Strong match for action and intense storytelling."
  },
  {
    id: 4,
    title: "The Martian",
    year: 2015,
    rating: 8.0,
    genre: "Sci-Fi",
    match: 92,
    poster: "https://image.tmdb.org/t/p/w500/3ndAx3weG1v5kN8V7N1rT6J4hQ.jpg",
    reason: "A science-driven survival adventure."
  },
  {
    id: 5,
    title: "Fight Club",
    year: 1999,
    rating: 8.8,
    genre: "Drama",
    match: 90,
    poster: "https://image.tmdb.org/t/p/w500/bptfVGEQuv6vDTIMVCHjJ9Dz8PX.jpg",
    reason: "A psychological drama with a unique narrative."
  },
  {
    id: 6,
    title: "Arrival",
    year: 2016,
    rating: 7.9,
    genre: "Sci-Fi",
    match: 89,
    poster: "https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
    reason: "Thought-provoking science fiction and mystery."
  },
  {
    id: 7,
    title: "The Matrix",
    year: 1999,
    rating: 8.7,
    genre: "Action",
    match: 87,
    poster: "https://image.tmdb.org/t/p/w500/p96dm7sCMn4VYAStA6siNz30G1r.jpg",
    reason: "A futuristic action film with philosophical themes."
  },
  {
    id: 8,
    title: "Dune",
    year: 2021,
    rating: 8.0,
    genre: "Sci-Fi",
    match: 85,
    poster: "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
    reason: "Epic world-building and immersive science fiction."
  }
];

const genres = [
  "All Genres",
  "Action",
  "Sci-Fi",
  "Drama",
  "Thriller",
  "Comedy",
  "Romance"
];

const moods = [
  "Mind-Bending",
  "Feel Good",
  "Dark & Intense",
  "Adventure",
  "Emotional",
  "Relaxing"
];

export default function Recommendation() {
  const [genre, setGenre] = useState("All Genres");
  const [mood, setMood] = useState("Mind-Bending");
  const [minRating, setMinRating] = useState("7");
  const [year, setYear] = useState("Any Year");
  const [favorites, setFavorites] = useState([]);
  const [generated, setGenerated] = useState(false);

  const filteredMovies = movies.filter((movie) => {
    const genreMatch =
      genre === "All Genres" || movie.genre === genre;

    const ratingMatch =
      movie.rating >= Number(minRating);

    const yearMatch =
      year === "Any Year" ||
      (year === "Before 2000" && movie.year < 2000) ||
      (year === "2000 - 2015" &&
        movie.year >= 2000 && movie.year <= 2015) ||
      (year === "After 2015" && movie.year > 2015);

    return genreMatch && ratingMatch && yearMatch;
  });

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  return (
    <>

      <main className="container-fluid px-lg-5 px-3 recommend-page">

        {/* Hero */}
        <section className="recommend-hero">
          <div>
            <span className="recommend-tag"> YOUR PERSONAL MOVIE DISCOVERY ENGINE</span>

            <h1>Movies picked <br /><span>just for you.</span></h1>

            <p>Tell us what you love. CineVerse finds movies that match your taste, mood, and preferences.</p>
          </div>

          <div className="recommend-hero-icon">
            <span>✦</span>
            <small>AI MOVIE DISCOVERY</small>
          </div>
        </section>

        {/* Preference Panel */}
        <section className="preference-panel">

          <div className="preference-heading">
            <div>
              <span className="recommend-tag">PERSONALIZE YOUR EXPERIENCE</span>
              <h3>What are you looking for?</h3>
              <p>Choose your preferences to discover your next favorite movie.</p>
            </div>

            <span className="preference-icon">✦</span>
          </div>

          <div className="row g-4 mt-2">

            {/* Genre */}
            <div className="col-lg-6">
              <label className="preference-label">Preferred Genre</label>

              <div className="genre-options">
                {genres.map((item) => (
                  <button
                    key={item}
                    className={`genre-option ${
                      genre === item ? "active" : ""
                    }`}
                    onClick={() => setGenre(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Mood */}
            <div className="col-lg-6">
              <label className="preference-label">Your Current Mood</label>

              <div className="genre-options">
                {moods.map((item) => (
                  <button
                    key={item}
                    className={`genre-option ${
                      mood === item ? "active" : ""
                    }`}
                    onClick={() => setMood(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div className="col-md-6">
              <label className="preference-label">
                Minimum IMDb Rating
              </label>

              <select
                className="cine-select"
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
              >
                <option value="0">Any Rating</option>
                <option value="6">6.0+</option>
                <option value="7">7.0+</option>
                <option value="8">8.0+</option>
                <option value="9">9.0+</option>
              </select>
            </div>

            {/* Release year */}
            <div className="col-md-6">
              <label className="preference-label">Release Period</label>

              <select
                className="cine-select"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                <option>Any Year</option>
                <option>Before 2000</option>
                <option>2000 - 2015</option>
                <option>After 2015</option>
              </select>
            </div>

            {/* Favorite Movies */}
            <div className="col-12">
              <label className="preference-label">
                Select Movies You Already Love
              </label>

              <div className="favorite-picks">
                {movies.slice(0, 5).map((movie) => (
                  <button
                    key={movie.id}
                    className={`favorite-pick ${
                      favorites.includes(movie.id) ? "selected" : ""
                    }`}
                    onClick={() => toggleFavorite(movie.id)}
                  >
                    {movie.title}
                    {favorites.includes(movie.id) ? " ✓" : " +"}
                  </button>
                ))}
              </div>
            </div>

          </div>

          <div className="generate-area">
            <button
              className="generate-btn"
              onClick={() => setGenerated(true)}
            >
              ✦ Generate My Recommendations
            </button>

            <span>
              {favorites.length} favorite movies selected
            </span>
          </div>

        </section>

        {/* Results */}
        <section className="recommend-results">

          <div className="results-heading">
            <div>
              <span className="recommend-tag">
                {generated ? "YOUR PERSONALIZED RESULTS" : "DISCOVER SOMETHING NEW"}
              </span>

              <h3>
                {generated
                  ? "Your Recommended Movies"
                  : "Popular Recommendations"}
              </h3>
            </div>

            <span className="results-count">
              {filteredMovies.length} Movies
            </span>
          </div>

          {filteredMovies.length > 0 ? (
            <div className="recommend-movie-grid">
              {filteredMovies.map((movie) => (
                <div key={movie.id} className="recommend-movie-item">

                  <div className="match-badge">
                    ✦ {movie.match}% Match
                  </div>

                  <MovieCard movie={movie} />

                  <div className="recommend-reason">
                    <span>WHY THIS MOVIE?</span>
                    <p>{movie.reason}</p>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <h4>No movies match your filters</h4>
              <p>Try lowering the rating or changing your genre.</p>
            </div>
          )}

        </section>

      </main>
    </>
  );
}
