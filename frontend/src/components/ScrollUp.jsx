import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/*
    react router keeps the scroll position between pages,
    so this resets it whenever the route changes.
*/

function ScrollUp() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return null;
}

export default ScrollUp;