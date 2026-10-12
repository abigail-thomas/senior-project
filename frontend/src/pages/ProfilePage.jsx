import { useEffect, useState } from "react";
import MoneyInput from "../components/MoneyInput.jsx";
import { API_BASE_URL } from "../utils/api.js";

function ProfilePage({ setDisplayName }) {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");

    const [query, setQuery] = useState("");
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);

    const [salary, setSalary] = useState("");

    // yearlyIncome: "",
	// housing: "",
	// utilities: "",
	// groceries: "",
	// transportation: "",
	// healthcare: "",
	// childcare: "",
	// taxes: "",
	// otherExpenses: "",

    // EPI needs dis
    const [adults, setAdults] = useState("1");
    const [children, setChildren] = useState("0");
    const [housingSpend, setHousingSpend] = useState("");
    const [utilitiesSpend, setUtilitiesSpend] = useState("");
    const [grocerySpend, setGrocerySpend] = useState("");
    const [transportSpend, setTransportSpend] = useState("");
    const [healthcareSpend, setHealthcareSpend] = useState("");
    const [childcareSpend, setChildcareSpend] = useState("");
    const [otherSpend, setOtherSpend] = useState("");


    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem("authToken");

    // Load cities for the city search
    useEffect(() => {
        async function loadCities() {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/cities/`
                );

                const data = await response.json();

                if (!response.ok) {
                    setError("Couldn't load cities.");
                    return;
                }

                setCities(data);
            } catch (error) {
                console.error(error);
                setError("Couldn't connect to the backend.");
            }
        }

        loadCities();
    }, []);

    // Load the user's profile
    useEffect(() => {
        async function loadProfile() {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/accounts/profile/`,
                    {
                        headers: {
                            Authorization: `Token ${token}`,
                        },
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.error || data.detail || "Couldn't load your profile.");
                    return;
                }

                setFirstName(data.first_name ?? "");
                setLastName(data.last_name ?? "");
                setUsername(data.username);
                setEmail(data.email);
                setSalary(data.salary);

                // epi
                setAdults(String(data.adults));
                setChildren(String(data.children));
                setHousingSpend(data.housing_spend ?? "");
                setUtilitiesSpend(data.utilities_spend ?? "");
                setGrocerySpend(data.food_spend ?? "");
                setTransportSpend(data.transportation_spend ?? "");
                setHealthcareSpend(data.healthcare_spend ?? "");
                setChildcareSpend(data.childcare_spend ?? "");
                setOtherSpend(data.other_spend ?? "");


                if (data.city) {
                    setSelectedCity(data.city);
                    setQuery(`${data.city.name}, ${data.city.state}`);
                }
            } catch (error) {
                console.error(error);
                setError("Couldn't connect to the backend.");
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [token]);

    const filteredCities = cities
        .filter((city) => {
            const search = query.toLowerCase().replace(/,/g, "").trim();
            const full = `${city.name} ${city.state}`.toLowerCase();

            return full.startsWith(search);
        })
        .slice(0, 10);

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedCity) {
            setError("Please select a city from the search results.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/accounts/profile/`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Token ${token}`,
                    },
                    body: JSON.stringify({
                        username,
                        email,
                        first_name: firstName,
                        last_name: lastName,
                        city_id: selectedCity.id,
                        salary,
                        adults,
                        children,
                        housing_spend: housingSpend,
                        utilities_spend: utilitiesSpend,
                        food_spend: grocerySpend,
                        transportation_spend: transportSpend,
                        healthcare_spend: healthcareSpend,
                        childcare_spend: childcareSpend,
                        other_spend: otherSpend,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || data.detail || "Couldn't save your profile.");
                return;
            }

            localStorage.setItem("username", username.trim());
            setDisplayName(username.trim());
            setSuccess("Profile updated successfully.");
        } catch (error) {
            console.error(error);
            setError("Couldn't connect to the backend.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="min-h-screen bg-bg px-6 py-12">
                <div className="mx-auto max-w-3xl text-center">
                    <p className="text-text-secondary">
                        Loading your profile...
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className=" bg-bg px-6 py-12">
            <section className="mx-auto max-w-7xl">
                <div className="mb-10">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">Your account</p>
                    <p className="text-text-secondary">Manage your account and cost-of-living information.</p>
                </div>

                {error && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-danger">{error}</p>}
                {success && <p className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-success">{success}</p>}

                <form onSubmit={handleSubmit} className="grid gap-10 md:grid-cols-[220px_minmax(0,1fr)] md:gap-12">

                    {/* Summary */}
                    <aside className="h-fit md:border-r md:border-border md:pr-10">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/15 text-lg font-medium text-secondary">
                            {(firstName[0] || "") + (lastName[0] || "")}
                        </div>

                        <p className="font-medium">{username}</p>
                        <p className="mb-6 text-sm text-tex
                        t-secondary">{email}</p>

                        <div className="grid gap-4">
                            <div>
                                <p className="text-xs text-text-secondary">Current city</p>
                                <p className="text-sm">
                                    {selectedCity ? `${selectedCity.name}, ${selectedCity.state}` : "Not set"}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary">Salary</p>
                                <p className="text-sm">
                                    {salary ? `$${Number(salary).toLocaleString()}` : "Not set"}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary">Household</p>
                                <p className="text-sm">
                                    {adults} {adults === "1" ? "adult" : "adults"}, {children}{" "}
                                    {children === "1" ? "child" : "children"}
                                </p>
                            </div>
                        </div>
                    </aside>

                    {/* Form */}
                    <div>

                        {/* Account -- maybe add a reset password in here?*/}
                        <section className="pb-8">
                            <h2 className="mb-5">Account Details</h2>

                            <div className="mb-5 grid gap-5 sm:grid-cols-2">
                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    First name
                                    <input
                                        type="text"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    />
                                </label>

                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Last name
                                    <input
                                        type="text"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    />
                                </label>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Username
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    />
                                </label>

                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Email
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    />
                                </label>
                            </div>
                        </section>

                        {/* Preferences + Spending side by side */}
                        <section className="border-t border-border py-10">
                            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-12">

                                {/* Preferences */}
                                <div>
                                    <h2 className="mb-1">Preferences</h2>
                                    <p className="mb-5 text-sm text-text-secondary">
                                        Used to personalize your comparisons.
                                    </p>

                                    <div className="mb-6 grid gap-5 sm:grid-cols-2">
                                        <label className="grid gap-2 text-sm font-medium text-text-primary">
                                            Current City
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={query}
                                                    onChange={(e) => {
                                                        setQuery(e.target.value);
                                                        setSelectedCity(null);
                                                    }}
                                                    placeholder="Enter your city"
                                                    required
                                                    className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary placeholder:text-text-secondary"
                                                />

                                                {query && !selectedCity && (
                                                    <div className="absolute top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-border bg-white shadow-lg">
                                                        {filteredCities.length > 0 ? (
                                                            filteredCities.map((city) => (
                                                                <button
                                                                    type="button"
                                                                    key={city.id}
                                                                    onClick={() => {
                                                                        setSelectedCity(city);
                                                                        setQuery(`${city.name}, ${city.state}`);
                                                                    }}
                                                                    className="block w-full cursor-pointer px-4 py-3 text-left text-base text-text-primary hover:bg-bg"
                                                                >
                                                                    {city.name}, {city.state}
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <div className="px-4 py-3 text-sm text-text-secondary">
                                                                No cities matching that search
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </label>

                                        <label className="grid gap-2 text-sm font-medium text-text-primary">
                                            Annual Household Salary
                                            <div className="relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">$</span>
                                                <input
                                                    type="number"
                                                    value={salary}
                                                    onChange={(e) => setSalary(e.target.value)}
                                                    min="0"
                                                    required
                                                    className="w-full appearance-none rounded-xl border border-border bg-bg p-3 pl-8 text-base text-text-primary [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                                />
                                            </div>
                                        </label>
                                    </div>

                                    <div className="grid gap-4">
                                        <div className="flex items-center gap-5">
                                            <span className="w-20 shrink-0 text-sm font-medium text-text-primary">Adults</span>
                                            <div className="flex gap-2">
                                                {["1", "2"].map((n) => (
                                                    <button
                                                        key={n}
                                                        type="button"
                                                        onClick={() => setAdults(n)}
                                                        className={`h-10 w-12 rounded-xl border text-base font-medium cursor-pointer transition ease-in-out duration-300 ${
                                                            adults === n
                                                                ? "border-secondary bg-secondary text-white"
                                                                : "border-border bg-white text-text-primary hover:border-secondary hover:bg-bg"
                                                        }`}
                                                    >
                                                        {n}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-5">
                                            <span className="w-20 shrink-0 text-sm font-medium text-text-primary">Children</span>
                                            <div className="flex gap-2">
                                                {["0", "1", "2", "3", "4"].map((n) => (
                                                    <button
                                                        key={n}
                                                        type="button"
                                                        onClick={() => setChildren(n)}
                                                        className={`h-10 w-12 rounded-xl border text-base font-medium cursor-pointer transition ease-in-out duration-300 ${
                                                            children === n
                                                                ? "border-secondary bg-secondary text-white"
                                                                : "border-border bg-white text-text-primary hover:border-secondary hover:bg-bg"
                                                        }`}
                                                    >
                                                        {n}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>




                                {/* Spending habits */}
                                <div className="lg:border-l lg:border-border lg:pl-12">
                                    <h2 className="mb-1">Monthly Spending</h2>
                                    <p className="mb-5 text-sm text-text-secondary">
                                        Roughly what you spend now. Optional.
                                    </p>

                                    <div className="grid gap-4">
                                        <MoneyInput
                                            label="Housing"
                                            value={housingSpend}
                                            onChange={setHousingSpend}
                                            placeholder="1200"
                                        />
                                        <MoneyInput
                                            label="Utilities"
                                            value={utilitiesSpend}
                                            onChange={setUtilitiesSpend}
                                            placeholder="600"
                                        />
                                        <MoneyInput
                                            label="Food and groceries"
                                            value={grocerySpend}
                                            onChange={setGrocerySpend}
                                            placeholder="600"
                                        />
                                        <MoneyInput
                                            label="Transportation"
                                            value={transportSpend}
                                            onChange={setTransportSpend}
                                            placeholder="450"
                                        />
                                        <MoneyInput
                                            label="Healthcare"
                                            value={healthcareSpend}
                                            onChange={setHealthcareSpend}
                                            placeholder="400"
                                        />
                                        <MoneyInput
                                            label="Childcare"
                                            value={childcareSpend}
                                            onChange={setChildcareSpend}
                                            placeholder="1200"
                                        />
                                        <MoneyInput
                                            label="Everything else"
                                            value={otherSpend}
                                            onChange={setOtherSpend}
                                            placeholder="400"
                                        />
                                    </div>
                                </div>

                            </div>
                        </section>

                        <div className="flex justify-end border-t border-border pt-6">
                            <button type="submit" disabled={saving} className="btn px-6">
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </form>
            </section>
        </main>
    );
}

export default ProfilePage;