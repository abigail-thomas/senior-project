
function Footer() {
    return (
        <footer className="bg-card border-t py-4 ">
            <div className="mx-auto max-w-6xl flex justify-between gap-6 px-6 py-3">
                <div className="flex items-center gap-2">
                    {/* put an icon here */}
                    <p className="text-xs! ">
                        Cost of Living
                    </p>
                </div>


                <div className="flex justify-center gap-6">
                    <p className="!text-xs">Sources: 2020-2024 U.S. Census Bureau (ACS) & Bureau of Economic Analysis.</p>
                </div>


            </div>

        </footer>
    );
}

export default Footer;