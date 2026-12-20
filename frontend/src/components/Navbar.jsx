import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {NavLink as Link} from 'react-router-dom';

export default function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <nav className="navbar navbar-expand-lg cine-navbar" data-bs-theme="dark">
      <div className="container-fluid px-lg-5">

        <Link className="navbar-brand cine-logo" to="/">Cine<span>VERSE</span></Link>

        <button className="navbar-toggler bg-dark" type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={open ? "navbar-collapse" : "collapse navbar-collapse"} id="cineNav">
          <ul className="navbar-nav mx-auto gap-lg-4">
            <li className="nav-item">
              <Link className="nav-link" to="/">Home</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/recommendations">Recommendations</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/explore">Explore</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/favorites">Favorites</Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            <Link to="/profile" aria-label="Profile" className="nav-icon">{user.emailId[0].toUpperCase()}</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
