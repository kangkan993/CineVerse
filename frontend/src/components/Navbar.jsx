import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";

function Navbar() {

    const { user, logout } = useAuth();

    return (
        <nav className="navbar">

            <div className="navbar-container">

                <Link
                    to="/"
                    className="navbar-logo"
                >
                    CineVerse
                </Link>

                <div className="navbar-links">

                    <Link
                        to="/"
                        className="navbar-link"
                    >
                        Home
                    </Link>

                    {user ? (
                        <>
                            <Link
                                to="/profile"
                                className="navbar-link"
                            >
                                Profile
                            </Link>

                            <button
                                onClick={logout}
                                className="navbar-logout"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="navbar-link"
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="navbar-signup"
                            >
                                Signup
                            </Link>
                        </>
                    )}

                </div>

            </div>

        </nav>
    );
}

export default Navbar;
