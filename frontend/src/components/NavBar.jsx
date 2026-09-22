import { useNavigate, Link} from 'react-router-dom'
import { Component } from 'lucide-react'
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
                    {/* put an icon here and come up w a name for the app*/}
                    <Component className="text-primary"/>
                    <a
                        href="/"
                        className="logo">
                        Cost Hunter
                    </a>
                </div>


            <div className="flex justify-center gap-6">
                <a className="link" href="/">Home</a>
                {isAuthenticated &&
                    <a className="link" href="/dashboard">Dashboard</a>
                }



            </div>

            <div className="flex justify-end">
                {isAuthenticated ? (
                    <button onClick={handleSignOut} className="btn">
                        Sign Out
                    </button>
                ) : (
                    <button onClick={handleRedirect} className="btn ">
                        Sign In
                    </button>
                )}
            </div>
            </div>
        </nav>
    )
}

export default NavBar;