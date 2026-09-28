import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Component } from "lucide-react";

function NavBar({ isAuthenticated, setIsAuthenticated, username, setUsername }) {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");

    useEffect(() => {
        async function loadUsername() {
            if (!isAuthenticated) {
                setUsername("");
                setFirstName("");
                setLastName("");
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
                setFirstName(data.first_name || "");
                setLastName(data.last_name || "");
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
        setFirstName("");
        setLastName("");
        setIsAuthenticated(false)
        navigate("/")
    }

    return (
        <nav className="bg-white font-gabarito border-b">
            <div className="mx-auto max-w-6xl flex justify-between items-center gap-6 px-6 py-3">

                {/* logo */}
                <a
                    href="/"
                    className="logo"
                >
                <div className="flex items-center gap-2">
                    <Component className="text-primary" />


                        Cost Hunter

                </div>
                </a>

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
                <div className="">
                    {isAuthenticated ? (
                        <>
                            <button
                                onClick={handleProfile}
                                className="
                                flex items-center justify-center gap-2
                                cursor-pointer text-sm text-text-secondary hover:text-text-primary transition duration-300 ease-in-out"
                            >
                                Welcome, {username || "there"}
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15 text-md font-light text-secondary
                                 transition duration-300 ease-in-out
                                hover:bg-primary/15 hover:text-primary">
                                    {(firstName[0] || "") + (lastName[0] || "")}
                                </div>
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