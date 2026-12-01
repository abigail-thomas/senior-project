import MyReviews from '../components/MyReviews.jsx';
import FavoriteCities from '../components/FavoriteCities.jsx';
import { Link } from 'react-router-dom';
import { useEffect, useId, useState } from 'react';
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

function AmountTooltip({ children, description }) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <span className="relative block">
      <button
        type="button"
        className="cursor-help text-left focus-visible:outline-2 focus-visible:outline-primary"
        aria-describedby={id}
        onPointerEnter={event => {
          if (event.pointerType === 'mouse') setVisible(true);
        }}
        onPointerLeave={event => {
          if (event.pointerType === 'mouse') setVisible(false);
        }}
        onFocus={event => {
          if (event.currentTarget.matches(':focus-visible')) setVisible(true);
        }}
        onBlur={() => setVisible(false)}
        onClick={() => setVisible(open => !open)}
        onKeyDown={event => {
          if (event.key === 'Escape') setVisible(false);
        }}
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className={visible
          ? 'pointer-events-none absolute inset-x-0 bottom-full z-20 mb-2 rounded-xl border border-border bg-white px-3 py-2 text-left text-xs leading-snug font-medium text-text-primary shadow-lg sm:text-sm'
          : 'sr-only'}
      >
        {description}
      </span>
    </span>
  );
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

  const annualSalaryColor = amountColor(medianIncome, salary);
  const monthlySalaryColor = amountColor(combinedHousingCosts, monthlySalary);
  const housingSpendColor = amountColor(housingSpend, localHousing);

  const housingSpendTooltip = {
    'text-danger!': 'Red: Your monthly housing spending is above local monthly housing costs.',
    'text-warning!': 'Yellow: Your monthly housing spending matches local monthly housing costs.',
    'text-success!': 'Green: Your monthly housing spending is below local monthly housing costs.',
  }[housingSpendColor];
  const annualSalaryTooltip = {
    'text-danger!': 'Red: Your annual salary is below the local median household income.',
    'text-warning!': 'Yellow: Your annual salary matches the local median household income.',
    'text-success!': 'Green: Your annual salary is above the local median household income.',
  }[annualSalaryColor];
  const monthlySalaryTooltip = {
    'text-danger!': 'Red: Your monthly salary is below median monthly rent plus local monthly housing costs.',
    'text-warning!': 'Yellow: Your monthly salary matches median monthly rent plus local monthly housing costs.',
    'text-success!': 'Green: Your monthly salary is above median monthly rent plus local monthly housing costs.',
  }[monthlySalaryColor];

  const localCostTooltip = {
    'text-danger!': 'Red: Median monthly rent alone exceeds your monthly salary.',
    'text-warning!': 'Yellow: Rent alone fits within your monthly salary, but rent plus local housing costs meets or exceeds it.',
    'text-success!': 'Green: Rent plus local housing costs is below your monthly salary.',
  }[localCostColor];

  const overview = [
    { label: 'Your annual salary', value: salary, color: annualSalaryColor, tooltip: annualSalaryTooltip, detail: 'From your profile' },
    { label: 'Your monthly salary', value: monthlySalary, color: monthlySalaryColor, tooltip: monthlySalaryTooltip, detail: 'Annual salary divided by 12' },
    { label: 'Your monthly housing spending', mobileLabel: 'Monthly housing costs', value: housingSpend, color: housingSpendColor, tooltip: housingSpendTooltip, detail: housingSpend === null ? 'Add spending in Edit profile' : 'From your profile' },
    { label: 'Median household income', mobileLabel: 'Median house salary', value: medianIncome, color: annualSalaryColor, tooltip: annualSalaryTooltip, detail: 'Annual · Census ACS 2020–2024' },
    { label: 'Median monthly rent', value: medianRent, color: localCostColor, tooltip: localCostTooltip, detail: 'Census ACS 2020–2024' },
    { label: 'Local monthly housing costs', mobileLabel: 'Local housing costs', value: localHousing, color: localCostColor, tooltip: localCostTooltip, detail: 'Census ACS 2020–2024' },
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
          <Link to="/profile" className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-medium text-text-primary transition duration-300 ease-in-out hover:border-primary hover:text-primary">
            <UserRound className="h-4 w-4" aria-hidden="true" /> Edit profile
          </Link>
        </header>

        <section aria-labelledby="current-city-heading" className="max-sm:-mx-2 overflow-hidden rounded-xl border bg-white ">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b bg-primary/5 px-4 py-5 sm:px-8 sm:py-6">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary"><MapPin className="h-4 w-4" aria-hidden="true" /> YOUR CURRENT CITY</div>
              <h2 id="current-city-heading">{city ? `${city.name}, ${city.state} overview` : loading ? 'Loading city...' : 'City overview'}</h2>
              <p className="mt-2 hidden text-sm sm:block">Your saved profile alongside local housing and income figures.</p>
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-text-secondary">Profile location</span>
          </div>
          {loading && <p role="status" className="px-6 pt-6 sm:px-8">Loading your dashboard...</p>}
          {error && <p role="alert" className="px-6 pt-6 text-danger sm:px-8">{error}</p>}
          {profile && (
          <div className="grid gap-6 p-3 sm:p-8 lg:grid-cols-[minmax(0,1fr)_290px]">
            <div className="lg:flex lg:min-w-0 lg:flex-col">
              <h3 className="mb-3 text-xl sm:mb-1">Housing &amp; Income</h3>
              <p className="mb-5 hidden text-sm sm:block lg:mb-3">A quick look at your income alongside local costs.</p>
              <div className="grid gap-2 min-[360px]:max-sm:grid-flow-col min-[360px]:max-sm:grid-cols-2 min-[360px]:max-sm:grid-rows-[auto_auto_auto] sm:grid-cols-3 sm:gap-3 lg:flex-1 lg:auto-rows-fr lg:gap-2">
                {overview.map(({ label, mobileLabel, value, detail, tooltip, color = 'text-text-primary!' }) => (
                  <div key={label} className="rounded-xl border bg-bg p-2.5 max-sm:flex max-sm:flex-col max-sm:justify-between max-sm:gap-1 sm:p-4 lg:flex lg:flex-col lg:justify-center lg:p-3">
                    <p className="text-sm max-sm:leading-tight">{mobileLabel ? (
                      <>
                        <span className="sm:hidden">{mobileLabel}</span>
                        <span className="hidden sm:inline">{label}</span>
                      </>
                    ) : label}</p>
                    <p className={`wrap-anywhere text-xl font-bold ${color} sm:my-3 sm:text-2xl lg:my-1.5`}>
                      {value !== null && tooltip ? (
                        <AmountTooltip description={tooltip}>{formatDollar(Math.round(value))}</AmountTooltip>
                      ) : formatDollar(value === null ? null : Math.round(value))}
                    </p>
                    <p className="hidden text-xs sm:block">{detail}</p>
                  </div>
                ))}
              </div>
            </div>
            <aside className="rounded-xl border border-secondary/25 bg-secondary/5 p-5">
              <TrendingUp className="h-6 w-6 mb-4 text-secondary" aria-hidden="true" />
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
              {city.place_ID &&
                  <Link to={`/city/${city.place_ID}`}
                        className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition duration-300 ease-in-out hover:text-secondary">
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
              <p className="mt-2 text-sm">Your saved cities will appear here.</p>
            </div>
            <Link to="/browse" className="group inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary">Explore cities
              <MoveRight className="w-4 h-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1 hover:text-secondary" />
            </Link>
          </div>
          <FavoriteCities />
        </section>

        <section aria-labelledby="my-reviews-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="my-reviews-heading">My Reviews</h2>
              <p className="mt-2 text-sm">Your reviewed cities will appear here</p>
            </div>
            <Link to="/browse" className="group inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary">Explore cities
              <MoveRight className="w-4 h-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1 hover:text-secondary" />
            </Link>
          </div>
          <MyReviews />
        </section>
      </div>


    </main>
  );
}

export default DashboardPage;
