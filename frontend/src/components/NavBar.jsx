import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleDollar } from '@fortawesome/pro-solid-svg-icons'

function NavBar() {
    return (
        <nav className="bg-bg font-gabarito grid grid-cols-3 gap-5 p-4 ">
            <div className="">
                <h1 className="flex gap-2 text-text font-semibold ">
                    <FontAwesomeIcon icon={faCircleDollar}></FontAwesomeIcon>


                                     Cost of Living
                </h1>
            </div>
            <div className="flex justify-center text-secondary ">
                <a href="/">Home</a>
            </div>

            <div className="flex justify-end">
                <button className="px-3 py-2 text-text border-solid border border-secondary rounded-3xl cursor-pointer hover:bg-secondary hover:text-bg transition ease-in-out duration-200">
                    Sign In
                </button>
            </div>
        </nav>
    )
}

export default NavBar;