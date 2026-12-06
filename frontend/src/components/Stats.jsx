function Stats() {
    return (
        <div className="bg-white border-t border-b border-border py-12">
            <div className="px-4 mx-auto max-w-7xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                    <p className="text-3xl font-bold !text-primary">32,000+</p>
                    <p className="text-sm  mt-1">U.S. Cities & Towns</p>
                </div>
                <div>
                    <p className="text-3xl font-bold !text-primary">900+</p>
                    <p className="text-sm  mt-1">Metro & Micro areas</p>
                </div>
                <div>
                    <p className="text-3xl font-bold !text-primary">10</p>
                    <p className="text-sm  mt-1">Household Sizes</p>
                </div>
                <div>
                    <p className="text-3xl font-bold !text-primary">3</p>
                    <p className="text-sm  mt-1">Official Data Sources</p>
                </div>
            </div>
        </div>
    );
}

export default Stats;