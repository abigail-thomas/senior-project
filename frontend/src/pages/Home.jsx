import CityLookup from '../components/CityLookup.jsx';
import Features from '../components/Features.jsx';
import Stats from '../components/Stats.jsx';

function Home() {
    return (
        <div className="">
            <div className="bg-bg pt-24 ">
                <h1 className="text-center p-4">New city. New budget.</h1>
                <p className="text-center">
                    Compare prices between U.S. cities to find cost of your next move.
                </p>
            </div>

            <CityLookup/>
            <Features />
            <Stats />
        </div>
    )

};

export default Home;