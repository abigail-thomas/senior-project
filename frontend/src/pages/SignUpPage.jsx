import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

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
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");

    // User information
    const [query, setQuery] = useState("");
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState(null);
    const [salary, setSalary] = useState("");

    // for the EPI data - users can change this later in profile
    const [adults, setAdults] = useState("0");
    const [children, setChildren] = useState("0");

    // Spending habits
    const [eatingOut, setEatingOut] = useState("");
    const [transportation, setTransportation] = useState("");
    const [entertainment, setEntertainment] = useState("");

    const [error, setError] = useState("");
    const [citiesError, setCitiesError] = useState("");
    const navigate = useNavigate();

    // Get cities from the backend
    useEffect(() => {
        async function loadCities() {
            try {
                const res = await fetch(
                    "http://127.0.0.1:8000/api/cities/"
                );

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
        .filter((city) =>
            city.name.toLowerCase().startsWith(query.toLowerCase())
        )
        .slice(0, 10);

    // Move to the next step
    function handleNext(event) {
        event.preventDefault();
        setError("");

        // Step 1 validation
        if (step === 1) {
            const passwordError = getPasswordError(password, username);

            if (passwordError) {
                setError(passwordError);
                return;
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

        if (!selectedCity) {
            setError("Please select a city.");
            return;
        }

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/api/accounts/register/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        username,
                        email,
                        password,
                        city_id: selectedCity.id,
                        salary,
                        adults,
                        children,
                        eating_out: skipSpending ? "" : eatingOut,
                        transportation: skipSpending ? "" : transportation,
                        entertainment: skipSpending ? "" : entertainment,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                const message = data.details
                    ? `${data.error} ${data.details.join(" ")}`
                    : data.error || "Registration failed.";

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

    return (
        <main className="min-h-screen bg-[#F8FAFC] px-6 py-12 font-gabarito">
            <section className="mx-auto max-w-md rounded-3xl bg-[#FFFFFF] p-8 shadow-sm">

                {/* Stepper */}
                <ul className="relative mb-8 flex flex-row gap-x-2">

                    {/* Step 1 */}
                    <li className="flex items-center gap-2 shrink basis-0 flex-1 group">
                        <div className="inline-flex min-h-7 min-w-7 items-center justify-center text-xs align-middle">
                            <span
                                className={`flex size-7 shrink-0 items-center justify-center rounded-full font-medium ${
                                    step >= 1
                                        ? "bg-[#2563EB] text-white"
                                        : "bg-[#F8FAFC] text-[#64748B]"
                                }`}
                            >
                                1
                            </span>

                            <span className="ms-2 block text-sm font-medium text-[#1E293B]">
                                Account
                            </span>
                        </div>

                        <div className="h-px w-full flex-1 bg-[#E2E8F0] group-last:hidden"></div>
                    </li>

                    {/* Step 2 */}
                    <li className="flex items-center gap-2 shrink basis-0 flex-1 group">
                        <div className="inline-flex min-h-7 min-w-7 items-center justify-center text-xs align-middle">
                            <span
                                className={`flex size-7 shrink-0 items-center justify-center rounded-full font-medium ${
                                    step >= 2
                                        ? "bg-[#2563EB] text-white"
                                        : "bg-[#F8FAFC] text-[#64748B]"
                                }`}
                            >
                                2
                            </span>

                            <span className="ms-2 block text-sm font-medium text-[#1E293B]">
                                About You
                            </span>
                        </div>

                        <div className="h-px w-full flex-1 bg-[#E2E8F0] group-last:hidden"></div>
                    </li>

                    {/* Step 3 */}
                    <li className="flex items-center gap-2 shrink basis-0 flex-1 group">
                        <div className="inline-flex min-h-7 min-w-7 items-center justify-center text-xs align-middle">
                            <span
                                className={`flex size-7 shrink-0 items-center justify-center rounded-full font-medium ${
                                    step >= 3
                                        ? "bg-[#2563EB] text-white"
                                        : "bg-[#F8FAFC] text-[#64748B]"
                                }`}
                            >
                                3
                            </span>

                            <span className="ms-2 block text-sm font-medium text-[#1E293B]">
                                Spending
                            </span>
                        </div>
                    </li>
                </ul>

                {/* Step 1 Heading */}
                {step === 1 && (
                    <>
                        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#14B8A6]">
                            Your account
                        </p>

                        <h1 className="mb-2 text-4xl font-bold text-[#1E293B]">
                            Create your account
                        </h1>

                        <p className="mb-8 text-base font-normal text-[#64748B]">
                            Start by creating your account.
                        </p>
                    </>
                )}

                {/* Step 2 Heading */}
                {step === 2 && (
                    <>
                        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#14B8A6]">
                            About you
                        </p>

                        <h1 className="mb-2 text-4xl font-bold text-[#1E293B]">
                            Tell us about you
                        </h1>

                        <p className="mb-8 text-base font-normal text-[#64748B]">
                            This information helps us personalize your
                            cost-of-living experience.
                        </p>
                    </>
                )}

                {/* Step 3 Heading */}
                {step === 3 && (
                    <>
                        <p className="mb-2 text-sm uppercase tracking-[0.2em] text-[#14B8A6]">
                            Optional
                        </p>

                        <h1 className="mb-2 text-4xl font-bold text-[#1E293B]">
                            Your spending habits
                        </h1>

                        <p className="mb-8 text-base font-normal text-[#64748B]">
                            Help us personalize your experience. You can
                            skip this step and add this information later.
                        </p>
                    </>
                )}

                {/* General Error */}
                {error && (
                    <p className="mb-6 rounded-xl bg-red-50 p-3 text-sm font-normal text-[#EF4444]">
                        {error}
                    </p>
                )}

                {/* City Loading Error */}
                {citiesError && step === 2 && (
                    <p className="mb-6 rounded-xl bg-red-50 p-3 text-sm font-normal text-[#EF4444]">
                        {citiesError}
                    </p>
                )}

                <form
                    onSubmit={step === 3 ? handleSubmit : handleNext}
                    className="grid gap-6"
                >

                    {/* ================= STEP 1 ================= */}
                    {step === 1 && (
                        <>
                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                Username

                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    autoComplete="username"
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-base font-normal text-[#1E293B] shadow-sm placeholder:text-[#64748B] "
                                />
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                Email

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-base font-normal text-[#1E293B] shadow-sm placeholder:text-[#64748B]"
                                />
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                Password

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Create a password"
                                        autoComplete="new-password"
                                        required
                                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 pr-11 text-base font-normal text-[#1E293B] shadow-sm "
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#1E293B]"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                                    </button>
                                </div>
                            </label>

                            <button
                                type="submit"
                                className="btn mt-2"
                            >
                                Continue
                            </button>
                        </>
                    )}

                    {/* ================= STEP 2 ================= */}
                    {step === 2 && (
                        <>
                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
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
                                        className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-base font-normal text-[#1E293B] shadow-sm placeholder:text-[#64748B] "
                                    />

                                    {/* City search results */}
                                    {query && !selectedCity && (
                                        <div className="absolute top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-lg">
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
                                                        className="block w-full cursor-pointer px-4 py-3 text-left text-base text-[#1E293B] hover:bg-[#F8FAFC]"
                                                    >
                                                        {city.name}, {city.state}
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="px-4 py-3 text-sm text-[#64748B]">
                                                    No cities matching that search
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                Annual Salary

                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-[#64748B]">
                                        $
                                    </span>

                                    <input
                                        type="number"
                                        value={salary}
                                        onChange={(e) => setSalary(e.target.value)}
                                        placeholder="60000"
                                        min="0"
                                        required
                                        className="w-full appearance-none rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 pl-8 text-base font-normal text-[#1E293B] shadow-sm placeholder:text-[#64748B] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                    />
                                </div>
                            </label>

                            <div className="grid gap-4">
                                <div className="grid gap-2">
                                    <span className="text-sm font-medium text-[#1E293B]">Adults in household</span>

                                    <div className="flex gap-2">
                                        {["1", "2"].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setAdults(n)}
                                                className={`h-11 flex-1  btn cursor-pointer ${
                                                    adults === n
                                                        ? " bg-secondary! "
                                                        : " bg-primary!"
                                                }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid gap-2">
                                    <span className="text-sm font-medium text-[#1E293B]">Children</span>

                                    <div className="flex gap-2">
                                        {["0", "1", "2", "3", "4"].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => setChildren(n)}
                                                className={`h-11 flex-1 btn cursor-pointer ${
                                                    children === n
                                                        ? " bg-secondary! "
                                                        : " bg-primary!"
                                                }`}
                                            >
                                                {n}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>


                            <div className="mt-2 flex gap-3">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="btn w-full"
                                >
                                    Back
                                </button>

                                <button
                                    type="submit"
                                    className="btn flex-1"
                                >
                                    Continue
                                </button>
                            </div>
                        </>
                    )}

                    {/* ================= STEP 3 ================= */}
                    {step === 3 && (
                        <>
                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                How often do you eat out?

                                <select
                                    value={eatingOut}
                                    onChange={(e) =>
                                        setEatingOut(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-base font-normal text-[#1E293B] shadow-sm 0"
                                >
                                    <option value="">
                                        Select an option
                                    </option>
                                    <option value="never">Never</option>
                                    <option value="sometimes">Sometimes</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                How often do you use public transportation?

                                <select
                                    value={transportation}
                                    onChange={(e) =>
                                        setTransportation(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-base font-normal text-[#1E293B] shadow-sm focus:border-[#2563EB] focus:ring-2 focus:ring-[#14B8A6]/30"
                                >
                                    <option value="">
                                        Select an option
                                    </option>
                                    <option value="never">Never</option>
                                    <option value="sometimes">Sometimes</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-[#1E293B]">
                                How often do you spend money on entertainment?

                                <select
                                    value={entertainment}
                                    onChange={(e) =>
                                        setEntertainment(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-base font-normal text-[#1E293B] shadow-sm focus:border-[#2563EB] focus:ring-2 focus:ring-[#14B8A6]/30"
                                >
                                    <option value="">
                                        Select an option
                                    </option>
                                    <option value="never">Never</option>
                                    <option value="sometimes">Sometimes</option>
                                    <option value="daily">Daily</option>
                                </select>
                            </label>

                            <p className="text-sm font-normal text-[#64748B]">
                                You can update your spending habits later.
                            </p>

                            <div className="mt-2 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    className="btn w-full"
                                >
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={(event) => handleSubmit(event, true)}
                                    className="w-full cursor-pointer rounded-xl border border-[#E2E8F0] px-4 py-2 text-base font-medium text-[#64748B] transition hover:bg-[#E2E8F0]"
                                >
                                    Skip for now
                                </button>

                                <button
                                    type="submit"
                                    className="btn col-span-2 w-full"
                                >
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
