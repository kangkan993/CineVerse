import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import bootstrap from "bootstrap/dist/css/bootstrap.min.css?inline";
import movieStyles from "../styles/Home.css?inline";
import Navbar from "./Navbar";
import profileStyles from "../styles/Profile.css?inline";
import detailsStyles from "../styles/MovieDetails.css?inline";
import { FavoritesProvider } from "./Favorites";

export default function MovieLayout() {
  // Keep Explore snapshots only while this authenticated layout is mounted.
  const [exploreHistory] = useState(() => new Map());
  const { pathname } = useLocation();
  return (
    <FavoritesProvider>
      <div className="movie-site" onErrorCapture={event => {
        if (event.target.tagName === "IMG") event.target.dataset.failed = "true";
      }}>
        <style>{bootstrap}</style>
        <style>{movieStyles}</style>
        <style>{profileStyles}</style>
        <style>{detailsStyles}</style>
        <Navbar key={pathname} />
        <Outlet context={exploreHistory} />
      </div>
    </FavoritesProvider>
  );
}

