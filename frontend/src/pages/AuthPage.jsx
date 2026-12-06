import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../utils/api.js";

function AuthPage({ setIsAuthenticated, setDisplayName }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        try {
            const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();
            if (!response.ok) {
                setError(data.error || "Sign in failed.");
                return;
            }
            localStorage.setItem("authToken", data.token);
            localStorage.setItem("username", data.username);
            setDisplayName(data.username);
            setIsAuthenticated(true);
            navigate("/");
        } catch (error) {
            console.error(error);
            setError("Couldn't connect to the backend.");
        }
    }

    return (
        <>
        
        <main className="min-h-screen bg-bg px-6 py-12">
            <section className="mx-auto max-w-md rounded-xl bg-white p-8 shadow-sm">
                <p className="mb-2 text-sm uppercase tracking-[0.2em] ">
                    Your account
                </p>

                <h1 className="mb-2 ">Sign In</h1>

                <p className="mb-8 ">
                    Sign in to continue exploring affordable places to live.
                </p>

                {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}

                <form onSubmit={handleSubmit} className="grid gap-6">
                    <label className="grid gap-2 text-sm font-medium text-text">
                        Username
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            autoComplete="username"
                            required
                            className="w-full rounded-xl border border-secondary/40 bg-bg p-3 text-text shadow-sm placeholder:text-secondary/70 "
                        />
                    </label>

                    <label className="grid gap-2 text-sm font-medium text-text">
                        Password
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                            className="w-full rounded-xl border border-secondary/40 bg-bg p-3 text-text shadow-sm "
                        />
                    </label>

                    <button type="submit" className="btn mt-2">
                        Sign in
                    </button>
                </form>

                <a
                    href="/signup"
                    className="mt-6 block text-center text-sm font-medium text-primary underline decoration-accent2/40 underline-offset-4 transition-colors duration-200 hover:text-accent2 focus:outline-none"
                >Don't have an account? Sign up here</a>
                
            </section>
        </main>
        </>
    );
}



export default AuthPage;    
