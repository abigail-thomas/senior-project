import HeapMap from "../components/Heapmap.jsx"
function Browse() {
    return (
        <div className="bg-bg px-6 py-12 grid lg:grid-cols-3 grid-cols-2">
            <div className="cols-span-2">
                <HeapMap/>

            </div>
            <div className="lg:cols-span-1 cols-span-2">
                top cities
            </div>
        </div>
    )

};

export default Browse;