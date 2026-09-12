import { useNavigate, Link} from 'react-router-dom'

function NavBar({ onSignIn, isAuthenticated, setIsAuthenticated } ) {
    const navigate = useNavigate()

    const handleRedirect = () => {
        navigate('/auth')
    }

    const handleSignOut = () => {
        localStorage.removeItem('authToken')
        setIsAuthenticated(false)
        navigate('/')
    }

    return (
        <nav className="bg-white font-gabarito border-b ">
            <div className="mx-auto max-w-6xl flex justify-between items-center gap-6 px-6 py-3">
                <div className="flex items-center gap-2">
                    {/* put an icon here */}
                    <span className="logo">
                        Cost of Living
                    </span>
                </div>


            <div className="flex justify-center gap-6">
                <a className="link" href="/">Home</a>
                <a className="link" href="/">Dashboard</a>

            </div>

            <div className="flex justify-end">
                {isAuthenticated ? (
                    <button onClick={handleSignOut} className="px-3 py-2 text-text border-solid border border-secondary rounded-3xl cursor-pointer hover:bg-secondary hover:text-bg transition ease-in-out duration-200">
                        Sign Out
                    </button>
                ) : (
                    <button onClick={handleRedirect} className="px-3 py-2 text-text border-solid border border-secondary rounded-3xl cursor-pointer hover:bg-secondary hover:text-bg transition ease-in-out duration-200">
                        Sign In
                    </button>
                )}
            </div>
            </div>
        </nav>
    )
}

export default NavBar;