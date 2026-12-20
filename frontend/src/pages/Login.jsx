import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import AuthField from "../components/AuthField";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        userName: "",
        password: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setErrorMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrorMessage("");

        try {
            const { data } = await API.post("/user/login", {
                identifier: formData.userName,
                password: formData.password,
            });
            login({ emailId: data.emailId });
            navigate("/", { replace: true });
        } catch (error) {
            setErrorMessage(error.response?.status === 401
                ? "Incorrect username, email or password."
                : "Unable to sign in right now. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            description="Sign in to find your next favorite movie."
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <AuthField
                    label="Username or email"
                    type="text"
                    name="userName"
                    placeholder="Enter your username or email"
                    value={formData.userName}
                    onChange={handleChange}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                />
                <AuthField
                    label="Password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                />

                {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

                <button type="submit" className="auth-submit" disabled={submitting}>
                    {submitting ? "Signing in…" : "Sign in"}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 12h16m-7-7 7 7-7 7" />
                    </svg>
                </button>
            </form>

            <p className="login-divider">New to CineVerse?</p>
            <Link className="login-create" to="/signup">Create an account</Link>
        </AuthLayout>
    );
}

export default Login;
