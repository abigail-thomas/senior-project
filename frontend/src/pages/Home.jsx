import CityLookup from '../components/CityLookup.jsx';
import Features from '../components/Features.jsx';
import Stats from '../components/Stats.jsx';
import StepsHome from '../components/StepsHome.jsx';
import ScoreHome from '../components/ScoreHome.jsx';
import { Link , useNavigate} from 'react-router-dom';
import { useEffect, useState } from "react";

function Home({isAuthenticated}) {
    const navigate = useNavigate();





    return (
        <div className="">
            <div className="flex flex-col min-h-[calc(100svh-4rem-1px)]">

                {/* grows to take all leftover space and centers its content */}
                <div className="flex-1 flex flex-col justify-center bg-bg pt-20">
                    <p className="text-center text-xs font-medium uppercase">
                        Cost of living, personalized
                    </p>
                    <h1 className="text-center p-4">New city. New budget.</h1>
                    <p className="text-center px-4">
                        See how far your salary goes in any U.S. city before you make the move.
                    </p>

                    <CityLookup/>
                </div>

                <Stats />
            </div>

                <StepsHome/>
                <ScoreHome/>
                <Features />


            <div className="bg-white border-t border-border py-16 text-center">
                <h2>Ready to Find Your Next City?</h2>
                <p className="mt-2 text-text-secondary">
                    {isAuthenticated
                        ? "See the most affordable cities for your salary and household."
                        : "Create a free account to get personalized scores and save favorite cities."}
                </p>

                <Link
                    to={isAuthenticated ? "/browse" : "/signup"}
                    className="btn inline-block mt-6"
                >
                    {isAuthenticated ? "Browse cities" : "Get started"}
                </Link>
            </div>
        </div>
    )

};

export default Home;