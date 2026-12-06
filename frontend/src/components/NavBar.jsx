import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Component, User, Settings, LogOut, ChevronDown, Menu, X, House, LayoutDashboard , MapPinned, Scale, HandCoins} from "lucide-react";
import { API_BASE_URL } from "../utils/api.js";

function NavBar({ isAuthenticated, setIsAuthenticated, username, setUsername }) {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);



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

    const closeMenus = () => {
        setIsDropdownOpen(false);
        setIsMobileOpen(false);
    };


    const handleSignOut = () => {
        localStorage.removeItem("authToken")
        localStorage.removeItem("username")
        localStorage.removeItem("compareCities")
        setUsername("");
        setFirstName("");
        setLastName("");
        setIsAuthenticated(false);

        closeMenus();

        navigate("/")
    }

    return (
        <nav className="relative bg-white font-gabarito border-b">

            {(isDropdownOpen || isMobileOpen) && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => {
                        setIsDropdownOpen(false);
                        setIsMobileOpen(false);
                    }}
                />
            )}

            <div className="mx-auto max-w-7xl flex justify-between items-center gap-6 px-6 py-3">

                {/* logo */}
                <a
                    href="/"
                    className="logo"
                >
                <div className="flex items-center gap-2">
                    <Component className="h-6 w-6 text-primary" />
                        Cost Hunter
                </div>
                </a>

                {/* Main navigation */}
                <div className="hidden md:flex justify-center gap-6">
                    <a
                        className="link"
                        href="/"
                    >
                        Home
                    </a>
                    {isAuthenticated && (
                        <a
                            className="link"
                            href="/browse"
                        >
                            Browse
                        </a>
                    )}

                    

                    {isAuthenticated && (
                        <a
                            className="link"
                            href="/dashboard"
                        >
                            Dashboard
                        </a>
                    )}
                    {isAuthenticated && (
                        <a
                            className="link"
                            href="/compare"
                        >
                            Compare Cities
                        </a>
                    )}

                    {isAuthenticated && (
                        <a
                            className="link"
                            href="/budget"
                        >
                            Budget
                        </a>
                    )}
                </div>

                {/* Account area */}
                <div className="hidden md:block">
                    {isAuthenticated ? (
                        <>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="
                                relative flex items-center justify-center gap-2
                                cursor-pointer text-sm text-text-secondary transition duration-200 hover:text-text-primary
                                "
                            >
                                <span>
                                   Welcome, {username || "there"}
                                </span>

                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/15  font-light text-secondary
                                 ">
                                    {(firstName[0] || "") + (lastName[0] || "")}
                                </div>

                                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${ isDropdownOpen ? "rotate-180" : "" }`} />
                            </button>

                            {/* Dropdown menu */}
                            {isDropdownOpen && (
                                <div className=" absolute mt-3 w-48 rounded-xl border bg-white shadow-lg py-2 z-50" >
                            {/* Profile */}
                                <Link
                                    to="/profile"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className=" flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary
                                    hover:bg-bg hover:text-text-primary transition duration-200" >
                                    <User className="h-4 w-4" /> Profile </Link>

                            {/* Divider */} <div className="my-1 border-t" />
                            {/* Sign out */}
                                    <button onClick={handleSignOut}
                                    className=" flex w-full items-center gap-3 px-4 py-2.5 text-sm text-text-secondary
                                    hover:bg-bg hover:text-danger transition duration-200 " >
                                    <LogOut className="h-4 w-4" /> Sign Out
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

                <button
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                    className="md:hidden relative z-50 flex h-10 w-10 items-center justify-center rounded-lg text-text-secondary transition duration-200 hover:bg-bg hover:text-text-primary"
                >
                    {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
                {isMobileOpen && (
                    <div className="md:hidden absolute inset-x-0 top-full z-50 border-b bg-white shadow-lg px-4 pt-2 pb-4 space-y-1">
                        <Link to="/" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg"><House className="h-5 w-5" /> Home</Link>

                        {isAuthenticated ? (
                            <>
                                <Link to="/browse" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg"><MapPinned className="h-5 w-5" /> Browse</Link>
                                <Link to="/dashboard" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg"><LayoutDashboard className="h-5 w-5" /> Dashboard</Link>
                                <Link to="/compare" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg"><Scale className="h-5 w-5" /> Compare Cities</Link>
                                <Link to="/budget" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg"><HandCoins className="h-5 w-5" /> Budget</Link>
                                <Link to="/profile" onClick={() => setIsMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg"><User className="h-5 w-5" /> Profile</Link>
                                <button onClick={handleSignOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-text-secondary transition-colors duration-200 hover:bg-bg hover:text-danger"><LogOut className="h-5 w-5" /> Sign Out</button>
                            </>
                        ) : (
                            <button onClick={() => { setIsMobileOpen(false); handleRedirect(); }} className="btn w-full mt-2">Sign In</button>
                        )}
                    </div>
                )}

            </div>
        </nav>
    );
}

export default NavBar;