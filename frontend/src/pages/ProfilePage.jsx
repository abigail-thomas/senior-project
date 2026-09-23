import { useEffect, useState } from "react";

function ProfilePage({ setDisplayName }) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");

    const [query, setQuery] = useState("");
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);

    const [salary, setSalary] = useState("");

    // EPI needs dis
    const [adults, setAdults] = useState("1");
    const [children, setChildren] = useState("0");


    const [eatingOut, setEatingOut] = useState("");
    const [transportation, setTransportation] = useState("");
    const [entertainment, setEntertainment] = useState("");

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
                    "http://127.0.0.1:8000/api/cities/"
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
                    "http://127.0.0.1:8000/api/accounts/profile/",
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

                setUsername(data.username);
                setEmail(data.email);
                setSalary(data.salary);

                // epi
                setAdults(String(data.adults));
                setChildren(String(data.children));

                setEatingOut(data.eating_out);
                setTransportation(data.transportation);
                setEntertainment(data.entertainment);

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
                "http://127.0.0.1:8000/api/accounts/profile/",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Token ${token}`,
                    },
                    body: JSON.stringify({
                        username,
                        email,
                        city_id: selectedCity.id,
                        salary,
                        adults,
                        children,
                        eating_out: eatingOut,
                        transportation,
                        entertainment,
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
        <main className="min-h-screen bg-bg px-6 py-12 font-gabarito">
            <section className="mx-auto max-w-5xl">
                <div className="mb-8">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">Your account</p>
                    <p className="text-text-secondary">Manage your account and cost-of-living information.</p>
                </div>

                {error && <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-danger">{error}</p>}
                {success && <p className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-success">{success}</p>}

                <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-[240px_minmax(0,1fr)]">

                    {/* Summary card */}
                    <aside className="h-fit rounded-xl border border-border bg-white p-5">
                        {/* TODO: show initials here once we collect first and last names */}
                        <div className="mb-4 h-12 w-12 rounded-full bg-secondary/15" />

                        <p className="text-medium">Full Name Here</p>

                        <p className="text-sm">{username}</p>
                        <p className="mb-4 text-sm text-text-secondary">{email}</p>

                        <div className="grid gap-3 border-t border-border pt-4">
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

                    {/* Form column */}
                    <div className="grid gap-6">

                        {/* Account */}
                        <section className="rounded-xl border border-border bg-white p-6">
                            <h2 className="mb-4">Account</h2>

                            <div className="grid gap-4 sm:grid-cols-2">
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

                        {/* Cost of living */}
                        <section className="rounded-xl border border-border bg-white p-6">
                            <h2 className="mb-1">Cost of Living</h2>
                            <p className="mb-4 text-sm text-text-secondary">
                                Used to personalize your comparisons.
                            </p>

                            <div className="mb-4 grid gap-4 sm:grid-cols-2">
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
                                    Annual Salary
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

                            <div className="grid gap-3">
                                <div className="flex items-center gap-4">
                                    <span className="w-20 shrink-0 text-sm font-medium text-text-primary">Adults</span>
                                    <div className="flex gap-2">
                                        {["1", "2"].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setAdults(n)}
                                                className={`h-10 w-12 btn cursor-pointer  ${
                                                    adults === n ? "bg-secondary!" : "bg-primary!"
                                                }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="w-20 shrink-0 text-sm font-medium text-text-primary">Children</span>
                                    <div className="flex gap-2">
                                        {["0", "1", "2", "3", "4"].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setChildren(n)}
                                                className={`h-10 w-12 btn cursor-pointer ${
                                                    children === n ? "bg-secondary!" : "bg-primary!"
                                                }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Spending habits */}
                        <section className="rounded-xl border border-border bg-white p-6">
                            <h2 className="mb-4">Spending Habits</h2>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Eating out
                                    <select
                                        value={eatingOut}
                                        onChange={(e) => setEatingOut(e.target.value)}
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    >
                                        <option value="">Select</option>
                                        <option value="never">Never</option>
                                        <option value="sometimes">Sometimes</option>
                                        <option value="daily">Daily</option>
                                    </select>
                                </label>

                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Public transit
                                    <select
                                        value={transportation}
                                        onChange={(e) => setTransportation(e.target.value)}
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    >
                                        <option value="">Select</option>
                                        <option value="never">Never</option>
                                        <option value="sometimes">Sometimes</option>
                                        <option value="daily">Daily</option>
                                    </select>
                                </label>

                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Entertainment
                                    <select
                                        value={entertainment}
                                        onChange={(e) => setEntertainment(e.target.value)}
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary"
                                    >
                                        <option value="">Select</option>
                                        <option value="never">Never</option>
                                        <option value="sometimes">Sometimes</option>
                                        <option value="daily">Daily</option>
                                    </select>
                                </label>
                            </div>
                        </section>

                        <div className="flex justify-end">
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