import { Component } from "lucide-react";


function Footer() {
    return (
        <footer className="bg-white border-t border-border py-4  ">
            <div className="mx-auto max-w-7xl flex flex-col justify-between  items-center  text-center gap-6 px-6 py-3
            sm:flex-row sm:justify-between sm:text-left">

                <a href="/" className="flex items-center gap-2 text-xs">
                    <Component  className="text-primary h-4 w-4"/>
                    <p className="text-xs! whitespace-nowrap">
                        Cost Hunter
                    </p>
                </a>



                    <p className="max-w-md text-xs text-text-secondary sm:max-w-none">Sources: U.S. Census Bureau, Bureau of Economic Analysis, and the Economic Policy Institute.</p>


            </div>

        </footer>
    );
}

export default Footer;