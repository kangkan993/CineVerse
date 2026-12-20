import MovieLink from "../components/MovieLink";
import { Link } from "react-router-dom";
import { Heart, Trash2, Film } from "lucide-react";
import { useFavorites } from "../context/useFavorites";

function Favourites() {
  const { favourites, toggle } = useFavorites();

  return (
    <div className="favourites-page">

      <div className="favourites-container">
        <div className="favourites-header">
          <div>
            <span className="favourites-label">YOUR COLLECTION</span>

            <h1>My <span>Favourites</span> </h1>

            <p>Your personal collection of movies worth remembering.</p>
          </div>

          <div className="favourites-count">
            <Heart size={20} />
            <span>{favourites.length} Movies</span>
          </div>
        </div>

        {favourites.length > 0 ? (
          <div className="favourites-grid">
            {favourites.map((movie) => (
              <div className="favourite-card" key={movie.id}>
                <MovieLink movie={movie} />
                <div className="favourite-poster">
                  <img src={movie.poster} alt={movie.title}/>

                  <button className="remove-favourite" onClick={() => toggle(movie)} title="Remove from favourites">
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="favourite-info">
                  <h5>{movie.title}</h5>

                  <div className="favourite-meta">
                    <span>{movie.year}</span>
                    <span className="favourite-rating">★ {movie.rating ?? "—"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-favourites">
            <div className="empty-icon">
              <Film size={42} />
            </div>

            <h2>Your collection is empty</h2>

            <p>
              You haven't saved any movies yet.
              Explore movies and add your favourites here.
            </p>

            <Link to="/explore" className="explore-favourites-btn">
              Explore Movies
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Favourites;
