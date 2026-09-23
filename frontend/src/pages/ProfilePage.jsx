import { useEffect, useState } from "react";

function ProfilePage({ setDisplayName }) {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");

    const [query, setQuery] = useState("");
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);

    const [salary, setSalary] = useState("");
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
            <section className="mx-auto max-w-3xl">
                <div className="mb-8">
                    <p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">
                        Your account
                    </p>

                    <h1 className="mb-2">
                        Your Profile
                    </h1>

                    <p className="text-text-secondary">
                        Manage your account and cost-of-living information.
                    </p>
                </div>

                {error && (
                    <p className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-danger">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="mb-6 rounded-xl bg-green-50 p-4 text-sm text-success">
                        {success}
                    </p>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="grid gap-8"
                >
                    {/* Account Information */}
                    <section className="rounded-xl border border-border bg-white p-6">
                        <h2 className="mb-2">
                            Account Information
                        </h2>

                        <p className="mb-6 text-sm text-text-secondary">
                            Update the information associated with your account.
                        </p>

                        <div className="grid gap-6">
                            <label className="grid gap-2 text-sm font-medium text-text-primary">
                                Username

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    required
                                    className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary shadow-sm focus:border-primary focus:ring-2 focus:ring-secondary/30"
                                />
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-text-primary">
                                Email

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    required
                                    className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary shadow-sm focus:border-primary focus:ring-2 focus:ring-secondary/30"
                                />
                            </label>
                        </div>
                    </section>

                    {/* Cost of Living Information */}
                    <section className="rounded-xl border border-border bg-white p-6">
                        <h2 className="mb-2">
                            Cost of Living Information
                        </h2>

                        <p className="mb-6 text-sm text-text-secondary">
                            This information is used to personalize your
                            cost-of-living comparisons.
                        </p>

                        <div className="grid gap-6">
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
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary shadow-sm placeholder:text-text-secondary focus:border-primary focus:ring-2 focus:ring-secondary/30"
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
                                                            setQuery(
                                                                `${city.name}, ${city.state}`
                                                            );
                                                        }}
                                                        className="block w-full cursor-pointer px-4 py-3 text-left text-base text-text-primary hover:bg-bg"
                                                    >
                                                        {city.name}, {city.state}
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="px-4 py-3 text-sm text-text-secondary">
                                                    No cities matching that
                                                    search
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-text-primary">
                                Annual Salary

                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                                        $
                                    </span>

                                    <input
                                        type="number"
                                        value={salary}
                                        onChange={(e) =>
                                            setSalary(e.target.value)
                                        }
                                        min="0"
                                        required
                                        className="w-full appearance-none rounded-xl border border-border bg-bg p-3 pl-8 text-base text-text-primary shadow-sm focus:border-primary focus:ring-2 focus:ring-secondary/30 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    />
                                </div>
                            </label>
                        </div>
                    </section>

                    {/* Spending Habits */}
                    <section className="rounded-xl border border-border bg-white p-6">
                        <h2 className="mb-2">
                            Spending Habits
                        </h2>

                        <p className="mb-6 text-sm text-text-secondary">
                            Update your spending habits to help personalize
                            future comparisons.
                        </p>

                        <div className="grid gap-6">
                            <label className="grid gap-2 text-sm font-medium text-text-primary">
                                How often do you eat out?

                                <select
                                    value={eatingOut}
                                    onChange={(e) =>
                                        setEatingOut(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary shadow-sm focus:border-primary focus:ring-2 focus:ring-secondary/30"
                                >
                                    <option value="">
                                        Select an option
                                    </option>
                                    <option value="never">Never</option>
                                    <option value="sometimes">Sometimes</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-text-primary">
                                How often do you use public transportation?

                                <select
                                    value={transportation}
                                    onChange={(e) =>
                                        setTransportation(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary shadow-sm focus:border-primary focus:ring-2 focus:ring-secondary/30"
                                >
                                    <option value="">
                                        Select an option
                                    </option>
                                    <option value="never">Never</option>
                                    <option value="sometimes">Sometimes</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-text-primary">
                                How often do you spend money on entertainment?

                                <select
                                    value={entertainment}
                                    onChange={(e) =>
                                        setEntertainment(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary shadow-sm focus:border-primary focus:ring-2 focus:ring-secondary/30"
                                >
                                    <option value="">
                                        Select an option
                                    </option>
                                    <option value="never">Never</option>
                                    <option value="sometimes">Sometimes</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </label>
                        </div>
                    </section>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn px-6"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </section>
        </main>
    );
}

export default ProfilePage;