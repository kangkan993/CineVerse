import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="hero-tag">YOUR PERSONAL MOVIE DISCOVERY</span>

        <h1>Find Your Next<br />Favorite <span>Movie.</span></h1>

        <p>Discover movies you'll love with personalized recommendations based on your taste, mood, and preferences.</p>

        <div className="d-flex flex-wrap gap-3 mt-4">
          <Link to="/recommendations" className="btn btn-danger cine-btn">✦ Get Recommendations</Link>
          <Link to="/explore" className="btn btn-outline-light cine-outline-btn">Explore Movies →</Link>
        </div>
      </div>
    </section>
  );
}
