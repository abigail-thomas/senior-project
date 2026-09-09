function NavBar() {
    return (
        <nav className="bg-white border-b  font-gabarito grid grid-cols-3 gap-5 p-4 ">
            <div className="">
                <h6 className="flex gap-2 text-text font-semibold ">


                    Cost of Living
                </h6>
            </div>
            <div className="flex gap-4 justify-center">
                <a href="/">Home</a>
                <a href="/">Dashboard</a>
            </div>

            <div className="flex justify-end">
                <button className=" btn ">
                    Sign In
                </button>
            </div>
        </nav>
    )
}

export default NavBar;