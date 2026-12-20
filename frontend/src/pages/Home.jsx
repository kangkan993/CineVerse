import Hero from '../components/Hero';
import GenreFilter from '../components/GenreFilter';
import MovieSection from '../components/MovieSection';

import { recommendedMovies, sciFiMovies } from "../data/movies";

export default function Home() {
  return (
    <>

      <main className="container-fluid px-lg-5 px-3">
        <Hero />

        <GenreFilter />

        <MovieSection
          title="Recommended for You"
          movies={recommendedMovies}
        />

        <MovieSection
          title="Because You Like Sci-Fi"
          movies={sciFiMovies}
        />
      </main>
    </>
  );
}
