import {useEffect, useState} from "react";

function MoneyInput({ label, value, onChange, placeholder }) {
    return (
        <label className="grid gap-2 text-sm font-medium text-text-primary">
            {label}
            <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">$</span>

                <input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    min="0"
                    className="w-full appearance-none rounded-xl border border-border bg-bg p-3 pl-8 pr-12 text-base text-text-primary placeholder:text-text-secondary placeholder:text-xs min-[600px]:placeholder:text-base [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />

                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-secondary">/mo</span>
            </div>
        </label>
    );
}

export default MoneyInput;