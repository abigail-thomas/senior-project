import { FourSquare } from 'react-loading-indicators';

function Loader({ city }) {
    return (
        <div className="flex flex-col items-center gap-4 py-16">
            <FourSquare color="#14B8A6" size="small" text="" textColor="" />
            <p className="text-sm">
                {city ? `Searching for ${city.name}, ${city.state}…` : "Searching cities…"}
            </p>
        </div>
    );
}

export default Loader;