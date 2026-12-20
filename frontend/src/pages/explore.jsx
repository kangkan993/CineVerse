import { useSearchParams } from "react-router-dom";
import { FavoriteButton } from "../components/Favorites";
import { useState } from "react";
import { Search, SlidersHorizontal, Film } from "lucide-react";

const movies = [
  {
    id: 1,
    title: "Interstellar",
    year: 2014,
    rating: 8.7,
    genre: "Sci-Fi",
    poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    id: 2,
    title: "Inception",
    year: 2010,
    rating: 8.8,
    genre: "Sci-Fi",
    poster: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
  },
  {
    id: 3,
    title: "The Dark Knight",
    year: 2008,
    rating: 9.0,
    genre: "Action",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
  },
  {
    id: 4,
    title: "Avatar",
    year: 2009,
    rating: 7.9,
    genre: "Adventure",
    poster: "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
  },
  {
    id: 5,
    title: "Joker",
    otherGenres: ["Thriller"],
    year: 2019,
    rating: 8.4,
    genre: "Drama",
    poster: "https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg",
  },
  {
    id: 6,
    title: "Avengers: Endgame",
    year: 2019,
    rating: 8.4,
    genre: "Action",
    poster: "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
  },
  {
    id: 7,
    title: "The Matrix",
    year: 1999,
    rating: 8.7,
    genre: "Sci-Fi",
    poster: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
  },
  {
    id: 8,
    title: "Titanic",
    year: 1997,
    rating: 7.9,
    genre: "Romance",
    poster: "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
  },
  {
    id: 9,
    title: "John Wick",
    year: 2014,
    rating: 7.4,
    genre: "Action",
    poster: "https://image.tmdb.org/t/p/w500/fZPSd91yGE9fCcCe6OoQr6E3Bev.jpg",
  },
  {
    id: 10,
    title: "The Conjuring",
    year: 2013,
    rating: 7.5,
    genre: "Horror",
    poster: "https://image.tmdb.org/t/p/w500/wVYREutTvI2tmxr6ujrY7Pw0T0h.jpg",
  },
  {
    id: 11,
    title: "Forrest Gump",
    otherGenres: ["Comedy"],
    year: 1994,
    rating: 8.8,
    genre: "Drama",
    poster: "https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
  },
  {
    id: 12,
    title: "Dune: Part Two",
    year: 2024,
    rating: 8.5,
    genre: "Adventure",
    poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
  },
  {
    id: 13,
    title: "The Shawshank Redemption",
    year: 1994,
    rating: 9.3,
    genre: "Drama",
    poster: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
  },
  {
    id: 14,
    title: "Spider-Man: No Way Home",
    year: 2021,
    rating: 8.2,
    genre: "Action",
    poster: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
  },
  {
    id: 15,
    title: "The Lion King",
    year: 1994,
    rating: 8.5,
    genre: "Adventure",
    poster: "https://image.tmdb.org/t/p/w500/sKCr78MXSLixwmZ8DyJLrpMsd15.jpg",
  },
  {
    id: 16,
    title: "La La Land",
    year: 2016,
    rating: 8.0,
    genre: "Romance",
    poster: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
  },
];

function Explore() {
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const genre = params.get("genre") || "All Genres";
  const [sortBy, setSortBy] = useState("popular");

  const filteredMovies = movies
    .filter((movie) => movie.title.toLowerCase().includes(search.toLowerCase()))
    .filter((movie) => genre === "All Genres" ? true : movie.genre === genre || movie.otherGenres?.includes(genre))
    .sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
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
          <div className="explore-search">
            <Search size={19} />
            <input type="text" placeholder="Search movies..." value={search} onChange={(e) => setSearch(e.target.value)}/>
          </div>

          <div className="explore-filter">
            <SlidersHorizontal size={18} />
            <select value={genre} onChange={(e) => setParams({ genre: e.target.value })}>
              <option>All Genres</option>
              <option>Action</option>
              <option>Sci-Fi</option>
              <option>Drama</option>
              <option>Adventure</option>
              <option>Romance</option>
              <option>Horror</option>
              <option>Comedy</option>
              <option>Thriller</option>
            </select>
          </div>

          <div className="explore-sort">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="popular">Default Order</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">A - Z</option>
            </select>
          </div>
        </div>

        <div className="explore-results-heading">
          <h2>Discover Movies</h2>
          <span>{filteredMovies.length} results found</span>
        </div>

        {filteredMovies.length > 0 ? (
          <div className="explore-movie-grid">
            {filteredMovies.map((movie) => (
              <div className="explore-movie-card" key={movie.id}>
                <div className="explore-poster">
                  <FavoriteButton movie={movie} />
                  <img src={movie.poster} alt={movie.title} />

                  <div className="explore-poster-rating">
                    ★ {movie.rating}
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
            <h3>No movies found</h3>
            <p>Try another title or choose a different genre.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Explore;
