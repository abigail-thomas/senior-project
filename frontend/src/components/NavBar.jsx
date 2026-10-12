import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Component, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { API_BASE_URL } from "../utils/api.js";

function NavBar({ isAuthenticated, setIsAuthenticated, username, setUsername }) {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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
                    `${API_BASE_URL}/api/accounts/profile/`,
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
        setIsDropdownOpen(false);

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

                    <Link className="link" to="/budget">
                        Budget
                    </Link>
                </div>

                {/* Account area */}
                <div className="">
                    {isAuthenticated ? (
                        <>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="
                                relative flex items-center justify-center gap-2
                                cursor-pointer text-sm text-text-secondary
                                "
                            >
                                <span>
                                   Welcome, {username || "there"}
                                </span>

                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15 text-md font-light text-secondary
                                 ">
                                    {(firstName[0] || "") + (lastName[0] || "")}
                                </div>

                                <ChevronDown size={16} className={`transition-transform duration-200 ${ isDropdownOpen ? "rotate-180" : "" }`} />
                            </button>

                            {/* Dropdown menu */}
                            {isDropdownOpen && (
                                <div className=" absolute mt-3 w-48 rounded-lg border border-gray-100 bg-white shadow-lg py-2 z-50
                                 " >
                            {/* Profile */}
                                <Link
                                    to="/profile"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className=" flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary
                                    hover:bg-gray-50 hover:text-text-primary transition " >
                                    <User size={17} /> Profile </Link>
                            {/* Settings */}
                                <Link
                                    to="/settings"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className=" flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary
                                    hover:bg-gray-50 hover:text-text-primary transition " >
                                    <Settings size={17} /> Settings </Link>
                            {/* Divider */} <div className="my-1 border-t border-gray-100" />
                            {/* Sign out */}
                                    <button onClick={handleSignOut}
                                    className=" flex w-full items-center gap-3 px-4 py-2.5 text-sm text-text-secondary
                                    hover:bg-gray-50 hover:text-red-500 transition " >
                                    <LogOut size={17} /> Sign Out
                                    </button> </div> )}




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