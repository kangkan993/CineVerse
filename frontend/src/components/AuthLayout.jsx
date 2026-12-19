import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Login.css";

const films = [
    {
        title: "Interstellar",
        image: "/interstellar.webp",
        year: 2014,
        genre: "Sci-Fi, Adventure",
        runtime: "2h 49m",
    },
    {
        title: "Dune: Part Two",
        image: "/dune.webp",
        year: 2024,
        genre: "Sci-Fi, Adventure",
        runtime: "2h 46m",
    },
    {
        title: "Inception",
        image: "/inception.webp",
        year: 2010,
        genre: "Sci-Fi, Thriller",
        runtime: "2h 28m",
    },
];

function FilmSpotlight() {
    const [current, setCurrent] = useState(0);
    const film = films[current];

    const changeFilm = (step) => {
        setCurrent((index) => (index + step + films.length) % films.length);
    };

    return (
        <aside className="spotlight" aria-label="Featured movies" aria-roledescription="carousel">
            {films.map(({ title, image }, index) => (
                <img
                    key={title}
                    className={index === current ? "spotlight-image is-current" : "spotlight-image"}
                    src={image}
                    alt=""
                    fetchPriority={index === 0 ? "high" : "low"}
                />
            ))}

            <Link to="/" className="cineverse-brand" aria-label="CineVerse home">
                <img src="/favicon.svg" alt="" width="38" height="38" />
                <span>Cine<span>Verse</span></span>
            </Link>

            <div className="spotlight-caption">
                <p className="spotlight-label">Featured film</p>
                <div aria-live="polite" aria-atomic="true">
                    <h2>{film.title}</h2>
                    <p className="spotlight-details">
                        <span>{film.year}</span>
                        <span>{film.genre}</span>
                        <span>{film.runtime}</span>
                    </p>
                </div>
            </div>

            <div className="spotlight-controls">
                <div className="spotlight-indicators">
                    {films.map(({ title }, index) => (
                        <button
                            key={title}
                            type="button"
                            aria-label={`Show ${title}`}
                            aria-current={index === current}
                            onClick={() => setCurrent(index)}
                        />
                    ))}
                </div>
                <div className="spotlight-arrows">
                    <button type="button" aria-label="Previous film" onClick={() => changeFilm(-1)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m15 6-6 6 6 6" />
                        </svg>
                    </button>
                    <button type="button" aria-label="Next film" onClick={() => changeFilm(1)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="m9 6 6 6-6 6" />
                        </svg>
                    </button>
                </div>
            </div>
        </aside>
    );
}

export default function AuthLayout({ title, description, children }) {
    return (
        <main className="auth-page">
            <FilmSpotlight />
            <section className="auth-panel" aria-labelledby="auth-heading">
                <div className="auth-content">
                    <header className="auth-heading">
                        <h1 id="auth-heading">{title}</h1>
                        <p>{description}</p>
                    </header>
                    {children}
                </div>
            </section>
        </main>
    );
}
