import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Component } from "lucide-react";

function NavBar({ isAuthenticated, setIsAuthenticated, username, setUsername }) {
    const navigate = useNavigate();

    useEffect(() => {
        async function loadUsername() {
            if (!isAuthenticated) {
                setUsername("");
                return;
            }

            const token = localStorage.getItem("authToken");

            if (!token) return;

            try {
                const response = await fetch(
                    "http://127.0.0.1:8000/api/accounts/profile/",
                    {
                        headers: {
                            Authorization: `Token ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    return;
                }

                const data = await response.json();
                // show user first name at the top, username fall back for accounts made before name was requried
                setUsername(data.first_name || data.username);
            } catch (error) {
                console.error(error);
            }
        }

        loadUsername();
    }, [isAuthenticated, setUsername]);

    const handleRedirect = () => {
        navigate("/auth");
    };

    const handleProfile = () => {
        navigate("/profile");
    };

    const handleSignOut = () => {
        localStorage.removeItem("authToken")
        localStorage.removeItem("username")
        setUsername("")
        setIsAuthenticated(false)
        navigate("/")
    }

    return (
        <nav className="bg-white font-gabarito border-b">
            <div className="mx-auto max-w-6xl flex justify-between items-center gap-6 px-6 py-3">

                {/* Logo */}
                <div className="flex items-center gap-2">
                    <Component className="text-primary" />

                    <a
                        href="/"
                        className="logo"
                    >
                        Cost Hunter
                    </a>
                </div>

                {/* Main navigation */}
                <div className="flex justify-center gap-6">
                    <a
                        className="link"
                        href="/"
                    >
                        Home
                    </a>

                    {isAuthenticated && (
                        <a
                            className="link"
                            href="/dashboard"
                        >
                            Dashboard
                        </a>
                    )}
                </div>

                {/* Account area */}
                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <button
                                onClick={handleProfile}
                                className="cursor-pointer text-sm text-text-secondary hover:text-text-primary"
                            >
                                Welcome, {username || "there"}
                            </button>

                            <button
                                onClick={handleSignOut}
                                className="btn"
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={handleRedirect}
                            className="btn"
                        >
                            Sign In
                        </button>
                    )}
                </div>

            </div>
        </nav>
    );
}

export default NavBar;