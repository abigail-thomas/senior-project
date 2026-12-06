import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import MoneyInput from "../components/MoneyInput.jsx";
import { API_BASE_URL } from "../utils/api.js";

// Basic client-side password checks that mirror Django's default
// AUTH_PASSWORD_VALIDATORS as closely as is practical in the browser.
function getPasswordError(password, username) {
    if (password.length < 8) {
        return "Password must be at least 8 characters long.";
    }

    if (/^\d+$/.test(password)) {
        return "Password can't be entirely numeric.";
    }

    if (username && password.toLowerCase().includes(username.toLowerCase())) {
        return "Password is too similar to your username.";
    }

    return "";
}

function SignUpPage({ setIsAuthenticated, setDisplayName }) {
    // Current step
    const [step, setStep] = useState(1);

    // Account information
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");


    // User information
    const [query, setQuery] = useState("");
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);
    const [salary, setSalary] = useState("");

    // for the EPI data - users can change this later in profile
    const [adults, setAdults] = useState("");
    const [children, setChildren] = useState("");
    const [housingSpend, setHousingSpend] = useState("");
    const [utilitiesSpend, setUtilitiesSpend] = useState("");
    const [foodSpend, setFoodSpend] = useState("");
    const [transportSpend, setTransportSpend] = useState("");
    const [healthcareSpend, setHealthcareSpend] = useState("");
    const [childcareSpend, setChildcareSpend] = useState("");
    const [otherSpend, setOtherSpend] = useState("");

    const [validatingAccount, setValidatingAccount] = useState(false);
    const [error, setError] = useState("");
    const [citiesError, setCitiesError] = useState("");
    const navigate = useNavigate();

    // Get cities from the backend
    useEffect(() => {
        async function loadCities() {
            try {
                const res = await fetch(`${API_BASE_URL}/api/cities/`);

                const data = await res.json();

                if (!res.ok) {
                    setCitiesError("Couldn't load cities.");
                    return;
                }

                setCities(data);
            } catch (e) {
                console.error(e);
                setCitiesError("Couldn't connect to backend.");
            }
        }

        loadCities();
    }, []);

    // Filter cities based on what the user types
    const filteredCities = cities
        .filter((city) => {
            const search = query.toLowerCase().replace(/,/g, "").trim();
            const full = `${city.name} ${city.state}`.toLowerCase();

            return full.startsWith(search);
        })
        .slice(0, 10);

    const account = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
    };

    // Move to the next step
    async function handleNext(event) {
        event.preventDefault();
        setError("");

        if (step === 1) {
            if (validatingAccount) return;

            if (!account.first_name || !account.last_name || !account.username || !account.email) {
                setError("Please fill in all account fields.");
                return;
            }

            if (password !== confirmPassword) {
                setError("Passwords do not match.");
                return;
            }

            const passwordError = getPasswordError(password, account.username);

            if (passwordError) {
                setError(passwordError);
                return;
            }

            setValidatingAccount(true);
            try {
                const response = await fetch(`${API_BASE_URL}/api/accounts/register/?validate_account=1`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(account),
                });

                if (response.status !== 204) {
                    const data = await response.json();
                    const details = Array.isArray(data.details) ? ` ${data.details.join(" ")}` : "";
                    setError(data.error ? `${data.error}${details}` : "Could not validate your account details.");
                    return;
                }
            } catch (e) {
                console.error(e);
                setError("Could not connect to the backend server.");
                return;
            } finally {
                setValidatingAccount(false);
            }
        }

        // Step 2 validation
        if (step === 2) {
            if (!selectedCity) {
                setError("Please select a city from the search results.");
                return;
            }

            if (!salary) {
                setError("Please enter your annual salary.");
                return;
            }

            if (!adults || !children) {
                setError("Please select your household size.");
                return;
            }
        }

        setStep(step + 1);
    }

    // Go back one step
    function handleBack() {
        setError("");
        setStep(step - 1);
    }

    // Register the user
    async function handleSubmit(event, skipSpending = false) {
        event.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            setStep(1);
            return;
        }

        if (!selectedCity) {
            setError("Please select a city.");
            return;
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/accounts/register/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        ...account,
                        city_id: selectedCity.id,
                        salary,
                        adults,
                        children,
                        housing_spend: skipSpending ? "" : housingSpend,
                        utilities_spend: skipSpending ? "" : utilitiesSpend,
                        food_spend: skipSpending ? "" : foodSpend,
                        transportation_spend: skipSpending ? "" : transportSpend,
                        healthcare_spend: skipSpending ? "" : healthcareSpend,
                        childcare_spend: skipSpending ? "" : childcareSpend,
                        other_spend: skipSpending ? "" : otherSpend,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                const message = data.details
                    ? `${data.error} ${data.details.join(" ")}`
                    : data.error || "Registration failed.";

                if (data.step === "account") setStep(1);
                setError(message);
                return;
            }

            localStorage.setItem("authToken", data.token);
            localStorage.setItem("username", data.username);
            setDisplayName(data.username);
            setIsAuthenticated(true);

            navigate("/");
        } catch (e) {
            console.error(e);
            setError("Could not connect to the backend server.");
        }
    }

    // the three steps, used to build the stepper
    const steps = [
        { number: 1, label: "Account" },
        { number: 2, label: "About You" },
        { number: 3, label: "Spending" },
    ];

    return (
        <main className="min-h-screen bg-bg px-4 py-8 font-gabarito sm:px-6 sm:py-16">
            <section className="mx-auto max-w-2xl rounded-xl bg-white p-4 shadow-sm sm:p-10">

                {/* Stepper */}
                <ul className="mb-10 flex flex-row gap-x-2">
                    {steps.map((s) => (
                        <li
                            key={s.number}
                            className={`group ${
                                step === s.number ? "flex" : "hidden sm:flex"
                            } shrink basis-0 flex-1 items-center gap-2`}
                        >
                            <div className="inline-flex shrink-0 min-h-7 items-center justify-center align-middle text-xs">
                                <span
                                    className={`flex size-7 shrink-0 items-center justify-center rounded-full font-medium ${
                                        step >= s.number
                                            ? "bg-primary text-white"
                                            : "bg-bg text-text-secondary"
                                    }`}
                                >
                                    {s.number}
                                </span>

                                    <span className="ms-2 block text-sm font-medium text-text-primary">
                                    {s.label}
                                </span>
                            </div>

                            <div className="h-px flex-1 bg-border group-last:hidden" />
                        </li>
                    ))}
                </ul>

                {/* Step 1 Heading */}
                {step === 1 && (
                    <>
                        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">
                            Your account
                        </p>

                        <h1 className="mb-2 text-2xl">Sign Up</h1>
                    </>
                )}

                {/* Step 2 Heading */}
                {step === 2 && (
                    <>
                        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">
                            About you
                        </p>

                        <h1 className="mb-2">Tell us about you</h1>

                        <p className="mb-8 text-text-secondary">
                            This information helps us personalize your
                            cost-of-living experience.
                        </p>
                    </>
                )}

                {/* Step 3 Heading */}
                {step === 3 && (
                    <>
                        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">
                            Optional
                        </p>

                        <h1 className="mb-2">Your monthly spending</h1>

                        <p className="mb-8 text-text-secondary">
                            Rough numbers are fine. You can skip this and add it
                            later.
                        </p>
                    </>
                )}

                {/* General Error */}
                {error && (
                    <p role="alert" className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-danger">
                        {error}
                    </p>
                )}

                {/* City Loading Error */}
                {citiesError && step === 2 && (
                    <p className="mb-6 rounded-lg bg-red-50 p-3 text-sm text-danger">
                        {citiesError}
                    </p>
                )}

                <form
                    onSubmit={step === 3 ? handleSubmit : handleNext}
                    className="grid gap-6"
                >

                    {/* ================= STEP 1 ================= */}
                    {step === 1 && (
                        <fieldset disabled={validatingAccount} className="grid min-w-0 gap-6">
                            <div className="grid gap-6 sm:grid-cols-2">
                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    First name
                                    <input
                                        type="text"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        placeholder="First Name"
                                        autoComplete="given-name"
                                        required
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary placeholder:text-text-secondary"
                                    />
                                </label>

                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Last name
                                    <input
                                        type="text"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        placeholder="Last Name"
                                        autoComplete="family-name"
                                        required
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary placeholder:text-text-secondary"
                                    />
                                </label>
                            </div>
                            {/* username and email are short, so they share a row */}
                            <div className="grid gap-6 sm:grid-cols-2">
                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Username

                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter your username"
                                        autoComplete="username"
                                        required
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary placeholder:text-text-secondary"
                                    />
                                </label>

                                <label className="grid gap-2 text-sm font-medium text-text-primary">
                                    Email

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        autoComplete="email"
                                        required
                                        className="w-full rounded-xl border border-border bg-bg p-3 text-base text-text-primary placeholder:text-text-secondary"
                                    />
                                </label>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <label className="grid min-w-0 gap-2 text-sm font-medium text-text-primary">
                                    Password

                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Create a password"
                                            autoComplete="new-password"
                                            required
                                            className="w-full min-w-0 rounded-xl border border-border bg-bg p-3 pr-12 text-base text-text-primary placeholder:text-text-secondary focus:border-primary focus:ring-2 focus:ring-primary/15"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(value => !value)}
                                            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            aria-pressed={showPassword}
                                        >
                                            {showPassword
                                                ? <EyeOff size={20} aria-hidden="true" />
                                                : <Eye size={20} aria-hidden="true" />}
                                        </button>
                                    </div>
                                </label>

                                <label className="grid min-w-0 gap-2 text-sm font-medium text-text-primary">
                                    Confirm password

                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Re-enter your password"
                                            autoComplete="new-password"
                                            required
                                            className="w-full min-w-0 rounded-xl border border-border bg-bg p-3 pr-12 text-base text-text-primary placeholder:text-text-secondary focus:border-primary focus:ring-2 focus:ring-primary/15"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(value => !value)}
                                            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Hide confirm password"
                                                    : "Show confirm password"
                                            }
                                            aria-pressed={showConfirmPassword}
                                        >
                                            {showConfirmPassword
                                                ? <EyeOff size={20} aria-hidden="true" />
                                                : <Eye size={20} aria-hidden="true" />}
                                        </button>
                                    </div>
                                </label>
                            </div>

                            <div className="mt-2 flex justify-center sm:justify-end">
                                <button type="submit" className="btn w-[95%] sm:w-32">
                                    {validatingAccount ? "Checking…" : "Continue"}
                                </button>
                            </div>
                        </fieldset>
                    )}

                    {/* ================= STEP 2 ================= */}
                    {step === 2 && (
                        <>
                            <div className="grid gap-6 sm:grid-cols-2">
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

                                        {/* City search results */}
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
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                                            $
                                        </span>

                                        <input
                                            type="number"
                                            value={salary}
                                            onChange={(e) => setSalary(e.target.value)}
                                            placeholder="60000"
                                            min="0"
                                            required
                                            className="w-full appearance-none rounded-xl border border-border bg-bg p-3 pl-8 text-base text-text-primary placeholder:text-text-secondary [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                        />
                                    </div>
                                </label>
                            </div>

                            {/* household size, used to pick the right EPI budget */}
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <span className="text-sm font-medium text-text-primary">
                                        Adults in household
                                    </span>

                                    <div className="flex gap-2">
                                        {["1", "2"].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setAdults(n)}
                                                className={`h-11 flex-1 rounded-xl border text-base font-medium cursor-pointer transition ease-in-out duration-200 ${
                                                    adults === n
                                                        ? "bg-secondary text-white"
                                                        : " bg-primary text-white  hover:bg-secondary"
                                                }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <span className="text-sm font-medium text-text-primary">
                                        Children
                                    </span>

                                    <div className="flex gap-2">
                                        {["0", "1", "2", "3", "4"].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setChildren(n)}
                                                className={`h-11 flex-1 rounded-xl  text-base font-medium cursor-pointer transition ease-in-out duration-200 ${
                                                    children === n
                                                        ? "bg-secondary text-white"
                                                        : " bg-primary text-white  hover:bg-secondary"
                                                }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-2 flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="w-[95%] cursor-pointer rounded-xl border border-border px-4 py-2 text-base font-medium text-text-secondary transition duration-200 hover:bg-bg sm:w-32"
                                >
                                    Back
                                </button>

                                <button type="submit" className="btn w-[95%] sm:w-32">
                                    Continue
                                </button>
                            </div>
                        </>
                    )}

                    {/* ================= STEP 3 ================= */}
                    {step === 3 && (
                        <>
                            <div className="grid gap-6 sm:grid-cols-2">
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
                                    placeholder="200"
                                />
                                <MoneyInput
                                    label="Food and groceries"
                                    value={foodSpend}
                                    onChange={setFoodSpend}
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

                            <div className="mt-2 flex flex-col-reverse items-center gap-3 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="w-[95%] cursor-pointer rounded-xl border border-border px-4 py-2 text-base font-medium text-text-secondary transition duration-200 hover:bg-bg sm:w-32"
                                >
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={(event) => handleSubmit(event, true)}
                                    className="w-[95%] cursor-pointer rounded-xl border border-border px-4 py-2 text-base font-medium text-text-secondary transition duration-200 hover:bg-bg sm:w-32"
                                >
                                    Skip for now
                                </button>

                                <button type="submit" className="btn w-[95%] sm:w-32">
                                    Create Account
                                </button>
                            </div>
                        </>
                    )}
                </form>
            </section>
        </main>
    );
}

export default SignUpPage;