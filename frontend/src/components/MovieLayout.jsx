import { Outlet, useLocation } from "react-router-dom";
import bootstrap from "bootstrap/dist/css/bootstrap.min.css?inline";
import movieStyles from "../styles/Home.css?inline";
import MovieNav from "./MovieNav";
import { FavoritesProvider } from "./Favorites";

export default function MovieLayout() {
  const { pathname } = useLocation();
  return (
    <FavoritesProvider>
      <div className="movie-site" onErrorCapture={event => {
        if (event.target.tagName === "IMG") event.target.dataset.failed = "true";
      }}>
        <style>{bootstrap}</style>
        <style>{movieStyles}</style>
        <MovieNav key={pathname} />
        <Outlet />
      </div>
    </FavoritesProvider>
  );
}

