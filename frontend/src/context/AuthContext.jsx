import { createContext, useContext, useEffect, useState } from "react";

import API from "../api/axios";
import Loading from "../components/Loading";

const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [checkingSession, setCheckingSession] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        async function restoreSession() {
            try {
                const response = await API.get("/user/session", {
                    signal: controller.signal,
                    timeout: 8000,
                });
                if (!controller.signal.aborted && response.data?.emailId) {
                    setUser(response.data);
                }
            } catch {
                // A missing or expired session leaves the login form available.
            } finally {
                if (!controller.signal.aborted) setCheckingSession(false);
            }
        }

        restoreSession();
        return () => controller.abort();
    }, []);

    const login = (userData) => {
        setUser(userData);
    };

    const logout = async () => {
        try {
            await API.post("/user/logout", null, { timeout: 8000 });
        } catch (error) {
            if (error.response?.status !== 401) {
                window.alert("Couldn’t sign out. Please try again.");
                return;
            }
        }
        setUser(null);
    };

    if (checkingSession) return <Loading />;

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}