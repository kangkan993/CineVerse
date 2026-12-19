import { useState } from "react";

const fieldIcons = {
    fullName: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2" /></>,
    emailId: <><rect x="2.5" y="4.5" width="19" height="15" rx="3" /><path d="m3 6.5 8 6a1.7 1.7 0 0 0 2 0l8-6" /></>,
    userName: <><circle cx="12" cy="12" r="4" /><path d="M16 8v5a2.5 2.5 0 0 0 5 0v-1a9 9 0 1 0-4 7.5" /></>,
    password: <><rect x="4" y="10" width="16" height="11" rx="2.5" /><path d="M7 10V7a5 5 0 0 1 10 0v3M12 14.5v2" /></>,
};

export default function AuthField({ label, name, type = "text", ...inputProps }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="auth-field">
            <label htmlFor={name}>{label}</label>
            <div className="auth-input">
                <svg viewBox="0 0 24 24" aria-hidden="true">{type === "password" ? fieldIcons.password : fieldIcons[name]}</svg>
                <input
                    id={name}
                    name={name}
                    type={visible ? "text" : type}
                    {...inputProps}
                />
                {type === "password" && (
                    <button
                        className="auth-reveal"
                        type="button"
                        aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                        aria-controls={name}
                        onClick={() => setVisible(!visible)}
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            {visible ? (
                                <path d="m3 3 18 18M10 5.3c5.5-1.2 10.2 3.1 12 6.7a18 18 0 0 1-3 4M6 6.5A17 17 0 0 0 2 12c2 4 6 7 10 7 1.6 0 3-.4 4.3-1M10 10a3 3 0 0 0 4 4" />
                            ) : (
                                <>
                                    <path d="M2 12c2-4 6-7 10-7s8 3 10 7c-2 4-6 7-10 7S4 16 2 12Z" />
                                    <circle cx="12" cy="12" r="3" />
                                </>
                            )}
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}
