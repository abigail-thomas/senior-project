import CityLookup from '../components/CityLookup.jsx';
import Features from '../components/Features.jsx';

function Home() {
    return (
        <div className="">
            <div className="bg-bg pt-20 ">
                <h1 className="text-center p-4">New city. New budget.</h1>
                <p className="text-center">
                    Compare prices between U.S. cities to find cost of your next move.
                </p>
            </div>

            <CityLookup/>
            <Features />
        </div>
    )

};

export default Home;