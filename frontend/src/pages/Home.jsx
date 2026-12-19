import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Login from "./Login";
import "../styles/Home.css";

function Home() {

    const { user } = useAuth();

    if (!user) {
        return <Login />;
    }

    return (
        <main className="home">

            <section className="home-hero">

                <div className="home-content">

                    <span className="home-badge">
                        🔐 Secure Authentication
                    </span>

                    <h1>
                        Welcome to your
                        <span> Authentication App</span>
                    </h1>

                    <p>
                        A simple and secure authentication system built
                        with React, Express.js, MongoDB and JWT.
                    </p>

                    <div className="home-actions">

                        <Link
                            to="/profile"
                            className="home-primary-btn"
                        >
                            View Profile
                        </Link>

                    </div>

                </div>

                <div className="home-visual">

                    <div className="home-card">

                        <div className="home-card-header">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>

                        <div className="home-card-content">

                            <div className="home-lock">
                                🔒
                            </div>

                            <h3>
                                Authentication
                            </h3>

                            <p>
                                Your account is protected with
                                secure authentication.
                            </p>

                            <div className="home-status">
                                <span></span>
                                System Ready
                            </div>

                        </div>

                    </div>

                </div>

            </section>


            <section className="home-features">

                <div className="feature">

                    <div className="feature-icon">
                        🔐
                    </div>

                    <h3>
                        Secure Login
                    </h3>

                    <p>
                        Authenticate users securely with
                        JWT-based authentication.
                    </p>

                </div>


                <div className="feature">

                    <div className="feature-icon">
                        👤
                    </div>

                    <h3>
                        User Accounts
                    </h3>

                    <p>
                        Create accounts and manage authenticated
                        user profiles.
                    </p>

                </div>


                <div className="feature">

                    <div className="feature-icon">
                        🛡️
                    </div>

                    <h3>
                        Protected Routes
                    </h3>

                    <p>
                        Restrict access to pages that require
                        authentication.
                    </p>

                </div>

            </section>

        </main>
    );
}

export default Home;
