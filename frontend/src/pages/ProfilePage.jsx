import CitySearchResult from "../components/CitySearchResult";
import { useEffect, useState } from "react";
import {
    UserRound,
    MapPin,
    Wallet,
    LockKeyhole,
    Eye,
    EyeOff,
} from "lucide-react";
import MoneyInput from "../components/MoneyInput.jsx";
import { API_BASE_URL } from "../utils/api.js";

const spendingFields = [
    ["housing_spend", "Housing", "e.g. 1500"],
    ["utilities_spend", "Utilities", "e.g. 200"],
    ["food_spend", "Food", "e.g. 500"],
    ["transportation_spend", "Transportation", "e.g. 300"],
    ["healthcare_spend", "Healthcare", "e.g. 200"],
    ["childcare_spend", "Childcare", "e.g. 0"],
    ["other_spend", "Other", "e.g. 250"],
];
const cardClass = "rounded-xl border border-border bg-white p-6";
const labelClass = "grid gap-2 text-sm font-medium text-text-primary";
const inputClass = "min-h-11 w-full rounded-xl border border-border bg-bg p-3 text-text-primary";

function ProfilePage({ setDisplayName }) {
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        username: "",
        email: "",
        salary: "",
        adults: "1",
        children: "0",
        housing_spend: "",
        utilities_spend: "",
        food_spend: "",
        transportation_spend: "",
        healthcare_spend: "",
        childcare_spend: "",
        other_spend: "",
    });

    const [query, setQuery] = useState("");
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);
    const [citiesError, setCitiesError] = useState("");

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
    // Household and spending values are stored in form above.

    const [loading, setLoading] = useState(true);
    const [profileLoaded, setProfileLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [passwords, setPasswords] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });

    const [showPasswords, setShowPasswords] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");

    const token = localStorage.getItem("authToken");

    function updateField(name, value) {
        setForm(previous => ({ ...previous, [name]: value }));
        setSuccess("");
    }

    function updatePassword(name, value) {
        setPasswords(previous => ({ ...previous, [name]: value }));
        setPasswordError("");
        setPasswordSuccess("");
    }

    // Load cities for the city search
    useEffect(() => {
        let active = true;

        async function loadCities() {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/cities/`
                );

                if (!response.ok) {
                    throw new Error("Couldn't load cities.");
                }

                const data = await response.json();
                if (active) setCities(data);
            } catch (error) {
                console.error(error);

                if (active) {
                    setCitiesError(
                        "City search is unavailable. Refresh to try again."
                    );
                }
            }
        }

        loadCities();

        return () => {
            active = false;
        };
    }, []);

    // Load the user's profile
    useEffect(() => {
        let active = true;

        async function loadProfile() {
            setLoading(true);
            setProfileLoaded(false);
            setError("");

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
                    throw new Error(
                        data.error ||
                        data.detail ||
                        "Couldn't load your profile."
                    );
                }

                if (!active) return;

                // epi
                setForm({
                    first_name: data.first_name ?? "",
                    last_name: data.last_name ?? "",
                    username: data.username ?? "",
                    email: data.email ?? "",
                    salary: data.salary ?? "",
                    adults: String(data.adults ?? 1),
                    children: String(data.children ?? 0),
                    ...Object.fromEntries(
                        spendingFields.map(([name]) => [
                            name,
                            data[name] ?? "",
                        ])
                    ),
                });

                setSelectedCity(data.city ?? null);
                setQuery(
                    data.city ? `${data.city.name}, ${data.city.state}` : ""
                );
                setProfileLoaded(true);
            } catch (error) {
                console.error(error);

                if (active) {
                    setError(error.message || "Couldn't load your profile.");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, [token]);

    const filteredCities = cities
        .filter(city => {
            const search = query.toLowerCase().replace(/,/g, "").trim();

            return `${city.name} ${city.state}`
                .toLowerCase()
                .startsWith(search);
        })
        .slice(0, 10);

    async function handleSubmit(event) {
        event.preventDefault();

        if (saving || !profileLoaded) return;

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
                        username: form.username,
                        email: form.email,
                        first_name: form.first_name,
                        last_name: form.last_name,
                        city_id: selectedCity.id,
                        salary: form.salary,
                        adults: form.adults,
                        children: form.children,
                        housing_spend: form.housing_spend,
                        utilities_spend: form.utilities_spend,
                        food_spend: form.food_spend,
                        transportation_spend: form.transportation_spend,
                        healthcare_spend: form.healthcare_spend,
                        childcare_spend: form.childcare_spend,
                        other_spend: form.other_spend,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.detail ||
                    "Couldn't save your profile."
                );
            }

            localStorage.setItem("username", form.username.trim());
            setDisplayName(form.first_name.trim() || form.username.trim());
            setSuccess("Profile updated successfully.");
        } catch (error) {
            console.error(error);
            setError(error.message || "Couldn't save your profile.");
        } finally {
            setSaving(false);
        }
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();

        if (passwordSaving) return;

        setPasswordError("");
        setPasswordSuccess("");

        if (passwords.new_password !== passwords.confirm_password) {
            setPasswordError("Your new passwords do not match.");
            return;
        }

        setPasswordSaving(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/accounts/change-password/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Token ${token}`,
                },
                body: JSON.stringify(passwords),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    Array.isArray(data.details)
                        ? data.details.join(" ")
                        : data.error ||
                          data.detail ||
                          "Couldn't change your password."
                );
            }

            setPasswords({
                current_password: "",
                new_password: "",
                confirm_password: "",
            });
            setShowPasswords(false);
            setPasswordSuccess("Password changed successfully.");
        } catch (error) {
            console.error(error);
            setPasswordError(
                error.message || "Couldn't change your password."
            );
        } finally {
            setPasswordSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="bg-bg px-6 py-12">
                <p role="status" className="text-center">
                    Loading your profile...
                </p>
            </main>
        );
    }

    if (!profileLoaded) {
        return (
            <main className="bg-bg px-6 py-12">
                <p role="alert" className="mx-auto max-w-3xl text-danger!">
                    {error}
                </p>
            </main>
        );
    }

    const initials =
        (form.first_name[0] || "") + (form.last_name[0] || "");

    return (
        <main className="bg-bg px-4 py-8 sm:px-6 sm:py-12 min-h-screen">
            <div className="mx-auto max-w-5xl">
                <header className="mb-8">
                    <p className="mb-2 text-xs! font-semibold uppercase tracking-widest text-primary!">
                        Your account
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h1 className="text-3xl! sm:text-4xl!">My Profile</h1>

                        <button
                            form="profile-form"
                            type="submit"
                            disabled={saving}
                            className="btn min-h-11 shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>

                    <p className="mt-2">
                        Manage your account and personalize your comparisons.
                    </p>

                    <div aria-live="polite">
                        {error && (
                            <p role="alert" className="mt-3 text-sm text-danger!">
                                {error}
                            </p>
                        )}
                        {success && (
                            <p role="status" className="mt-3 text-sm text-success!">
                                {success}
                            </p>
                        )}
                    </div>
                </header>

                {/* Form */}
                <form id="profile-form" onSubmit={handleSubmit} />

                {/* Preferences + Spending side by side */}
                <div className="grid items-stretch gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)]">
                    <div className="min-w-0 space-y-6">
                        {/* Summary */}
                        <aside className={cardClass}>
                            <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-md font-light text-secondary">
                                    {initials}
                                </div>

                                <div className="min-w-0">
                                    <p className="break-words text-lg! font-semibold text-text-primary!">
                                        {form.username}
                                    </p>
                                    <p className="mt-1 break-words text-sm">
                                        {form.email}
                                    </p>
                                </div>
                            </div>

                            <dl className="mt-5 grid gap-4 border-t pt-5 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-text-secondary">
                                        Current city
                                    </dt>
                                    <dd className="mt-1 font-medium text-text-primary">
                                        {selectedCity
                                            ? `${selectedCity.name}, ${selectedCity.state}`
                                            : "Not set"}
                                    </dd>
                                </div>

                                <div>
                                    <dt className="text-text-secondary">
                                        Annual income
                                    </dt>
                                    <dd className="mt-1 font-medium text-text-primary">
                                        {form.salary !== ""
                                            ? `$${Number(form.salary).toLocaleString()}`
                                            : "Not set"}
                                    </dd>
                                </div>
                            </dl>
                        </aside>

                        {/* Account -- maybe add a reset password in here?*/}
                        <section className={cardClass}>
                            <div className="mb-5 flex items-center gap-3">
                                <UserRound
                                    className="h-5 w-5 text-primary"
                                    aria-hidden="true"
                                />
                                <h2 className="text-xl!">Account Details</h2>
                            </div>

                            <fieldset disabled={saving} className="min-w-0">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {[
                                        ["first_name", "First name", "text", "given-name"],
                                        ["last_name", "Last name", "text", "family-name"],
                                        ["username", "Username", "text", "username"],
                                        ["email", "Email", "email", "email"],
                                    ].map(([name, label, type, autoComplete]) => (
                                        <label key={name} className={labelClass}>
                                            {label}
                                            <input
                                                form="profile-form"
                                                type={type}
                                                autoComplete={autoComplete}
                                                value={form[name]}
                                                onChange={event =>
                                                    updateField(
                                                        name,
                                                        event.target.value
                                                    )
                                                }
                                                required={
                                                    name === "username" ||
                                                    name === "email"
                                                }
                                                className={inputClass}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        </section>

                        {/* Preferences */}
                        <section className={cardClass}>
                            <div className="mb-2 flex items-center gap-3">
                                <MapPin
                                    className="h-5 w-5 text-primary"
                                    aria-hidden="true"
                                />
                                <h2 className="text-xl!">Preferences</h2>
                            </div>

                            <p className="mb-5 text-sm">
                                Used to personalize your comparisons.
                            </p>

                            <fieldset disabled={saving} className="min-w-0">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="min-w-0">
                                        <label
                                            htmlFor="profile-city"
                                            className="mb-2 block text-sm font-medium text-text-primary"
                                        >
                                            Current city
                                        </label>

                                        <div className="relative">
                                            <input
                                                form="profile-form"
                                                id="profile-city"
                                                type="text"
                                                value={query}
                                                onChange={event => {
                                                    setQuery(event.target.value);
                                                    setSelectedCity(null);
                                                    setSuccess("");
                                                }}
                                                placeholder="Enter your city"
                                                autoComplete="off"
                                                required
                                                className={inputClass}
                                            />

                                            {query && !selectedCity && (
                                                <div className="absolute top-full z-50 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border bg-card shadow-lg">
                                                    {filteredCities.length > 0 ? (
                                                        filteredCities.map(city => (
                                                            <button
                                                                type="button"
                                                                key={city.id}
                                                                onClick={() => {
                                                                    setSelectedCity(city);
                                                                    setQuery(
                                                                        `${city.name}, ${city.state}`
                                                                    );
                                                                }}
                                                                className="block w-full cursor-pointer px-4 py-3 text-left text-sm text-text-primary hover:bg-bg "
                                                            >
                                                                <CitySearchResult city={city} />
                                                            </button>
                                                        ))
                                                    ) : (
                                                        <p className="px-4 py-3 text-sm">
                                                            {citiesError ||
                                                                "No cities matching that search"}
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <label className={labelClass}>
                                        Annual household salary
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                                                $
                                            </span>
                                            <input
                                                form="profile-form"
                                                type="number"
                                                value={form.salary}
                                                onChange={event =>
                                                    updateField(
                                                        "salary",
                                                        event.target.value
                                                    )
                                                }
                                                min="0"
                                                max="9999999999.99"
                                                step="0.01"
                                                required
                                                className={`${inputClass} pl-8`}
                                            />
                                        </div>
                                    </label>
                                </div>

                                {citiesError && (
                                    <p
                                        role="alert"
                                        className="mt-3 text-sm text-danger!"
                                    >
                                        {citiesError}
                                    </p>
                                )}

                                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                    {[
                                        ["adults", "Adults", ["1", "2"]],
                                        ["children", "Children", ["0", "1", "2", "3", "4"]],
                                    ].map(([name, label, options]) => (
                                        <fieldset key={name} className="min-w-0">
                                            <legend className="mb-2 text-sm font-medium text-text-primary">
                                                {label}
                                            </legend>

                                            <div className="flex flex-wrap gap-2">
                                                {options.map(number => (
                                                    <button
                                                        key={number}
                                                        type="button"
                                                        aria-pressed={
                                                            form[name] === number
                                                        }
                                                        onClick={() =>
                                                            updateField(name, number)
                                                        }
                                                        className={`h-11 w-10 cursor-pointer rounded-xl border text-sm font-medium transition  ${
                                                            form[name] === number
                                                                ? "border-primary bg-primary text-white"
                                                                : "bg-card text-text-primary hover:border-primary hover:bg-primary/5"
                                                        }`}
                                                    >
                                                        {number}
                                                    </button>
                                                ))}
                                            </div>
                                        </fieldset>
                                    ))}
                                </div>
                            </fieldset>
                        </section>

                    </div>

                    {/* Spending habits */}
                    <section className={`${cardClass} min-w-0`}>
                        <div className="mb-2 flex items-center gap-3">
                            <Wallet
                                className="h-5 w-5 shrink-0 text-primary"
                                aria-hidden="true"
                            />
                            <h2 className="text-xl!">Monthly Spending</h2>
                        </div>

                        <p className="mb-5 text-sm">
                            Roughly what you spend now. Optional.
                        </p>

                        <fieldset disabled={saving} className="min-w-0">
                            <div className="grid gap-4">
                                {spendingFields.map(
                                    ([name, label, placeholder]) => (
                                        <MoneyInput
                                            key={name}
                                            label={label}
                                            value={form[name]}
                                            onChange={value =>
                                                updateField(name, value)
                                            }
                                            placeholder={placeholder}
                                        />
                                    )
                                )}
                            </div>
                        </fieldset>
                    </section>

                    <form
                        onSubmit={handlePasswordSubmit}
                        className={`${cardClass} min-w-0 md:col-span-2`}
                    >
                        <div className="mb-2 flex items-center gap-3">
                            <LockKeyhole
                                className="h-5 w-5 text-primary"
                                aria-hidden="true"
                            />
                            <h2 className="text-xl!">Change Password</h2>
                        </div>

                        <p className="mb-5 text-sm">
                            Enter your current password to choose a new one.
                        </p>

                        <fieldset
                            disabled={passwordSaving}
                            className="min-w-0 space-y-4"
                        >
                            <div className="grid gap-4 md:grid-cols-3">
                                {[
                                    ["current_password", "Current password", "current-password"],
                                    ["new_password", "New password", "new-password"],
                                    ["confirm_password", "Confirm new password", "new-password"],
                                ].map(([name, label, autoComplete]) => (
                                    <label key={name} className={labelClass}>
                                        {label}
                                        <input
                                            type={
                                                showPasswords
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete={autoComplete}
                                            value={passwords[name]}
                                            onChange={event =>
                                                updatePassword(
                                                    name,
                                                    event.target.value
                                                )
                                            }
                                            required
                                            className={inputClass}
                                        />
                                    </label>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPasswords(value => !value)
                                }
                                aria-pressed={showPasswords}
                                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-sm text-primary "
                            >
                                {showPasswords ? (
                                    <EyeOff size={17} aria-hidden="true" />
                                ) : (
                                    <Eye size={17} aria-hidden="true" />
                                )}
                                {showPasswords
                                    ? "Hide passwords"
                                    : "Show passwords"}
                            </button>

                            <p className="text-xs!">
                                Use at least 8 characters. Avoid common passwords,
                                personal information, and passwords made entirely
                                of numbers.
                            </p>
                        </fieldset>

                        <div className="mt-5 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                            <div aria-live="polite">
                                {passwordError && (
                                    <p role="alert" className="text-sm text-danger!">
                                        {passwordError}
                                    </p>
                                )}
                                {passwordSuccess && (
                                    <p role="status" className="text-sm text-success!">
                                        {passwordSuccess}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={passwordSaving}
                                className="btn min-h-11 shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {passwordSaving
                                    ? "Updating..."
                                    : "Update Password"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </main>
    );
}

export default ProfilePage;