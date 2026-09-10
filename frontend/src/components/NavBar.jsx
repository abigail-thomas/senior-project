function NavBar() {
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
                <button className="btn">
                    Sign In
                </button>
            </div>
            </div>
        </nav>
    )
}

export default NavBar;