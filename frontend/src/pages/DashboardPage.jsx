import MyReviews from '../components/MyReviews.jsx';
import FavoriteCities from '../components/FavoriteCities.jsx';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getProfile, getCityCosts } from '../utils/api';
import { formatDollar } from '../utils/formatters';
import {MapPin, MoveRight, TrendingUp, UserRound} from 'lucide-react';



// Salary comes from Django as a string. Keep missing values separate from zero.
function number(value) {
  if (value === null || value === undefined || value === '') return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}

function comparison(value, localValue) {
  if (value === null || localValue === null || localValue <= 0) return 'Not available';
  const difference = ((value - localValue) / localValue) * 100;
  if (difference === 0) return 'Equal to the local figure';
  return `${Math.abs(difference).toFixed(1)}% ${difference > 0 ? 'above' : 'below'} the local figure`;
}

function amountColor(amount, reference, overLimitColor = 'text-danger!') {
  if (amount === null || reference === null) return 'text-text-primary!';
  const amountCents = Math.round(amount * 100);
  const referenceCents = Math.round(reference * 100);
  if (amountCents > referenceCents) return overLimitColor;
  if (amountCents === referenceCents) return 'text-warning!';
  return 'text-success!';
}

function DashboardPage({ username }) {
  const [profile, setProfile] = useState(null);
  const [costs, setCosts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const savedProfile = await getProfile();
        if (!active) return;
        setProfile(savedProfile);
        const cityCosts = await getCityCosts(savedProfile.city.place_ID);
        if (active) setCosts(cityCosts);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => { active = false; };
  }, []);

  const city = profile?.city;
  const salary = number(profile?.salary);
  const monthlySalary = salary === null ? null : salary / 12;
  const medianIncome = number(costs?.housing.medianIncome);
  const medianRent = number(costs?.housing.medianRent);
  const localHousing = number(costs?.housing.monthlyHousingCosts);
  const housingSpend = number(profile?.housing_spend);
  const rentShare = medianRent !== null && monthlySalary > 0
    ? ((medianRent / monthlySalary) * 100).toFixed(1) : null;

  const combinedHousingCosts = medianRent === null || localHousing === null
    ? null
    : medianRent + localHousing;
  const localCostColor = amountColor(medianRent, monthlySalary) === 'text-danger!'
    ? 'text-danger!'
    : amountColor(combinedHousingCosts, monthlySalary, 'text-warning!');

  const overview = [
    { label: 'Your annual salary', value: salary, detail: 'From your profile' },
    { label: 'Your monthly salary', value: monthlySalary, detail: 'Annual salary divided by 12' },
    { label: 'Your monthly housing spending', value: housingSpend, color: amountColor(housingSpend, localHousing), detail: housingSpend === null ? 'Add spending in Edit profile' : 'From your profile' },
    { label: 'Median household income', value: medianIncome, color: amountColor(medianIncome, salary), detail: 'Annual · Census ACS 2020–2024' },
    { label: 'Median monthly rent', value: medianRent, color: localCostColor, detail: 'Census ACS 2020–2024' },
    { label: 'Local monthly housing costs', value: localHousing, color: localCostColor, detail: 'Census ACS 2020–2024' },
  ];
  const spending = [
    { label: 'Food', value: number(profile?.food_spend) },
    { label: 'Transportation', value: number(profile?.transportation_spend) },
    { label: 'Other', value: number(profile?.other_spend) },
  ];

  return (
    <main className="min-h-screen bg-bg px-5 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-secondary">Your dashboard</p>
            <h1>{username ? `Welcome, ${username}` : 'Your cost of living overview'}</h1>
            <p className="mt-3">Your budget and the places you want to compare.</p>
          </div>
          <Link to="/profile" className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-medium text-text-primary transition hover:border-secondary hover:text-secondary">
            <UserRound size={18} aria-hidden="true" /> Edit profile
          </Link>
        </header>

        <section aria-labelledby="current-city-heading" className="max-sm:-mx-2 overflow-hidden rounded-2xl border bg-white ">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-primary/5 px-4 py-5 sm:px-8 sm:py-6">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary"><MapPin size={17} aria-hidden="true" /> YOUR CURRENT CITY</div>
              <h2 id="current-city-heading">{city ? `${city.name}, ${city.state} overview` : loading ? 'Loading city...' : 'City overview'}</h2>
              <p className="mt-2 hidden text-sm sm:block">Your saved profile alongside local housing and income figures.</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-text-secondary">Profile location</span>
          </div>
          {loading && <p role="status" className="px-6 pt-6 sm:px-8">Loading your dashboard...</p>}
          {error && <p role="alert" className="px-6 pt-6 text-danger sm:px-8">{error}</p>}
          {profile && (
          <div className="grid gap-6 p-3 sm:p-8 lg:grid-cols-[minmax(0,1fr)_290px]">
            <div>
              <h3 className="mb-3 text-xl sm:mb-1">Housing &amp; Income</h3>
              <p className="mb-5 hidden text-sm sm:block">A quick look at your income alongside local costs.</p>
              <div className="grid gap-2 min-[360px]:max-sm:grid-flow-col min-[360px]:max-sm:grid-cols-2 min-[360px]:max-sm:grid-rows-3 sm:grid-cols-3 sm:gap-3">
                {overview.map(({ label, value, detail, color = 'text-text-primary!' }) => (
                  <div key={label} className="rounded-xl border bg-bg p-3 sm:p-4">
                    <p className="text-sm">{label}</p>
                    <p className={`mt-2 wrap-anywhere text-xl font-bold ${color} sm:my-3 sm:text-2xl`}>{formatDollar(value === null ? null : Math.round(value))}</p>
                    <p className="hidden text-xs sm:block">{detail}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-xl border p-4">
                <h3 className="text-lg">Your Household &amp; Spending</h3>
                <p className="mt-2 text-sm">{profile.adults} adult{profile.adults === 1 ? '' : 's'} · {profile.children} child{profile.children === 1 ? '' : 'ren'}</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {spending.map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-sm">{label} per month</p>
                      <p className="mt-1 font-semibold text-text-primary">{value === null ? 'Not provided' : formatDollar(value)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <aside className="rounded-xl border border-secondary/25 bg-secondary/5 p-5">
              <TrendingUp className="mb-4 text-secondary" size={24} aria-hidden="true" />
              <h3 className="text-xl">How do you compare?</h3>
              <div className="mt-5 space-y-4 border-t pt-4 text-sm">
                <div>
                  <p className="font-semibold text-text-primary">Salary vs. Household Income</p>
                  <p className="mt-1">{comparison(salary, medianIncome)}</p>
                </div>
                <div>
                  <p className="font-semibold text-text-primary">Your Housing Spending vs. Local Costs</p>
                  <p className="mt-1">{housingSpend === null ? 'Add housing spending in your profile to compare.' : comparison(housingSpend, localHousing)}</p>
                </div>
                <div>
                  <p className="font-semibold text-text-primary">Median Rent as a Share of Your Salary</p>
                  <p className="mt-1">{rentShare === null ? 'Not available' : `${rentShare}% of your monthly salary`}</p>
                </div>
              </div>
              <p className="mt-5 hidden text-xs sm:block">The income comparison uses your individual salary and the city's household median, which may include multiple earners. Monthly salary is annual salary divided by 12, without a tax adjustment.</p>
              {city.place_ID &&
                  <Link to={`/city/${city.place_ID}`}
                        className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary">
                    View city details
                <MoveRight className="w-4 h-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1 hover:text-secondary" />
              </Link>}

            </aside>
          </div>
          )}
        </section>

        <section aria-labelledby="favorites-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="favorites-heading">Favorite cities</h2>
              <p className="mt-2 text-sm">Saved cities will appear here as cards you can browse.</p>
            </div>
            <Link to="/browse" className="group inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary">Explore cities
              <MoveRight className="w-4 h-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1 hover:text-secondary" />
            </Link>
          </div>
          <FavoriteCities />
        </section>

        <section aria-labelledby="my-reviews-heading">
          <h2 id="my-reviews-heading" className="mb-5">My Reviews</h2>
          <MyReviews />
        </section>
      </div>


    </main>
  );
}

export default DashboardPage;
