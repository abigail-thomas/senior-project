import NavBar from "../components/NavBar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AuthPage({ setIsAuthenticated }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const navigate = useNavigate();

    

    async function handleSubmit(event) {
    event.preventDefault()

    const response = await fetch(
        "http://127.0.0.1:8000/api/accounts/login/",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                username,
                password,
            }),
        }
    )

    const data = await response.json()


    console.log(data)

    if (!response.ok) {
        console.log(data.error)
        return
    }

    localStorage.setItem("authToken", data.token)
    setIsAuthenticated(true)
    console.log("Login successful")
    navigate("/")  

    
}

    return (
        <>
        
        <main className="min-h-screen bg-bg px-6 py-12 font-gabarito">
            <section className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
                <p className="mb-2 text-sm uppercase tracking-[0.2em] text-accent2">
                    Your account
                </p>

                <h1 className="mb-2 text-4xl">Sign In</h1>

                <p className="mb-8 text-secondary">
                    Sign in to continue exploring affordable places to live.
                </p>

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
                            className="w-full rounded-xl border border-secondary/40 bg-bg p-3 text-text shadow-sm placeholder:text-secondary/70 focus:border-primary focus:ring-2 focus:ring-accent2/30"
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
                            className="w-full rounded-xl border border-secondary/40 bg-bg p-3 text-text shadow-sm focus:border-primary focus:ring-2 focus:ring-accent2/30"
                        />
                    </label>

                    <button type="submit" className="btn mt-2">
                        Sign in
                    </button>
                </form>

                <a
                    href="/signup"
                    className="mt-6 block text-center text-sm font-medium text-primary underline decoration-accent2/40 underline-offset-4 transition-colors hover:text-accent2 focus:outline-none focus:ring-2 focus:ring-accent2/30"
                >Don't have an account? Sign up here</a>
                
            </section>
        </main>
        </>
    );
}



export default AuthPage;    
