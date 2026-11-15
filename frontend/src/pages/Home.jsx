import CityLookup from '../components/CityLookup.jsx';
import Features from '../components/Features.jsx';
import Stats from '../components/Stats.jsx';
import StepsHome from '../components/StepsHome.jsx';
import ScoreHome from '../components/ScoreHome.jsx';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div className="">
            <div className="bg-bg pt-24 ">
                <p className="text-center text-xs font-medium uppercase  ">
                    Cost of living, personalized
                </p>
                <h1 className="text-center p-4">New city. New budget.</h1>
                <p className="text-center px-4">
                    See how far your salary goes in any U.S. city before you make the move.
                </p>
            </div>

            <div className="px-4">
                <CityLookup/>
                <Stats />
                <StepsHome/>
                <ScoreHome/>
                <Features />
            </div>


            <div className="bg-white border-t border-border py-16 text-center">
                <h2>Ready to Find Your Next City?</h2>
                <p className="mt-2 text-text-secondary">Create a free account to get personalized scores and save favorite cities.</p>
                <Link to="/signup" className="btn inline-block mt-6">Get started</Link>
            </div>
        </div>
    )

};

export default Home;