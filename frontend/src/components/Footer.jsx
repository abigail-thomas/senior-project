import { Component } from "lucide-react";


function Footer() {
    return (
        <footer className="bg-card border-t py-4 ">
            <div className="mx-auto max-w-6xl flex justify-between gap-6 px-6 py-3">
                <div className="flex items-center gap-1">
                    <Component  class="text-text-secondary h-[16px] w-[16px] stroke-[1.5px]"/>
                    <p className="text-xs! whitespace-nowrap">
                        Cost Hunter
                    </p>
                </div>


                <div className="flex justify-center gap-6">
                    <p className="!text-xs">Sources: U.S. Census Bureau, Bureau of Economic Analysis, and the Economic Policy Institute.</p>
                </div>


            </div>

        </footer>
    );
}

export default Footer;