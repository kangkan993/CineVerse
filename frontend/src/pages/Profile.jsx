import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Profile.css";

function Profile() {

    const { user } = useAuth();

    /*
     * Temporary profile data.
     *
     * Later this will come from:
     *
     * GET /api/user/profile
     *
     * We won't need to redesign the component.
     */

    const profile = {
        fullName: user?.fullName || "Kangkan Sonowal",
        userName: user?.userName || "kangkan56",
        emailId: user?.emailId || "kangkan@example.com",
        phoneNo: user?.phoneNo || "+91 XXXXX XXXXX",
        role: user?.role || "user"
    };

    return (
        <main className="profile-page">

            {/* =========================
                PAGE HEADER
            ========================= */}

            <div className="profile-page-header">

                <div>
                    <span className="profile-eyebrow">
                        ACCOUNT
                    </span>

                    <h1>
                        Profile
                    </h1>

                    <p>
                        Manage your account and personal information.
                    </p>
                </div>

                <Link
                    to="/"
                    className="profile-back-link"
                >
                    ← Back to Home
                </Link>

            </div>


            {/* =========================
                PROFILE HERO
            ========================= */}

            <section className="profile-hero">

                <div className="profile-identity">

                    <div className="profile-avatar">
                        {profile.fullName.charAt(0).toUpperCase()}
                    </div>

                    <div className="profile-identity-info">

                        <div className="profile-name-row">

                            <h2>
                                {profile.fullName}
                            </h2>

                            <span className="profile-status">
                                <span></span>
                                Active
                            </span>

                        </div>

                        <p className="profile-username">
                            @{profile.userName}
                        </p>

                        <span className="profile-role">
                            {profile.role}
                        </span>

                    </div>

                </div>


                <div className="profile-hero-description">

                    <p>
                        Welcome back. Here's an overview of
                        your account information and activity.
                    </p>

                </div>


                <div className="profile-contact-grid">

                    <div className="profile-contact-item">

                        <span className="profile-contact-icon">
                            ✉
                        </span>

                        <div>
                            <span className="profile-contact-label">
                                Email
                            </span>

                            <strong>
                                {profile.emailId}
                            </strong>
                        </div>

                    </div>


                    <div className="profile-contact-item">

                        <span className="profile-contact-icon">
                            ☎
                        </span>

                        <div>
                            <span className="profile-contact-label">
                                Phone
                            </span>

                            <strong>
                                {profile.phoneNo}
                            </strong>
                        </div>

                    </div>


                    <div className="profile-contact-item">

                        <span className="profile-contact-icon">
                            ◉
                        </span>

                        <div>
                            <span className="profile-contact-label">
                                Account Type
                            </span>

                            <strong>
                                {profile.role}
                            </strong>
                        </div>

                    </div>

                </div>

            </section>


            {/* =========================
                MAIN GRID
            ========================= */}

            <div className="profile-content-grid">


                {/* ACCOUNT INFORMATION */}

                <section className="profile-card">

                    <div className="profile-card-header">

                        <div>
                            <span className="profile-card-icon">
                                ◉
                            </span>

                            <div>
                                <h3>
                                    Account Information
                                </h3>

                                <p>
                                    Your personal account details
                                </p>
                            </div>
                        </div>

                        <button className="profile-edit-button">
                            Edit
                        </button>

                    </div>


                    <div className="profile-info-list">

                        <div className="profile-info-row">

                            <span>
                                Full Name
                            </span>

                            <strong>
                                {profile.fullName}
                            </strong>

                        </div>


                        <div className="profile-info-row">

                            <span>
                                Username
                            </span>

                            <strong>
                                {profile.userName}
                            </strong>

                        </div>


                        <div className="profile-info-row">

                            <span>
                                Email Address
                            </span>

                            <strong>
                                {profile.emailId}
                            </strong>

                        </div>


                        <div className="profile-info-row">

                            <span>
                                Phone Number
                            </span>

                            <strong>
                                {profile.phoneNo}
                            </strong>

                        </div>


                        <div className="profile-info-row">

                            <span>
                                Role
                            </span>

                            <span className="profile-role-badge">
                                {profile.role}
                            </span>

                        </div>


                        <div className="profile-info-row">

                            <span>
                                Account Status
                            </span>

                            <span className="profile-active">
                                <span></span>
                                Active
                            </span>

                        </div>

                    </div>

                </section>


                {/* QUICK ACTIONS */}

                <section className="profile-card">

                    <div className="profile-card-header">

                        <div>
                            <span className="profile-card-icon">
                                ⚡
                            </span>

                            <div>
                                <h3>
                                    Quick Actions
                                </h3>

                                <p>
                                    Manage your account
                                </p>
                            </div>
                        </div>

                    </div>


                    <div className="profile-actions">

                        <button className="profile-action">
                            <span className="profile-action-icon">
                                ✎
                            </span>

                            <span>
                                <strong>
                                    Edit Profile
                                </strong>

                                <small>
                                    Update your personal information
                                </small>
                            </span>

                            <b>
                                →
                            </b>
                        </button>


                        <button className="profile-action">
                            <span className="profile-action-icon">
                                🔒
                            </span>

                            <span>
                                <strong>
                                    Change Password
                                </strong>

                                <small>
                                    Update your password
                                </small>
                            </span>

                            <b>
                                →
                            </b>
                        </button>


                        <button className="profile-action">
                            <span className="profile-action-icon">
                                ⚙
                            </span>

                            <span>
                                <strong>
                                    Account Settings
                                </strong>

                                <small>
                                    Manage your preferences
                                </small>
                            </span>

                            <b>
                                →
                            </b>
                        </button>

                    </div>

                </section>


                {/* ACTIVITY */}

                <section className="profile-card profile-activity-card">

                    <div className="profile-card-header">

                        <div>
                            <span className="profile-card-icon">
                                ↗
                            </span>

                            <div>
                                <h3>
                                    Activity Summary
                                </h3>

                                <p>
                                    Your recent account activity
                                </p>
                            </div>
                        </div>

                    </div>


                    <div className="profile-stat-grid">

                        <div className="profile-stat">
                            <span>
                                Login Sessions
                            </span>

                            <strong>
                                12
                            </strong>

                            <small>
                                ↑ 20% this week
                            </small>
                        </div>


                        <div className="profile-stat">
                            <span>
                                Secure Sessions
                            </span>

                            <strong>
                                8
                            </strong>

                            <small>
                                ↑ 14% this week
                            </small>
                        </div>


                        <div className="profile-stat">
                            <span>
                                Active Time
                            </span>

                            <strong>
                                2h 45m
                            </strong>

                            <small>
                                ↑ 8% this week
                            </small>
                        </div>

                    </div>


                    <div className="profile-chart">

                        <div className="profile-chart-bars">

                            <span style={{ height: "35%" }}></span>
                            <span style={{ height: "55%" }}></span>
                            <span style={{ height: "42%" }}></span>
                            <span style={{ height: "68%" }}></span>
                            <span style={{ height: "82%" }}></span>
                            <span style={{ height: "60%" }}></span>
                            <span style={{ height: "75%" }}></span>

                        </div>

                        <div className="profile-chart-labels">
                            <span>Mon</span>
                            <span>Tue</span>
                            <span>Wed</span>
                            <span>Thu</span>
                            <span>Fri</span>
                            <span>Sat</span>
                            <span>Sun</span>
                        </div>

                    </div>

                </section>


                {/* SECURITY */}

                <section className="profile-card">

                    <div className="profile-card-header">

                        <div>
                            <span className="profile-card-icon">
                                ✓
                            </span>

                            <div>
                                <h3>
                                    Security Overview
                                </h3>

                                <p>
                                    Keep your account protected
                                </p>
                            </div>
                        </div>

                    </div>


                    <div className="profile-security">

                        <div className="security-message">

                            <span>
                                ✓
                            </span>

                            <div>
                                <strong>
                                    Your account is secure
                                </strong>

                                <p>
                                    No security issues detected.
                                </p>
                            </div>

                        </div>


                        <div className="security-item">

                            <span>✓</span>

                            <p>
                                Password protection
                            </p>

                            <strong>
                                Active
                            </strong>

                        </div>


                        <div className="security-item">

                            <span>✓</span>

                            <p>
                                Authentication
                            </p>

                            <strong>
                                Enabled
                            </strong>

                        </div>


                        <div className="security-item">

                            <span>✓</span>

                            <p>
                                Session protection
                            </p>

                            <strong>
                                Active
                            </strong>

                        </div>

                    </div>

                </section>

            </div>

        </main>
    );
}

export default Profile;