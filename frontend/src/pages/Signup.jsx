import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import AuthField from "../components/AuthField";
import AuthLayout from "../components/AuthLayout";
import "../styles/Signup.css";

function Signup() {
    const [formData, setFormData] = useState({
        fullName: "",
        emailId: "",
        userName: "",
        password: "",
        confirmPassword: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [created, setCreated] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setErrorMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        setErrorMessage("");

        try {
            await API.post("/user/signup", formData);
            setCreated(true);
        } catch (error) {
            if (!error.response) {
                setErrorMessage("Couldn’t reach the server. Please try again.");
                return;
            }
            setErrorMessage(String(error.response.data).includes("Weak Password")
                ? "Use at least 8 characters with uppercase and lowercase letters, a number and a symbol."
                : "Couldn’t create your account. Check your details and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (created) {
        return (
            <AuthLayout
                title="Welcome to CineVerse"
                description="Your account is ready. Sign in to get your movie picks."
            >
                <Link className="auth-submit" to="/login">Sign in</Link>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Create an account"
            description="Get movie recommendations tailored to your taste."
        >
            <form className="auth-form signup-form" onSubmit={handleSubmit}>
                <AuthField
                    label="Full name"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete="name"
                    minLength={3}
                    maxLength={30}
                    required
                />
                <AuthField
                    label="Email address"
                    name="emailId"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.emailId}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                />
                <AuthField
                    label="Username"
                    name="userName"
                    type="text"
                    placeholder="Choose a username"
                    value={formData.userName}
                    onChange={handleChange}
                    autoComplete="username"
                    minLength={4}
                    maxLength={15}
                    required
                />
                <AuthField
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                />
                <AuthField
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                />

                {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

                <button type="submit" className="auth-submit" disabled={submitting}>
                    {submitting ? "Creating account…" : "Create account"}
                </button>
            </form>

            <p className="signup-footer">
                Already have an account? <Link to="/login">Sign in</Link>
            </p>
        </AuthLayout>
    );
}

export default Signup;
