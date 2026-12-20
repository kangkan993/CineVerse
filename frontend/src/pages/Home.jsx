import Hero from '../components/Hero';
import GenreFilter from '../components/GenreFilter';
import MovieSection from '../components/MovieSection';

const recommendedMovies = [
  {
    id: 1,
    title: 'Inception',
    year: 2010,
    rating: 8.8,
    poster: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg'
  },
  {
    id: 2,
    title: 'Interstellar',
    year: 2014,
    rating: 8.7,
    poster: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'
  },
  {
    id: 3,
    title: 'The Dark Knight',
    year: 2008,
    rating: 9.0,
    poster: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg'
  },
  {
    id: 4,
    title: 'Fight Club',
    year: 1999,
    rating: 8.8,
    poster: 'https://image.tmdb.org/t/p/w500/bptfVGEQuv6vDTIMVCHjJ9Dz8PX.jpg'
  },
  {
    id: 5,
    title: 'The Matrix',
    year: 1999,
    rating: 8.7,
    poster: 'https://image.tmdb.org/t/p/w500/p96dm7sCMn4VYAStA6siNz30G1r.jpg'
  },
  {
    id: 6,
    title: 'Dune',
    year: 2021,
    rating: 8.0,
    poster: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg'
  }
];

const sciFiMovies = [
  {
    id: 7,
    title: 'Arrival',
    year: 2016,
    rating: 7.9,
    poster: 'https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg'
  },
  {
    id: 8,
    title: 'The Martian',
    year: 2015,
    rating: 8.0,
    poster: 'https://image.tmdb.org/t/p/w500/3ndAx3weG1v5kN8V7N1rT6J4hQ.jpg'
  },
  {
    id: 9,
    title: 'Gravity',
    year: 2013,
    rating: 7.7,
    poster: 'https://image.tmdb.org/t/p/w500/kZ2nZw8D681aphje8NJi8E1tM6J.jpg'
  },
  {
    id: 10,
    title: 'Ready Player One',
    year: 2018,
    rating: 7.6,
    poster: 'https://image.tmdb.org/t/p/w500/pU1ULUq8D3iRxl1fdX2lZIzdHuI.jpg'
  },
  {
    id: 11,
    title: 'Tenet',
    year: 2020,
    rating: 7.4,
    poster: 'https://image.tmdb.org/t/p/w500/k68nPLbIST6NP96JmTxmZijEvCA.jpg'
  }
];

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
