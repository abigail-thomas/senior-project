import NavBar from "../components/NavBar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AuthPage({ setIsAuthenticated }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] =  useState("");
    const [email, setEmail] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    

    async function handleSubmit(event) {
    event.preventDefault()
    setError("")

    if (password !== confirmPassword) {
        setError("Passwords do not match")
        return
    }

    try{

        const response = await fetch(
            "http://127.0.0.1:8000/api/accounts/register/",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                }),
            }
        )

        const data = await response.json()

        console.log(data)


        if (!response.ok) {
            setError(data.error || "Registration failed.")
            return
        }

        localStorage.setItem("authToken", data.token)
        setIsAuthenticated(true)
        console.log("Login successful")
        navigate("/")  
    } catch {
        setError("Could not connect to the backend server.");
    }
    

    
}

    return (
        <>
        
        <main className="min-h-screen bg-bg px-6 py-12 font-gabarito">
            <section className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
                <p className="mb-2 text-sm uppercase tracking-[0.2em] text-accent2">
                    Your account
                </p>

                <h1 className="mb-2 text-4xl">Register</h1>

                <p className="mb-8 text-secondary">
                    Register here to use more features
                </p>

                
                {error && (
                    <p className="mb-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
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

                    <label className="grid gap-2 text-sm font-medium text-text">
                        Confirm Password
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                            className="w-full rounded-xl border border-secondary/40 bg-bg p-3 text-text shadow-sm focus:border-primary focus:ring-2 focus:ring-accent2/30"
                        />
                    </label>

                    <label className="grid gap-2 text-sm font-medium text-text">
                        email
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="current-password"
                            required
                            className="w-full rounded-xl border border-secondary/40 bg-bg p-3 text-text shadow-sm focus:border-primary focus:ring-2 focus:ring-accent2/30"
                        />
                    </label>

                    <button type="submit" className="btn mt-2">
                        Register
                    </button>
                </form>
                
            </section>
        </main>
        </>
    );
}



export default AuthPage;    
